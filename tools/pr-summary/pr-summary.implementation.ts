import { type BandRanges, type CalloutUnit, type FileChange, type FileLinks, LabelPlanSchema, NumstatEntriesSchema, type PrSummaryImplementation, type RiskFacts, type SurfaceNames, SummarySchema } from "./pr-summary.generated.ts";
import { parseOrFail, Decimal } from "./runtime.ts";

const OPERATION = "urn:urn-smith-tools:pr-summary:operation:";
const START = "<!-- pr-summary:start -->";
const END = "<!-- pr-summary:end -->";
const SURFACES = ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"];
const MANAGED = ["complexity: ", "type: ", "needs: "];
const SESSION_LINK = /\n*^[ \t]*https:\/\/claude\.ai\/code\/session_\S+[ \t]*$/gm;
const GENERATED_BY = /\n*^[ \t]*(?:-{3,}[ \t]*\n\s*)?(?:🤖[ \t]*)?_?Generated (?:by|with) \[Claude Code\]\(https:\/\/claude\.(?:ai|com)\/[^)]*\)_?[ \t]*$/gm;
const NUMSTAT = /^([^\t\n]*)\t([^\t\n]*)\t(.*)$/gm;

const MAX_RISK = 125;
const BANDS = ["auto", "review", "elevated", "blocked"] as const;

const CALLOUTS = new Map([
  ["auto", "TIP"],
  ["review", "NOTE"],
  ["elevated", "WARNING"],
  ["blocked", "CAUTION"],
  ["split", "CAUTION"],
  ["invalid", "CAUTION"],
]);

const HEADLINES = new Map<string, (risk: string) => string>([
  ["auto", (risk) => `Safe to skim: low risk (${risk} of ${String(MAX_RISK)}).`],
  ["review", (risk) => `Give this PR a normal review: moderate risk (${risk} of ${String(MAX_RISK)}).`],
  ["elevated", (risk) => `Read this PR closely: elevated risk (${risk} of ${String(MAX_RISK)}).`],
  ["blocked", (risk) => `Don't merge this PR yet: blocked (${risk} of ${String(MAX_RISK)}).`],
  ["split", () => "Split this PR before review."],
  ["invalid", () => "Fix the failed checks first."],
]);

const BAND_ADVICE = new Map([
  ["auto", "safe to skim"],
  ["review", "normal review"],
  ["elevated", "read closely"],
  ["blocked", "don't merge"],
]);

const SPLIT_RULES = new Map([
  ["H1", "it mixes more than one Effect"],
  ["H2", "its riskiest part is buried in other changes"],
  ["H3", "it mixes schema changes with other changes"],
  ["H4", "it changes a contract and the files that use it"],
]);

const ATOMICITY_CHECKS = new Map([
  ["builds-alone", "the tests do not pass"],
  ["no-hidden-dependencies", "it depends on another open PR"],
  ["safe-deploy-order", "its changes are not safe to deploy in this order"],
  ["safe-consumers", "it removes something that other files still use"],
  ["flag-flips-last", "it flips a flag before the flag's code is on main"],
]);

const IMPACT = new Map([
  ["schema", "schema"],
  ["contract", "contract"],
  ["instruction", "agent instructions"],
  ["config", "risk scan config"],
  ["deps", "dependencies"],
  ["code", "product code"],
  ["build", "build or CI"],
  ["test", "test"],
  ["docs", "docs"],
]);

const EFFECT_VERBS = new Map([
  ["none", "touches"],
  ["additive", "adds"],
  ["modify", "changes"],
  ["remove", "removes"],
]);

const grouped = (text: string): string => text.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const plural = (count: number, one: string, many: string): string => `${grouped(String(count))} ${count === 1 ? one : many}`;
const joinPhrases = (phrases: readonly string[]): string => (phrases.length > 1 ? `${phrases.slice(0, -1).join(", ")} and ${phrases.at(-1) ?? ""}` : phrases.join(""));
const whole = (value: Decimal): number => Number(value.toString());

type Rule = [RegExp, (groups: string[]) => string];

