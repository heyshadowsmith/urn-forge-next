import { createHash } from "node:crypto";
import { commitType } from "../pr-prep/commit-rules.ts";
import { manifestOf } from "../prisk/deps.ts";
import { parseMessage } from "../prisk/message.ts";
import { BANDS, type Band, SURFACES, type Surface } from "../prisk/config.ts";
import type { Report } from "../prisk/types.ts";
import * as v from "valibot";
import * as summary from "./pr-summary.gen.ts";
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

const START = "<!-- pr-summary:start -->";
const END = "<!-- pr-summary:end -->";

const formatNumber = (n: number): string => n.toLocaleString("en-US");
const plural = (n: number, one: string, many: string): string => `${formatNumber(n)} ${n === 1 ? one : many}`;
const lines = (file: FileChange): number => file.added + file.deleted;
const oneLine = (text: string): string => text.replace(/\s*\n\s*/g, " ").trim();
const byPath = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const sentenceCase = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const isLockfile = (path: string): boolean => manifestOf(path) !== undefined;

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

const commitTitle = (subject: string): string => subject.replace(/^\w+(\([^)]*\))?!?:\s*/, "");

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
  const linesBySurface = (files: FileChange[]): Map<Surface, number> => {
    const totals = new Map<Surface, number>();
    for (const file of files) totals.set(surfaceOf(file.path), (totals.get(surfaceOf(file.path)) ?? 0) + lines(file));
    return totals;
  };
  const rows = commits.map((c) => {
    const read = c.files.filter((file) => !isLockfile(file.path));
    const pick = (read.length > 0 ? read : c.files).slice().sort((a, b) => lines(b) - lines(a) || byPath(a.path, b.path))[0];
    const totals = linesBySurface(read.length > 0 ? read : c.files);
    const surface = SURFACES.reduce<Surface | undefined>(
      (best, next) => ((totals.get(next) ?? -1) > (best === undefined ? -1 : (totals.get(best) ?? -1)) ? next : best),
      undefined,
    );
    return {
      type: commitType(c.subject),
      surface,
      title: sentenceCase(commitTitle(c.subject)),
      reason: parseMessage(`${c.subject}\n\n${c.body}`).body.trim(),
      start: pick?.path,
      read: read.reduce((n, file) => n + lines(file), 0),
      lockfile: c.files.filter((file) => isLockfile(file.path)).reduce((n, file) => n + lines(file), 0),
    };
  });

  const facts = (row: (typeof rows)[number]): string =>
    [
      plural(row.read, "line to read", "lines to read"),
      ...(row.lockfile > 0 ? [plural(row.lockfile, "lockfile line", "lockfile lines")] : []),
      ...(row.start === undefined ? [] : [`start at [\`${row.start}\`](${diffLink(target, row.start)})`]),
    ].join(" · ");

  const totals = linesBySurface(commits.flatMap((c) => c.files));
  const slices = SURFACES.map((surface): [string, number] => [config.surfaceNames[surface], totals.get(surface) ?? 0])
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  const total = slices.reduce((n, [, count]) => n + count, 0);
  const groups = SURFACES.filter((surface) => rows.some((row) => row.surface === surface));
  const untyped = rows.filter((row) => row.surface === undefined);

  const markdown = [
    START,
    ...riskCallout(risk, target, bands),
    ...(slices.length > 0
      ? ["", "```mermaid", `pie showData title ${plural(total, "line", "lines")} changed, by surface`, ...slices.map(([name, n]) => `    "${name}" : ${n}`), "```"]
      : []),
    ...[...groups.map((surface) => ({ name: config.surfaceNames[surface], items: rows.filter((row) => row.surface === surface) })), ...(untyped.length > 0 ? [{ name: "Empty Commits", items: untyped }] : [])].flatMap((group) => [
      "",
      `### ${group.name}`,
      "",
      ...group.items
        .flatMap((row) => [
          `- **${row.title}**\\`,
          `  ${row.reason === "" ? "⚠️ No reason given." : oneLine(row.reason)}\\`,
          `  ${facts(row)}`,
        ]),
    ]),
    END,
  ].join("\n");

  return {
    markdown,
    labels: [
      ...[...new Set(rows.map((row) => row.type))].sort(byPath).map((type) => `type: ${type}`),
      ...(rows.some((row) => row.reason === "") ? ["needs: commit reasons"] : []),
    ],
  };
};

const SESSION_LINK = /\n*^[ \t]*https:\/\/claude\.ai\/code\/session_\S+[ \t]*$/gm;
const GENERATED_BY = /\n*^[ \t]*(?:-{3,}[ \t]*\n\s*)?(?:🤖[ \t]*)?_?Generated (?:by|with) \[Claude Code\]\(https:\/\/claude\.(?:ai|com)\/[^)]*\)_?[ \t]*$/gm;

export const stripAttribution = (body: string): string => {
  const next = body.replace(SESSION_LINK, "").replace(GENERATED_BY, "");
  return next === body ? body : next.replace(/^\n+/, "").trimEnd();
};

export const replaceBlock = (body: string, block: string): string => {
  const start = body.indexOf(START);
  const end = body.indexOf(END);
  if (start === -1 || end === -1) return `${block}\n\n${body}`.trimEnd();
  return body.slice(0, start) + block + body.slice(end + END.length);
};
