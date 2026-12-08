import { createHash } from "node:crypto";
import { commitType } from "../pr-prep/commit-rules.ts";
import { manifestOf } from "../prisk/deps.ts";
import { parseMessage } from "../prisk/message.ts";
import { BANDS, type Band, SURFACES, type Surface } from "../prisk/config.ts";
import type { Report, Unit, Verdict } from "../prisk/types.ts";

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

const MAX_RISK = 125;

const HEADLINES: Record<Verdict, (risk: number) => string> = {
  auto: (n) => `Safe to skim: low risk (${n} of ${MAX_RISK}).`,
  review: (n) => `Give this PR a normal review: moderate risk (${n} of ${MAX_RISK}).`,
  elevated: (n) => `Read this PR closely: elevated risk (${n} of ${MAX_RISK}).`,
  blocked: (n) => `Don't merge this PR yet: blocked (${n} of ${MAX_RISK}).`,
  split: () => "Split this PR before review.",
  invalid: () => "Fix the failed checks first.",
};

const BAND_ADVICE: Record<Band, string> = {
  auto: "safe to skim",
  review: "normal review",
  elevated: "read closely",
  blocked: "don't merge",
};

const SPLIT_RULES: Record<string, string> = {
  H1: "it mixes more than one Effect",
  H2: "its riskiest part is buried in other changes",
  H3: "it mixes schema changes with other changes",
  H4: "it changes a contract and the files that use it",
};

const ATOMICITY_CHECKS: Record<string, string> = {
  "builds-alone": "the tests do not pass",
  "no-hidden-dependencies": "it depends on another open PR",
  "safe-deploy-order": "its changes are not safe to deploy in this order",
  "safe-consumers": "it removes something that other files still use",
  "flag-flips-last": "it flips a flag before the flag's code is on main",
};

const IMPACT: Record<Surface, string> = {
  schema: "schema",
  contract: "contract",
  instruction: "agent instructions",
  config: "risk scan config",
  deps: "dependencies",
  code: "product code",
  build: "build or CI",
  test: "test",
  docs: "docs",
};

const EFFECT_VERBS: Record<string, string> = { none: "touches", additive: "adds", modify: "changes", remove: "removes" };

type Rule = [RegExp, (...groups: string[]) => string];

const CHANCE_OF_A_BUG: Rule[] = [
  [/^none, mechanical$/, () => "changes no behavior, and a tool checked it"],
  [/^none, test-backed$/, () => "changes no behavior, and tests show it"],
  [/^additive, verified unreachable$/, () => "only adds code that nothing calls yet"],
  [/^dependency changes$/, () => "changes dependencies"],
  [/^lockfile without its manifest$/, () => "changes a lockfile without its manifest"],
  [/^(\w+)( \(unverified\))?, (\d+) logic lines$/, (effect, unverified, n) =>
    `${EFFECT_VERBS[effect] ?? effect} ${plural(Number(n), "logic line", "logic lines")}${unverified ? ", and its Effect is not proven" : ""}`],
  [/^complexity \+(\d+)$/, (n) => `adds ${plural(Number(n), "branch", "branches")} to the logic`],
  [/^hotspot, (\d+) incidents?$/, (n) => `is a hotspot, with ${plural(Number(n), "past incident", "past incidents")}`],
  [/^concurrency pattern (.+)$/, (pattern) => `matches the concurrency pattern \`${pattern}\``],
  [/^no risk signal$/, () => "shows no risk signal"],
  [/^(docs|test)$/, (surface) => `is a ${surface} file`],
];

const CHANCE_WE_MISS_IT: Rule[] = [
  [/^docs$/, () => "is only docs"],
  [/^none, mechanical check$/, () => "passes the no-change check"],
  [/^full coverage behind a default-off flag$/, () => "has full test coverage behind an off flag"],
  [/^(test|build), run by CI$/, () => "runs in CI"],
  [/^instruction, read by agents with no test signal$/, () => "steers agents, and no test checks it"],
  [/^risk map validates and the suite passes$/, () => "validates, and the tests pass"],
  [/^risk map fails validation or the suite$/, () => "fails validation or the tests"],
  [/^flag registry values only$/, () => "changes only flag values"],
  [/^deps, suite not passing$/, () => "comes with failing tests"],
  [/^deps, canary$/, () => "is a canary dependency"],
  [/^deps, suite passes$/, () => "passes the tests"],
  [/^schema, migration checks pass$/, () => "passes the migration checks"],
  [/^schema, migration checks fail$/, () => "fails the migration checks"],
  [/^schema, no migration checker configured$/, () => "has no migration check"],
  [/^workflow, runs on this pull request$/, () => "runs on this PR"],
  [/^loaded by tested code, suite passes$/, () => "is loaded by tested code, and the tests pass"],
  [/^loaded by tested code, suite not passing$/, () => "is loaded by tested code, and the tests fail"],
  [/^no coverage data$/, () => "has no test coverage"],
  [/^not executable, no test signal$/, () => "has nothing that tests it"],
  [/^coverage 0%(, no logic lines)?$/, (noLogic) => `has no test coverage${noLogic ? " and no logic" : ""}`],
  [/^coverage (\d+)%( with rollout control)?$/, (n, rollout) => `has ${n}% test coverage${rollout ? ", behind a rollout control" : ""}`],
];

const plainWords = (text: string, rules: Rule[]): string => {
  for (const [pattern, phrase] of rules) {
    const match = pattern.exec(text);
    if (match) return phrase(...match.slice(1).map((group) => group ?? ""));
  }
  return text;
};