const CHANCE_OF_A_BUG: Rule[] = [
  [/^none, mechanical$/, () => "changes no behavior, and a tool checked it"],
  [/^none, test-backed$/, () => "changes no behavior, and tests show it"],
  [/^additive, verified unreachable$/, () => "only adds code that nothing calls yet"],
  [/^dependency changes$/, () => "changes dependencies"],
  [/^lockfile without its manifest$/, () => "changes a lockfile without its manifest"],
  [
    /^(\w+)( \(unverified\))?, (\d+) logic lines$/,
    ([effect = "", unverified = "", count = ""]) => `${EFFECT_VERBS.get(effect) ?? effect} ${plural(Number(count), "logic line", "logic lines")}${unverified === "" ? "" : ", and its Effect is not proven"}`,
  ],
  [/^complexity \+(\d+)$/, ([count = ""]) => `adds ${plural(Number(count), "branch", "branches")} to the logic`],
  [/^hotspot, (\d+) incidents?$/, ([count = ""]) => `is a hotspot, with ${plural(Number(count), "past incident", "past incidents")}`],
  [/^concurrency pattern (.+)$/, ([pattern = ""]) => `matches the concurrency pattern \`${pattern}\``],
  [/^no risk signal$/, () => "shows no risk signal"],
  [/^(docs|test)$/, ([surface = ""]) => `is a ${surface} file`],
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
  [/^coverage 0%(, no logic lines)?$/, ([noLogic = ""]) => `has no test coverage${noLogic === "" ? "" : " and no logic"}`],
  [/^coverage (\d+)%( with rollout control)?$/, ([count = "", rollout = ""]) => `has ${count}% test coverage${rollout === "" ? "" : ", behind a rollout control"}`],
];

const plainWords = (text: string, rules: readonly Rule[]): string => {
  const phrases = rules.flatMap(([pattern, phrase]) => {
    const found = pattern.exec(text);
    return found === null ? [] : [phrase(found.slice(1).map((group) => group ?? ""))];
  });
  return phrases.at(0) ?? text;
};

const LOCKFILE = "S, O, D: ";

const reasonOf = ({ reasons }: CalloutUnit, letter: string): string => {
  const own = reasons.find((reason) => reason.startsWith(`${letter}: `));
  if (own !== undefined) return own.slice(3);
  return reasons.find((reason) => reason.startsWith(LOCKFILE))?.slice(LOCKFILE.length) ?? "";
};

const factors = (unit: CalloutUnit): { impact: string; bug: string; miss: string } => {
  if (unit.reasons.some((reason) => reason.startsWith(LOCKFILE))) return { impact: "lockfile", bug: "is scored with its manifest", miss: "is scored with its manifest" };
  return {
    impact: `${IMPACT.get(unit.surface) ?? unit.surface}${unit.reversible ? "" : ", can't be undone"}`,
    bug: plainWords(reasonOf(unit, "O"), CHANCE_OF_A_BUG),
    miss: plainWords(reasonOf(unit, "D"), CHANCE_WE_MISS_IT),
  };
};

const fileLink = (links: FileLinks, path: string): string => {
  const url = links.find((link) => link.path === path)?.url ?? "";
  return `[\`${path.slice(path.lastIndexOf("/") + 1)}\`](${url} "${path}")`;
};

const cell = (text: string): string => text.replace(/\|/g, "\\|");

const riskiest = (units: readonly CalloutUnit[]): CalloutUnit[] => {
  const byPath = [...new Set(units.map(({ path }) => path))].sort().flatMap((path) => units.filter((unit) => unit.path === path));
  return byPath.sort((left, right) => right.rpn.compare(left.rpn));
};

const raisedBy = ({ verdict, band, overrides, atomicity }: RiskFacts): string => {
  if (verdict === "blocked" && atomicity.length > 0) return ` It is blocked because ${joinPhrases(atomicity.map((check) => ATOMICITY_CHECKS.get(check) ?? `the ${check} check fails`))}.`;
  if (overrides.length === 0 || String(band) === String(verdict)) return "";
  return ` The ${joinPhrases(overrides.map((override) => `\`${override}\``))} override${overrides.length === 1 ? " raises" : "s raise"} it from ${band}.`;
};

const whereToLook = (risk: RiskFacts, links: FileLinks): string => {
  const { verdict, homogeneity, units, "failed-rules": failed, "split-groups": groups } = risk;
  if (verdict === "invalid") {
    const rules = [...new Set(failed.map((rule) => `\`${rule}\``))];
    return `${plural(failed.length, "check fails", "checks fail")} (${joinPhrases(rules)}), so the PR has no score yet. The risk scan comment lists each failure.`;
  }
  if (verdict === "split") {
    const why = joinPhrases(homogeneity.map((rule) => SPLIT_RULES.get(rule) ?? `it fails the ${rule} rule`));
    const plan = groups === undefined ? "" : ` The risk scan comment gives a plan for ${plural(whole(groups), "PR", "PRs")}.`;
    return `It can't be reviewed as one PR because ${why}.${plan}`;
  }
  const [top] = riskiest(units);
  if (top === undefined) return "The PR changes no files.";
  const { bug, miss } = factors(top);
  const standsOut = (verdict === "elevated" || verdict === "blocked") && top.surface !== "test" && top.surface !== "docs";
  const sentence = standsOut
    ? `Start at ${fileLink(links, top.path)}: it ${bug} and ${miss}.`
    : `No file stands out. The top score is ${fileLink(links, top.path)}, which ${bug} and ${miss}.`;
  return `${sentence}${raisedBy(risk)}`;
};

