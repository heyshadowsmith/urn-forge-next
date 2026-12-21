import assert from "node:assert/strict";
import { test } from "node:test";
import config from "./config.json" with { type: "json" };
import type { Band, Surface } from "../risk-scan/config.ts";
import { reportOf, unitOf } from "../risk-scan/fixture.ts";
import { type Commit, diffLink, labelPlan, parseNumstat, replaceBlock, riskCallout, stripAttribution, summarize } from "./summarize.ts";

const target = { repo: "owner/repo", number: 1 };

const surfaceOf = (path: string): Surface =>
  path.endsWith(".md") ? "docs" : path.includes(".test.") ? "test" : path.startsWith("package") ? "deps" : path.startsWith(".github/") ? "build" : "code";

const commit = (subject: string, files: [string, number][], body = "Because it helps.\n\nEffect: none"): Commit => ({
  subject,
  body,
  files: files.map(([path, added]) => ({ path, added, deleted: 0 })),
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

test("the summary opens with the risk callout", () => {
  const { markdown } = summarize([commit("feat: a", [["a.ts", 1]])], config, target, surfaceOf, reportOf({ verdict: "review", risk: 18, units: [] }));
  assert.ok(markdown.startsWith("<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"));
});

test("the callout links each file to its diff and shows the bands of the risk map", () => {
  const bands = { auto: [1, 12], review: [13, 40], elevated: [41, 75], blocked: [76, 125] } as Record<Band, [number, number]>;
  const unit = { ...unitOf("src/a.ts", 18, ["S: tier 3", "O: modify, 4 logic lines", "D: coverage 90%"]), S: 3, O: 2, D: 3 };
  const callout = riskCallout(reportOf({ verdict: "review", risk: 18, units: [unit] }), target, bands).join("\n");
  assert.ok(callout.includes(`[\`a.ts\`](${diffLink(target, "src/a.ts")} "src/a.ts")`));
  assert.ok(callout.includes("**review 13–40 (normal review)**"));
  assert.ok(callout.includes("> _Shadow mode: this verdict is not enforced yet._"));
});

test("the shell passes the description, the labels and the numstat output through the core", () => {
  assert.equal(stripAttribution(replaceBlock("Hi\n\nhttps://claude.ai/code/session_1", "B")), "B\n\nHi");
  assert.deepEqual(labelPlan(["type: fix", "bug"], ["type: feat"]), { remove: ["type: fix"], add: ["type: feat"] });
  assert.deepEqual(parseNumstat("3\t1\tsrc/a.ts\n-\t-\tlogo.png\n"), [
    { path: "src/a.ts", added: 3, deleted: 1 },
    { path: "logo.png", added: 0, deleted: 0 },
  ]);
});