const reasonOf = (unit: Unit, letter: "S" | "O" | "D"): string | undefined => {
  const own = unit.reasons.find((r) => r.startsWith(`${letter}: `));
  if (own !== undefined) return own.slice(3);
  return unit.reasons.find((r) => r.startsWith("S, O, D: "))?.slice(9);
};

const isLockfileUnit = (unit: Unit): boolean => unit.reasons.some((r) => r.startsWith("S, O, D: "));

const factors = (unit: Unit): { impact: string; bug: string; miss: string } => {
  if (isLockfileUnit(unit)) return { impact: "lockfile", bug: "is scored with its manifest", miss: "is scored with its manifest" };
  return {
    impact: `${IMPACT[unit.surface]}${unit.reversible ? "" : ", can't be undone"}`,
    bug: plainWords(reasonOf(unit, "O") ?? "", CHANCE_OF_A_BUG),
    miss: plainWords(reasonOf(unit, "D") ?? "", CHANCE_WE_MISS_IT),
  };
};

const fileName = (path: string): string => path.slice(path.lastIndexOf("/") + 1);
const fileLink = (target: Target, path: string): string => `[\`${fileName(path)}\`](${diffLink(target, path)} "${path}")`;
const cell = (text: string): string => text.replace(/\|/g, "\\|");

const riskiest = (report: Report): Unit[] => [...report.units].sort((a, b) => b.rpn - a.rpn || byPath(a.path, b.path));

const whereToLook = (report: Report, target: Target): string => {
  if (report.verdict === "invalid") {
    const rules = [...new Set(report.invalid.map((failure) => `\`${failure.rule}\``))];
    return `${plural(report.invalid.length, "check fails", "checks fail")} (${joinPhrases(rules)}), so the PR has no score yet. The prisk comment lists each failure.`;
  }
  if (report.verdict === "split") {
    const why = joinPhrases(report.homogeneity.failed.map((rule) => SPLIT_RULES[rule] ?? `it fails the ${rule} rule`));
    const plan = report.split_plan === null ? "" : ` The prisk comment gives a plan for ${plural(report.split_plan.groups.length, "PR", "PRs")}.`;
    return `It can't be reviewed as one PR because ${why}.${plan}`;
  }
  const top = riskiest(report)[0];
  if (top === undefined) return "The PR changes no files.";
  const { bug, miss } = factors(top);
  const standsOut = (report.verdict === "elevated" || report.verdict === "blocked") && top.surface !== "test" && top.surface !== "docs";
  const sentence = standsOut
    ? `Start at ${fileLink(target, top.path)}: it ${bug} and ${miss}.`
    : `No file stands out. The top score is ${fileLink(target, top.path)}, which ${bug} and ${miss}.`;
  const raised = report.verdict === "blocked" && report.atomicity.failed.length > 0
    ? ` It is blocked because ${joinPhrases(report.atomicity.failed.map((check) => ATOMICITY_CHECKS[check] ?? `the ${check} check fails`))}.`
    : report.overrides.length > 0 && report.band !== report.verdict
      ? ` The ${joinPhrases(report.overrides.map((o) => `\`${o}\``))} override${report.overrides.length === 1 ? " raises" : "s raise"} it from ${report.band}.`
      : "";
  return `${sentence}${raised}`;
};

const whyThisScore = (report: Report, target: Target, bands: Record<Band, [number, number]> | undefined): string[] => {
  const rows = riskiest(report).slice(0, 3).map((unit) => {
    const { impact, bug, miss } = factors(unit);
    return `| ${fileLink(target, unit.path)} | ${unit.S}/5 · ${cell(impact)} | ${unit.O}/5 · ${cell(bug)} | ${unit.D}/5 · ${cell(miss)} | ${unit.rpn} |`;
  });
  const legend = bands === undefined
    ? []
    : [
        "",
        `Bands: ${BANDS.map((band) => {
          const text = `${band} ${bands[band][0]}–${bands[band][1]} (${BAND_ADVICE[band]})`;
          return band === report.band ? `**${text}**` : text;
        }).join(" · ")}`,
      ];
  return [
    "",
    "<details><summary>Why this score</summary>",
    "",
    "| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |",
    "|---|---|---|---|--:|",
    ...rows,
    "",
    `Each file scores impact × chance of a bug × chance we miss it, from 1 to ${MAX_RISK}, and the PR takes its highest file score.`,
    ...legend,
    "",
    `[How the risk scan works](https://github.com/${target.repo}/blob/main/knowledge/risk-scan.md)`,
    "",
    "</details>",
  ];
};

export const riskCallout = (report: Report | undefined, target: Target, bands?: Record<Band, [number, number]>): string[] => {
  if (report === undefined) return ["> [!CAUTION]", "> **Risk unknown: the risk scan did not run.** This PR has no verdict yet."];
  return [
    `> [!${CALLOUTS[report.verdict]}]`,
    `> **${HEADLINES[report.verdict](report.risk)}**`,
    `> ${whereToLook(report, target)}`,
    ...(report.rollback_missing ? ["> Add a `## Rollback` section to the description before merge."] : []),
    ...(report.rollout === "shadow" ? ["> _Shadow mode: this verdict is not enforced yet._"] : []),
    ...(report.units.length > 0 && report.verdict !== "invalid" ? whyThisScore(report, target, bands) : []),
  ];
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
