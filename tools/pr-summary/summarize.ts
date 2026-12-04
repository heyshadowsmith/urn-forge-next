import { createHash } from "node:crypto";
import { manifestOf } from "../prisk/deps.ts";
import { parseMessage } from "../prisk/message.ts";
import { SURFACES, type Surface } from "../prisk/config.ts";
import type { Report, Verdict } from "../prisk/types.ts";

export interface Config {
  surfaceNames: Record<Surface, string>;
}

export interface FileChange {
  path: string;
  added: number;
  deleted: number;
}

export interface Commit {
  sha: string;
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

export const START = "<!-- pr-summary:start -->";
export const END = "<!-- pr-summary:end -->";

const formatNumber = (n: number): string => n.toLocaleString("en-US");
const plural = (n: number, one: string, many: string): string => `${formatNumber(n)} ${n === 1 ? one : many}`;
const lines = (file: FileChange): number => file.added + file.deleted;
const oneLine = (text: string): string => text.replace(/\s*\n\s*/g, " ").trim();
const byPath = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const sentenceCase = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const isLockfile = (path: string): boolean => manifestOf(path) !== undefined;

const CALLOUTS: Record<Verdict, string> = {
  auto: "TIP",
  review: "NOTE",
  elevated: "WARNING",
  blocked: "CAUTION",
  split: "CAUTION",
  invalid: "CAUTION",
};

const joinPhrases = (phrases: string[]): string =>
  phrases.length <= 1 ? (phrases[0] ?? "") : `${phrases.slice(0, -1).join(", ")} and ${phrases[phrases.length - 1]}`;

export const riskCallout = (report: Report | undefined): string[] => {
  if (report === undefined) return ["> [!CAUTION]", "> **Risk: unknown.** The risk scan did not run, so this PR has no verdict yet."];
  const head = `> **Risk: ${report.verdict} (${report.risk}).**`;
  const sentence = ((): string => {
    if (report.verdict === "invalid") return `${plural(report.invalid.length, "check fails", "checks fail")}, so the PR must be fixed before it is scored.`;
    if (report.verdict === "split") return `The PR fails the ${joinPhrases(report.homogeneity.failed)} rule${report.homogeneity.failed.length === 1 ? "" : "s"}, so it must be split before review.`;
    const top = [...report.units].sort((a, b) => b.rpn - a.rpn || byPath(a.path, b.path))[0];
    if (top === undefined) return "The PR changes no files.";
    const factor = (letter: string, name: string): string => {
      const reasons = top.reasons.filter((r) => r.startsWith(`${letter}: `)).map((r) => r.slice(3));
      return reasons.length === 0 ? "" : `${name} ${reasons.join(", ")}`;
    };
    const why = [factor("S", "severity:"), factor("O", "occurrence:"), factor("D", "detection:")].filter(Boolean).join("; ");
    const raised = report.verdict === "blocked" && report.atomicity.failed.length > 0
      ? ` and the ${joinPhrases(report.atomicity.failed)} check fails`
      : report.overrides.length > 0 && report.band !== report.verdict
        ? ` and the ${joinPhrases(report.overrides)} override${report.overrides.length === 1 ? " applies" : "s apply"}`
        : "";
    return `The riskiest file, \`${top.path}\`, scores ${top.S} × ${top.O} × ${top.D} = ${top.rpn} (${why})${raised}.`;
  })();
  return [`> [!${CALLOUTS[report.verdict]}]`, `${head} ${sentence}`];
};

export const commitType = (subject: string): string => /^(\w+)(\([^)]*\))?!?:/.exec(subject)?.[1] ?? "untyped";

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
    ...riskCallout(risk),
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

export const replaceBlock = (body: string, block: string): string => {
  const start = body.indexOf(START);
  const end = body.indexOf(END);
  if (start === -1 || end === -1) return `${block}\n\n${body}`.trimEnd();
  return body.slice(0, start) + block + body.slice(end + END.length);
};
