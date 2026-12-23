import { type BandRanges, type CalloutUnit, type FileChange, type FileLinks, LabelPlanSchema, NumstatEntriesSchema, type PrSummaryImplementation, type RiskFacts, type SurfaceNames, SummarySchema } from "./pr-summary.generated.ts";
import { parseOrFail, Decimal } from "./runtime.ts";

const OPERATION = "urn:urn-smith-tools:pr-summary:operation:";
const SURFACES = ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"];
const MANAGED = ["complexity: ", "type: ", "needs: "];
const NUMSTAT = /^([^\t\n]*)\t([^\t\n]*)\t(.*)$/gm;

const MAX_RISK = 125;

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

const grouped = (text: string): string => text.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const plural = (count: number, one: string, many: string): string => `${grouped(String(count))} ${count === 1 ? one : many}`;
const joinPhrases = (phrases: readonly string[]): string => (phrases.length > 1 ? `${phrases.slice(0, -1).join(", ")} and ${phrases.slice(-1).join("")}` : phrases.join(""));
const whole = (value: Decimal): number => Number(value.toString());

const impactOf = ({ lockfile, surface, reversible }: CalloutUnit): string => (lockfile ? "lockfile" : `${String(IMPACT.get(surface))}${reversible ? "" : ", can't be undone"}`);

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
  if (atomicity.length > 0) return ` It is blocked because ${joinPhrases(atomicity.map((check) => ATOMICITY_CHECKS.get(check) ?? `the ${check} check fails`))}.`;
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
  const { "chance-of-a-bug": bug, "chance-we-miss-it": miss } = top;
  const standsOut = (verdict === "elevated" || verdict === "blocked") && top.surface !== "test" && top.surface !== "docs";
  const sentence = standsOut
    ? `Start at ${fileLink(links, top.path)}: it ${bug} and ${miss}.`
    : `No file stands out. The top score is ${fileLink(links, top.path)}, which ${bug} and ${miss}.`;
  return `${sentence}${raisedBy(risk)}`;
};

const legend = (bands: BandRanges | undefined, current: string): string[] => {
  if (bands === undefined) return [];
  const { auto, review, elevated, blocked } = bands;
  const ranges = [["auto", auto], ["review", review], ["elevated", elevated], ["blocked", blocked]] as const;
  const parts = ranges.map(([band, { low, high }]) => {
    const text = `${band} ${low.toString()}–${high.toString()} (${String(BAND_ADVICE.get(band))})`;
    return band === current ? `**${text}**` : text;
  });
  return ["", `Bands: ${parts.join(" · ")}`];
};

const whyThisScore = (risk: RiskFacts, links: FileLinks, bands: BandRanges | undefined, repo: string): string[] => {
  const rows = riskiest(risk.units)
    .slice(0, 3)
    .map((unit) => {
      const { "chance-of-a-bug": bug, "chance-we-miss-it": miss } = unit;
      return `| ${fileLink(links, unit.path)} | ${unit.s.toString()}/5 · ${impactOf(unit)} | ${unit.o.toString()}/5 · ${cell(bug)} | ${unit.d.toString()}/5 · ${cell(miss)} | ${unit.rpn.toString()} |`;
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
    const { verdict, units, shadow } = risk;
    return [
      `> [!${String(CALLOUTS.get(verdict))}]`,
      `> **${String(HEADLINES.get(verdict)?.(risk.risk.toString()))}**`,
      `> ${whereToLook(risk, links)}`,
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
      return count === undefined || count === 0 ? [] : [{ name: String(headings.get(surface)), count }];
    }).sort((a, b) => b.count - a.count);
    const total = slices.reduce((n, slice) => n + slice.count, 0);
    const groups = [
      ...SURFACES.map((surface) => ({ name: String(headings.get(surface)), items: rows.filter((row) => row.surface === surface) })),
      { name: "Empty Commits", items: rows.filter((row) => row.surface === undefined) },
    ].filter((group) => group.items.length > 0);
    const markdown = [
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
    ].join("\n");
    const labels = [
      ...[...new Set(rows.map((row) => row.type))].sort().map((type) => `type: ${type}`),
      ...(rows.some((row) => row.reason === "") ? ["needs: commit reasons"] : []),
    ];
    return parseOrFail(SummarySchema, { markdown, labels }, `${OPERATION}pr-summary`);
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