const legend = (bands: BandRanges | undefined, current: string): string[] => {
  if (bands === undefined) return [];
  const { auto, review, elevated, blocked } = bands;
  const ranges = [auto, review, elevated, blocked];
  const parts = BANDS.map((band, index) => {
    const range = ranges.at(index);
    const text = `${band} ${range?.low.toString() ?? ""}–${range?.high.toString() ?? ""} (${BAND_ADVICE.get(band) ?? ""})`;
    return band === current ? `**${text}**` : text;
  });
  return ["", `Bands: ${parts.join(" · ")}`];
};

const whyThisScore = (risk: RiskFacts, links: FileLinks, bands: BandRanges | undefined, repo: string): string[] => {
  const rows = riskiest(risk.units)
    .slice(0, 3)
    .map((unit) => {
      const { impact, bug, miss } = factors(unit);
      return `| ${fileLink(links, unit.path)} | ${unit.s.toString()}/5 · ${cell(impact)} | ${unit.o.toString()}/5 · ${cell(bug)} | ${unit.d.toString()}/5 · ${cell(miss)} | ${unit.rpn.toString()} |`;
    });
  return [
    "",
    "<details><summary>Why this score</summary>",
    "",
    "| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |",
    "|---|---|---|---|--:|",
    ...rows,
    "",
    `Each file scores impact × chance of a bug × chance we miss it, from 1 to ${String(MAX_RISK)}, and the PR takes its highest file score.`,
    ...legend(bands, risk.band),
    "",
    `[How the risk scan works](https://github.com/${repo}/blob/main/knowledge/risk-scan.md)`,
    "",
    "</details>",
  ];
};

const linesOf = (file: FileChange): number => whole(file.added) + whole(file.deleted);
const sumOf = (files: readonly FileChange[]): number => files.reduce((n, file) => n + linesOf(file), 0);
const oneLine = (text: string): string => text.replace(/\s*\n\s*/g, " ").trim();
const titleOf = (subject: string): string => {
  const title = subject.replace(/^\w+(\([^)]*\))?!?:\s*/, "");
  return title.charAt(0).toUpperCase() + title.slice(1);
};

const totalsOf = (files: readonly FileChange[]): Map<string, number> => {
  const totals = new Map<string, number>();
  for (const file of files) totals.set(String(file.surface), (totals.get(String(file.surface)) ?? 0) + linesOf(file));
  return totals;
};

const topSurface = (files: readonly FileChange[]): string | undefined => {
  const totals = totalsOf(files);
  const ranked = SURFACES.flatMap((surface) => {
    const count = totals.get(surface);
    return count === undefined ? [] : [{ surface, count }];
  });
  return ranked.reduce<(typeof ranked)[number] | undefined>((best, next) => (best === undefined || next.count > best.count ? next : best), undefined)?.surface;
};

const namesOf = (names: SurfaceNames): Map<string, string> => {
  const { schema, contract, instruction, config, deps, code, build, test, docs } = names;
  return new Map([["schema", schema], ["contract", contract], ["instruction", instruction], ["config", config], ["deps", deps], ["code", code], ["build", build], ["test", test], ["docs", docs]]);
};

