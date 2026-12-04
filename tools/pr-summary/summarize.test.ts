import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import config from "./config.json" with { type: "json" };
import type { Surface } from "../prisk/config.ts";
import { reportOf, unitOf } from "../prisk/fixture.ts";
import { type Commit, commitType, diffLink, replaceBlock, riskCallout, summarize } from "./summarize.ts";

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

test("commit types come from Conventional Commits subjects", () => {
  assert.equal(commitType("feat!: x"), "feat");
  assert.equal(commitType("no type"), "untyped");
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

test("the callout gives the verdict and one sentence on why", () => {
  const top = { ...unitOf("tools/x.ts", 75, ["S: tier 5", "O: complexity +16", "D: coverage 100%"]), S: 5, O: 5, D: 3 };
  assert.deepEqual(riskCallout(reportOf({ verdict: "elevated", risk: 75, band: "elevated", units: [unitOf("a.md", 1), top] })), [
    "> [!WARNING]",
    "> **Risk: elevated (75).** The riskiest file, `tools/x.ts`, scores 5 × 5 × 3 = 75 (severity: tier 5; occurrence: complexity +16; detection: coverage 100%).",
  ]);
  const raised = riskCallout(reportOf({ verdict: "elevated", risk: 20, band: "review", overrides: ["S5_min_elevated"], units: [{ ...top, O: 2, D: 2, rpn: 20 }] }))[1];
  assert.ok(raised.endsWith("and the S5_min_elevated override applies."));
  const blocked = riskCallout(reportOf({ verdict: "blocked", risk: 18, atomicity: { failed: ["flag-flips-last"] }, units: [top] }));
  assert.equal(blocked[0], "> [!CAUTION]");
  assert.ok(blocked[1].endsWith("and the flag-flips-last check fails."));
  assert.equal(riskCallout(reportOf({ verdict: "auto", risk: 1, units: [] }))[1], "> **Risk: auto (1).** The PR changes no files.");
  assert.equal(riskCallout(reportOf({ verdict: "split", homogeneity: { failed: ["H1", "H2"], effects: [] } }))[1], "> **Risk: split (18).** The PR fails the H1 and H2 rules, so it must be split before review.");
  assert.equal(riskCallout(reportOf({ verdict: "invalid", invalid: [{ check: "c", rule: "r", message: "m" }] }))[1], "> **Risk: invalid (18).** 1 check fails, so the PR must be fixed before it is scored.");
  assert.deepEqual(riskCallout(undefined), ["> [!CAUTION]", "> **Risk: unknown.** The risk scan did not run, so this PR has no verdict yet."]);
});

test("the summary opens with the risk callout", () => {
  const { markdown } = summarize([commit("feat: a", [["a.ts", 1]])], config, target, surfaceOf, reportOf({ verdict: "review", risk: 18, units: [] }));
  assert.ok(markdown.startsWith("<!-- pr-summary:start -->\n> [!NOTE]\n> **Risk: review (18).**"));
});
