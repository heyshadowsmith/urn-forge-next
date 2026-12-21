import { createHash } from "node:crypto";
import { commitType } from "../pr-prep/commit-rules.ts";
import { manifestOf } from "../risk-scan/deps.ts";
import { parseMessage } from "../risk-scan/message.ts";
import { BANDS, type Band, type Surface } from "../risk-scan/config.ts";
import type { Report } from "../risk-scan/types.ts";
import * as v from "valibot";
import * as summary from "./pr-summary.generated.ts";
import { Decimal } from "./runtime.ts";

export interface Config {
  surfaceNames: Record<Surface, string>;
}

export interface FileChange {
  path: string;
  added: number;
  deleted: number;
}

export interface Commit {
  subject: string;
  body: string;
  files: FileChange[];
}

export interface Target {
  repo: string;
  number: number;
}

export interface Summary {
  markdown: string;
  labels: string[];
}

const decimal = (value: number): Decimal => Decimal.of(String(value));

const rangesOf = (bands: Record<Band, [number, number]>) =>
  Object.fromEntries(BANDS.map((band) => [band, { low: decimal(bands[band][0]), high: decimal(bands[band][1]) }]));

export const riskCallout = (report: Report | undefined, target: Target, bands?: Record<Band, [number, number]>): string[] => {
  const risk =
    report === undefined
      ? undefined
      : {
          verdict: report.verdict,
          risk: decimal(report.risk),
          band: report.band,
          overrides: report.overrides,
          "rollback-missing": report.rollback_missing,
          shadow: report.rollout === "shadow",
          "failed-rules": report.invalid.map((failure) => failure.rule),
          homogeneity: report.homogeneity.failed,
          ...(report.split_plan === null ? {} : { "split-groups": decimal(report.split_plan.groups.length) }),
          atomicity: report.atomicity.failed,
          units: report.units.map((unit) => ({ path: unit.path, surface: unit.surface, s: decimal(unit.S), o: decimal(unit.O), d: decimal(unit.D), rpn: decimal(unit.rpn), reversible: unit.reversible, reasons: unit.reasons })),
        };
  const facts = {
    ...(risk === undefined ? {} : { risk }),
    repo: target.repo,
    links: (report?.units ?? []).map((unit) => ({ path: unit.path, url: diffLink(target, unit.path) })),
    ...(bands === undefined ? {} : { bands: rangesOf(bands) }),
  };
  return summary.riskCallout(v.parse(summary.CalloutFactsSchema, facts)).split("\n");
};

export const diffLink = (target: Target, path: string): string => {
  const anchor = createHash("sha256").update(path).digest("hex");
  return `https://github.com/${target.repo}/pull/${target.number}/files#diff-${anchor}`;
};

export const summarize = (
  commits: Commit[],
  config: Config,
  target: Target,
  surfaceOf: (path: string) => Surface,
  risk?: Report,
  bands?: Record<Band, [number, number]>,
): Summary => {
  const facts = {
    callout: riskCallout(risk, target, bands).join("\n"),
    commits: commits.map((c) => ({
      subject: c.subject,
      type: commitType(c.subject),
      reason: parseMessage(`${c.subject}\n\n${c.body}`).body.trim(),
      files: c.files.map((file) => ({
        path: file.path,
        added: decimal(file.added),
        deleted: decimal(file.deleted),
        surface: surfaceOf(file.path),
        lockfile: manifestOf(file.path) !== undefined,
      })),
    })),
    names: config.surfaceNames,
    links: [...new Set(commits.flatMap((c) => c.files.map((file) => file.path)))].map((path) => ({ path, url: diffLink(target, path) })),
  };
  const { markdown, labels } = summary.prSummary(v.parse(summary.SummaryFactsSchema, facts));
  return { markdown, labels: [...labels] };
};

export const stripAttribution = (body: string): string => summary.stripAttribution(v.parse(summary.BodyTextSchema, { body }));

export const replaceBlock = (body: string, block: string): string => summary.replaceBlock(v.parse(summary.BlockFactsSchema, { body, block }));

export const labelPlan = (current: string[], wanted: string[]): { remove: string[]; add: string[] } => {
  const { remove, add } = summary.labelPlan(v.parse(summary.LabelFactsSchema, { current, wanted }));
  return { remove: [...remove], add: [...add] };
};

export const parseNumstat = (text: string): FileChange[] =>
  summary.parseNumstat(v.parse(summary.NumstatTextSchema, { text })).map((entry) => ({ path: entry.path, added: Number(entry.added.toString()), deleted: Number(entry.deleted.toString()) }));
