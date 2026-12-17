import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import plugin, { missingDecisions } from "./commitlint-plugin.ts";
import { lintBody, lintFooter, lintTrailers, parseMessage } from "./message.ts";

const rules = (raw: string): string[] => lintTrailers(raw).map((p) => p.rule);

test("trailers come from the last paragraph only", () => {
  const message = parseMessage("feat: add x\n\nWhy it matters.\n\nEffect: additive\nFlag: auth.x");
  assert.equal(message.type, "feat");
  assert.equal(message.body, "Why it matters.");
  assert.deepEqual(message.trailers, [["Effect", "additive"], ["Flag", "auth.x"]]);
});

test("every commit needs exactly one known Effect", () => {
  assert.deepEqual(rules("fix: x\n\nWhy."), ["trailer-effect-required"]);
  assert.deepEqual(rules("fix: x\n\nWhy.\n\nEffect: modify\nEffect: modify"), ["trailer-effect-required"]);
  assert.deepEqual(rules("fix: x\n\nWhy.\n\nEffect: sideways"), ["trailer-effect-required"]);
  assert.deepEqual(rules("fix: x\n\nWhy.\n\nEffect: modify"), []);
});

test("types allow only their Effects", () => {
  assert.deepEqual(rules("feat: x\n\nWhy.\n\nEffect: none"), ["trailer-effect-type-compat"]);
  assert.deepEqual(rules("refactor: x\n\nWhy.\n\nEffect: modify"), ["trailer-effect-type-compat"]);
  assert.deepEqual(rules("feat!: x\n\nWhy.\n\nEffect: additive"), ["trailer-effect-type-compat"]);
  assert.deepEqual(rules("feat!: x\n\nWhy.\n\nEffect: remove"), []);
  assert.deepEqual(rules("instruction: x\n\nWhy.\n\nEffect: modify"), []);
  assert.deepEqual(rules("instruction: x\n\nWhy.\n\nEffect: none"), ["trailer-effect-type-compat"]);
  assert.deepEqual(rules("revert: x\n\nWhy.\n\nEffect: remove"), []);
});

test("flag and reversible trailers are checked", () => {
  assert.deepEqual(rules("feat: x\n\nWhy.\n\nEffect: additive\nFlag: Bad Flag"), ["trailer-flag-format"]);
  assert.deepEqual(rules("fix: x\n\nWhy.\n\nEffect: modify\nReversible: maybe"), ["trailer-reversible-enum"]);
});

test("only the listed trailers are allowed, and a body is required", () => {
  assert.deepEqual(lintFooter("fix: x\n\nWhy.\n\nEffect: modify\nSigned-off-by: me").map((p) => p.rule), ["trailer-known"]);
  assert.deepEqual(lintBody("fix: x\n\nEffect: modify").map((p) => p.rule), ["body-required"]);
  assert.deepEqual(lintBody("fix: x\n\nWhy.\n\nEffect: modify"), []);
});

test("the commitlint rules report each problem under its own rule", () => {
  const raw = "fix: x\n\nWhy.\n\nEffect: additive\nReversible: maybe";
  const run = (name: keyof typeof plugin.rules, message: string, when?: "always" | "never") =>
    (plugin.rules[name] as unknown as (parsed: { raw: string }, when?: string) => [boolean, string?])({ raw: message }, when);
  assert.equal(run("trailer-effect-type-compat", raw)[0], false);
  assert.equal(run("trailer-reversible-enum", raw)[0], false);
  assert.equal(run("trailer-effect-required", raw)[0], true);
  assert.equal(run("trailer-flag-format", raw)[0], true);
  assert.equal(run("trailer-docs-enum", "fix: x\n\nWhy.\n\nEffect: modify\nDocs: later")[0], false);
  assert.equal(run("trailer-docs-enum", "fix: x\n\nWhy.\n\nEffect: modify\nDocs: unchanged")[0], true);
  assert.equal(run("trailer-known", "fix: x\n\nWhy.\n\nEffect: modify\nDocs: unchanged")[0], true);
  assert.equal(run("trailer-known", "fix: x\n\nWhy.\n\nEffect: modify\nSigned-off-by: A")[0], false);
  assert.equal(run("trailer-known", "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 0001")[0], true);
  assert.equal(run("trailer-decision-format", "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 1")[0], false);
  assert.equal(run("trailer-decision-format", "fix: x\n\nWhy.\n\nEffect: modify\nDecision: 0001")[0], true);
  assert.equal(run("body-required", "fix: x")[0], false);
  assert.deepEqual(run("body-required", "fix: x", "never"), [true]);
});

test("a Decision trailer must name a record that exists", () => {
  const dir = mkdtempSync(join(tmpdir(), "decision-"));
  try {
    const raw = (number: string) => `fix: x\n\nWhy.\n\nEffect: modify\nDecision: ${number}`;
    assert.deepEqual(missingDecisions("fix: x\n\nWhy.\n\nEffect: modify", dir), []);
    assert.equal(missingDecisions(raw("0001"), dir)[0].rule, "trailer-decision-exists");
    writeFileSync(join(dir, "docs-map.yml"), "version: 1\nrollout: shadow\nsites: []\ndecisions: { dir: d, triggers: [] }\nreadme_optional: []\nunlisted: []\ndrift: []\nduplicates: { min_words: 8, exempt: [] }\n");
    mkdirSync(join(dir, "d"));
    writeFileSync(join(dir, "d", "0001-use-node.md"), "# 0001\n");
    assert.deepEqual(missingDecisions(raw("0001"), dir), []);
    assert.deepEqual(missingDecisions(raw("0002"), dir).map((p) => p.message), ["Decision: 0002 names no record in d"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