export const implementation: PrSummaryImplementation = {
  riskCallout: ({ risk, repo, links, bands }) => {
    if (risk === undefined) return ["> [!CAUTION]", "> **Risk unknown: the risk scan did not run.** This PR has no verdict yet."].join("\n");
    const { verdict, units, shadow, "rollback-missing": rollbackMissing } = risk;
    const headline = HEADLINES.get(verdict) ?? (() => "");
    return [
      `> [!${CALLOUTS.get(verdict) ?? ""}]`,
      `> **${headline(risk.risk.toString())}**`,
      `> ${whereToLook(risk, links)}`,
      ...(rollbackMissing ? ["> Add a `## Rollback` section to the description before merge."] : []),
      ...(shadow ? ["> _Shadow mode: this verdict is not enforced yet._"] : []),
      ...(units.length > 0 && verdict !== "invalid" ? whyThisScore(risk, links, bands, repo) : []),
    ].join("\n");
  },
  prSummary: ({ callout, commits, names, links }) => {
    const headings = namesOf(names);
    const urlOf = (path: string): string => links.find((link) => link.path === path)?.url ?? "";
    const rows = commits.map((commit) => {
      const read = commit.files.filter((file) => !file.lockfile);
      const chosen = read.length > 0 ? read : commit.files;
      const most = Math.max(...chosen.map(linesOf));
      const [start] = chosen.filter((file) => linesOf(file) === most).map((file) => file.path).sort();
      return {
        type: commit.type,
        surface: topSurface(chosen),
        title: titleOf(commit.subject),
        reason: commit.reason.trim(),
        start,
        read: sumOf(read),
        lockfile: sumOf(commit.files.filter((file) => file.lockfile)),
      };
    });
    const factsOf = (row: (typeof rows)[number]): string =>
      [
        plural(row.read, "line to read", "lines to read"),
        ...(row.lockfile > 0 ? [plural(row.lockfile, "lockfile line", "lockfile lines")] : []),
        ...(row.start === undefined ? [] : [`start at [\`${row.start}\`](${urlOf(row.start)})`]),
      ].join(" · ");
    const totals = totalsOf(commits.flatMap((commit) => commit.files));
    const slices = SURFACES.flatMap((surface) => {
      const count = totals.get(surface);
      return count === undefined || count === 0 ? [] : [{ name: headings.get(surface) ?? "", count }];
    }).sort((a, b) => b.count - a.count);
    const total = slices.reduce((n, slice) => n + slice.count, 0);
    const groups = [
      ...SURFACES.map((surface) => ({ name: headings.get(surface) ?? "", items: rows.filter((row) => row.surface === surface) })),
      { name: "Empty Commits", items: rows.filter((row) => row.surface === undefined) },
    ].filter((group) => group.items.length > 0);
    const markdown = [
      START,
      callout,
      ...(slices.length > 0
        ? ["", "```mermaid", `pie showData title ${plural(total, "line", "lines")} changed, by surface`, ...slices.map((slice) => `    "${slice.name}" : ${String(slice.count)}`), "```"]
        : []),
      ...groups.flatMap((group) => [
        "",
        `### ${group.name}`,
        "",
        ...group.items.flatMap((row) => [`- **${row.title}**\\`, `  ${row.reason === "" ? "⚠️ No reason given." : oneLine(row.reason)}\\`, `  ${factsOf(row)}`]),
      ]),
      END,
    ].join("\n");
    const labels = [
      ...[...new Set(rows.map((row) => row.type))].sort().map((type) => `type: ${type}`),
      ...(rows.some((row) => row.reason === "") ? ["needs: commit reasons"] : []),
    ];
    return parseOrFail(SummarySchema, { markdown, labels }, `${OPERATION}pr-summary`);
  },
  replaceBlock: ({ body, block }) => {
    const start = body.indexOf(START);
    const end = body.indexOf(END);
    if (start === -1 || end === -1) return `${block}\n\n${body}`.trimEnd();
    return body.slice(0, start) + block + body.slice(end + END.length);
  },
  stripAttribution: ({ body }) => {
    const next = body.replace(SESSION_LINK, "").replace(GENERATED_BY, "");
    return next === body ? body : next.replace(/^\n+/, "").trimEnd();
  },
  labelPlan: ({ current, wanted }) => {
    const managed = current.filter((label) => MANAGED.some((prefix) => label.startsWith(prefix)));
    return parseOrFail(LabelPlanSchema, { remove: managed.filter((label) => !wanted.includes(label)), add: wanted.filter((label) => !managed.includes(label)) }, `${OPERATION}label-plan`);
  },
  parseNumstat: ({ text }) => {
    const count = (value: string): Decimal => Decimal.of(value === "-" ? "0" : value);
    const entries = [...text.matchAll(NUMSTAT)].map(([, added = "", deleted = "", path = ""]) => ({ path, added: count(added), deleted: count(deleted) }));
    return parseOrFail(NumstatEntriesSchema, entries, `${OPERATION}parse-numstat`);
  },
};
