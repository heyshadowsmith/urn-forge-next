import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import config from "./config.json" with { type: "json" };
import type { Band, Surface } from "../prisk/config.ts";
import { reportOf, unitOf } from "../prisk/fixture.ts";
import { type Commit, diffLink, replaceBlock, riskCallout, summarize } from "./summarize.ts";

const target = { repo: "owner/repo", number: 1 };

const surfaceOf = (path: string): Surface =>
  path.endsWith(".md") ? "docs" : path.includes(".test.") ? "test" : path.startsWith("package") ? "deps" : path.startsWith(".github/") ? "build" : "code";

const commit = (subject: string, files: [string, number][], body = "Because it helps.\n\nEffect: none"): Commit => ({
  sha: createHash("sha1").update(subject).digest("hex"),
  subject,
  body,
  files: files.map(([path, added]) => ({ path, added, deleted: 0 })),
});

test("each commit sits under the surface with most of its lines, in risk order", () => {
  const { markdown } = summarize(
    [
      commit("feat: one", [["a.md", 1], ["tools/a.ts", 3]]),
      commit("feat: two", [[".github/x.yml", 1]]),
      commit("docs: three", [["b.md", 1]]),
      commit("feat: four", [["c.ts", 1], ["c.test.ts", 1]]),
    ],
    config,
    target,
    surfaceOf,
  );
  assert.match(markdown, /### Code Changes\n\n- \*\*One\*\*.*\n.*\n.*\n- \*\*Four\*\*.*\n.*\n.*\n\n### Build Changes\n\n- \*\*Two\*\*.*\n.*\n.*\n\n### Documentation Changes\n\n- \*\*Three\*\*/);
});

test("a commit with no files is listed apart", () => {
  assert.match(summarize([commit("chore: nothing", [])], config, target, surfaceOf).markdown, /### Empty Commits\n\n- \*\*Nothing\*\*/);
});

test("each commit shows its reason without trailers, its lines and a link to its biggest file", () => {
  const { markdown } = summarize(
    [commit("feat: add a | pipe", [["tools/a.ts", 3], ["tools/b.ts", 9]], "Line one.\nLine two.\n\nEffect: additive")],
    config,
    target,
    surfaceOf,
  );
  assert.ok(
    markdown.includes(`- **Add a | pipe**\\\n  Line one. Line two.\\\n  12 lines to read · start at [\`tools/b.ts\`](${diffLink(target, "tools/b.ts")})`),
  );
});

test("lockfile lines are shown apart and never picked as the place to start", () => {
  const { markdown } = summarize([commit("build: lock", [["package-lock.json", 5000], ["package.json", 4]])], config, target, surfaceOf);
  assert.match(markdown, /4 lines to read · 5,000 lockfile lines · start at \[`package\.json`\]/);
});

test("a commit with no reason is flagged and labelled", () => {
  const result = summarize([commit("fix: x", [["a.ts", 1]], "Effect: modify")], config, target, surfaceOf);
  assert.match(result.markdown, /⚠️ No reason given\./);
  assert.deepEqual(result.labels, ["type: fix", "needs: commit reasons"]);
});

test("same input gives same output", () => {
  const commits = [commit("feat: a", [["a.ts", 1]]), commit("docs: b", [["b.md", 2]])];
  assert.equal(summarize(commits, config, target, surfaceOf).markdown, summarize(commits, config, target, surfaceOf).markdown);
});

test("replacing the block leaves other text alone", () => {
  const body = "Intro\n<!-- pr-summary:start -->\nold\n<!-- pr-summary:end -->\nOutro";
  assert.equal(replaceBlock(body, "<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->"), "Intro\n<!-- pr-summary:start -->\nnew\n<!-- pr-summary:end -->\nOutro");
  assert.equal(replaceBlock("Hi", "B"), "B\n\nHi");
});

test("the pie has one slice per surface, counting every changed line", () => {
  const { markdown } = summarize(
    [commit("feat: a", [["a.ts", 10], ["package-lock.json", 90], ["package.json", 2]]), commit("docs: b", [["b.md", 5]]), commit("feat: c", [["c.ts", 1]])],
    config,
    target,
    surfaceOf,
  );
  assert.ok(markdown.includes('```mermaid\npie showData title 108 lines changed, by surface\n    "Dependency Changes" : 92\n    "Code Changes" : 11\n    "Documentation Changes" : 5\n```\n\n### Code Changes'));
});

const bands = { auto: [1, 12], review: [13, 40], elevated: [41, 75], blocked: [76, 125] } as Record<Band, [number, number]>;
const link = (path: string): string => `[\`${path.slice(path.lastIndexOf("/") + 1)}\`](${diffLink(target, path)} "${path}")`;
const contract = { ...unitOf("products/x/doctor.yaml", 60, ["S: tier 3", "O: modify, 135 logic lines", "D: no coverage data"]), S: 3, O: 4, D: 5 };

test("the callout says what to do, where to start and why, in plain words", () => {
  const callout = riskCallout(reportOf({ verdict: "elevated", risk: 60, band: "elevated", units: [unitOf("a.md", 1), contract] }), target, bands);
  assert.deepEqual(callout.slice(0, 4), [
    "> [!WARNING]",
    "> **Read this PR closely: elevated risk (60 of 125).**",
    `> Start at ${link("products/x/doctor.yaml")}: it changes 135 logic lines and has no test coverage.`,
    "> _Shadow mode: this verdict is not enforced yet._",
  ]);
});

test("a low-risk PR has no file that stands out", () => {
  const top = { ...unitOf("src/header.ts", 18, ["S: tier 3", "O: additive, verified unreachable", "D: coverage 100%"]), S: 3, O: 2, D: 3 };
  assert.equal(
    riskCallout(reportOf({ verdict: "review", risk: 18, units: [top] }), target)[2],
    `> No file stands out. The top score is ${link("src/header.ts")}, which only adds code that nothing calls yet and has 100% test coverage.`,
  );
  const test = { ...contract, surface: "test" as const };
  assert.match(riskCallout(reportOf({ verdict: "elevated", risk: 60, units: [test] }), target)[2], /^> No file stands out\./);
});

test("the fold lists the top three files, the formula and the bands", () => {
  const units = [contract, { ...unitOf("b.ts", 27, ["S: tier 3", "O: modify, 42 logic lines", "D: coverage 92%"]), S: 3, O: 3, D: 3 }, unitOf("c.ts", 9), unitOf("d.ts", 1)];
  const text = riskCallout(reportOf({ verdict: "elevated", risk: 60, band: "elevated", units }), target, bands).join("\n");
  assert.ok(text.includes(`| ${link("products/x/doctor.yaml")} | 3/5 · product code | 4/5 · changes 135 logic lines | 5/5 · has no test coverage | 60 |`));
  assert.ok(text.includes("3/5 · changes 42 logic lines | 3/5 · has 92% test coverage | 27 |"));
  assert.ok(!text.includes("d.ts"));
  assert.ok(text.includes("Bands: auto 1–12 (safe to skim) · review 13–40 (normal review) · **elevated 41–75 (read closely)** · blocked 76–125 (don't merge)"));
  assert.ok(text.includes("(https://github.com/owner/repo/blob/main/knowledge/risk-scan.md)"));
  assert.ok(!riskCallout(reportOf({ verdict: "elevated", units }), target).join("\n").includes("Bands:"));
});

test("an unknown reason keeps the words of the scan", () => {
  const odd = { ...contract, reasons: ["S: tier 3", "O: something new", "D: coverage 0%"] };
  assert.match(riskCallout(reportOf({ verdict: "elevated", units: [odd] }), target)[2], /it something new and has no test coverage\.$/);
});

test("the callout says why a verdict was raised, and what is missing", () => {
  const raised = riskCallout(reportOf({ verdict: "elevated", risk: 20, band: "review", overrides: ["S5_min_elevated"], units: [{ ...contract, rpn: 20 }] }), target)[2];
  assert.ok(raised.endsWith("The `S5_min_elevated` override raises it from review."));
  const blocked = riskCallout(reportOf({ verdict: "blocked", risk: 18, atomicity: { failed: ["flag-flips-last"] }, units: [contract] }), target);
  assert.equal(blocked[0], "> [!CAUTION]");
  assert.equal(blocked[1], "> **Don't merge this PR yet: blocked (18 of 125).**");
  assert.ok(blocked[2].endsWith("It is blocked because it flips a flag before the flag's code is on main."));
  const rollback = riskCallout(reportOf({ verdict: "elevated", rollout: "bands", rollback_missing: true, units: [contract] }), target);
  assert.equal(rollback[3], "> Add a `## Rollback` section to the description before merge.");
  assert.ok(!rollback.join("\n").includes("Shadow mode"));
});

test("split, invalid, empty and missing reports each get one plain line", () => {
  assert.equal(riskCallout(reportOf({ verdict: "auto", risk: 1, units: [] }), target)[2], "> The PR changes no files.");
  assert.deepEqual(riskCallout(reportOf({ verdict: "split", homogeneity: { failed: ["H1", "H2"], effects: [] } }), target).slice(1, 3), [
    "> **Split this PR before review.**",
    "> It can't be reviewed as one PR because it mixes more than one Effect and its riskiest part is buried in other changes.",
  ]);
  const invalid = riskCallout(reportOf({ verdict: "invalid", invalid: [{ check: "c", rule: "r", message: "m" }], units: [contract] }), target);
  assert.deepEqual(invalid.slice(1, 3), ["> **Fix the failed checks first.**", "> 1 check fails (`r`), so the PR has no score yet. The prisk comment lists each failure."]);
  assert.ok(!invalid.join("\n").includes("<details>"));
  assert.deepEqual(riskCallout(undefined, target), ["> [!CAUTION]", "> **Risk unknown: the risk scan did not run.** This PR has no verdict yet."]);
});

test("the summary opens with the risk callout", () => {
  const { markdown } = summarize([commit("feat: a", [["a.ts", 1]])], config, target, surfaceOf, reportOf({ verdict: "review", risk: 18, units: [] }));
  assert.ok(markdown.startsWith("<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"));
});
