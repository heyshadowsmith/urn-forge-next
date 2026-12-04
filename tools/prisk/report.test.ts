import assert from "node:assert/strict";
import { test } from "node:test";
import { comment, MARKER, squashTrailers } from "./report.ts";
import { reportOf, unitOf } from "./fixture.ts";

test("a quiet report shows the verdict and the units", () => {
  const text = comment(reportOf({ units: [unitOf("b.ts", 2), unitOf("a.ts", 2, ["D: a | b"])] }), false);
  assert.ok(text.startsWith(`${MARKER}\n**Risk: \`review\`** · score 18 · band \`review\`\n`));
  assert.ok(!text.includes("Shadow mode"));
  assert.ok(text.indexOf("`a.ts`") < text.indexOf("`b.ts`"));
  assert.ok(text.includes("D: a \\| b"));
});

test("a failing report lists every reason it failed", () => {
  const text = comment(
    reportOf({
      verdict: "split",
      overrides: ["S4_min_review"],
      invalid: [{ check: "commits", rule: "trailer-effect-required", message: "no Effect", commit: "0123456789", path: "a.ts" }, { check: "pr", rule: "pr-title", message: "bad title" }],
      homogeneity: { failed: ["H1"], effects: ["none", "modify"] },
      split_plan: {
        strategy: "cherry-pick",
        groups: [
          { step: "prepare", effect: "none", risk: 1, band: "auto", paths: ["a.md"], commits: [] },
          { step: "modify", effect: "modify", risk: 18, band: "review", paths: ["a.ts", "b.ts"], commits: [] },
        ],
        manual: ["abcdef0123"],
        commands: ["git switch -c split-1 main"],
      },
      atomicity: { failed: ["flag-flips-last"] },
      rollback_missing: true,
      unmatched: ["x.bin"],
    }),
    true,
  );
  for (const part of [
    "overrides `S4_min_review`",
    "Shadow mode",
    "- `trailer-effect-required` `0123456` `a.ts`: no Effect",
    "- `pr-title`: bad title",
    "**Split required** (H1), strategy `cherry-pick`",
    "1. `prepare` · Effect `none` · risk 1 (`auto`) · 1 file",
    "2. `modify` · Effect `modify` · risk 18 (`review`) · 2 files",
    "Commits to split by hand: `abcdef0`",
    "git switch -c split-1 main",
    "**Atomicity failed:** `flag-flips-last`",
    "## Rollback",
    "`x.bin`",
  ]) assert.ok(text.includes(part), part);
});

test("squash trailers carry the last Effect and the score", () => {
  assert.equal(squashTrailers(reportOf({ homogeneity: { failed: [], effects: ["none", "additive"] } })), "Effect: additive\nRisk-Score: 18\nRisk-Band: review");
  assert.equal(squashTrailers(reportOf({ homogeneity: { failed: [], effects: [] } })).split("\n")[0], "Effect: none");
});
