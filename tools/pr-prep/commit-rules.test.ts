import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { normalize } from "../../products/urn-forge/src/ir/normalize.ts";
import { readContract } from "../../products/urn-forge/src/load/read.ts";
import { commitTypeOf, markdownInCodeCommit as markdownIn } from "./commit-rules.core.ts";
import { CommitRulesPathsSchema, CommitRulesSubjectSchema } from "./commit-rules.gen.ts";
import { commitType, markdownInCodeCommit } from "./commit-rules.ts";

const contract = normalize(readContract(new URL("../../products/urn-forge/contracts/urnforge/commit-rules.domain-contract.yaml", import.meta.url)));
const cases = (name: string) => contract.derivations.find((derivation) => derivation.name === name)?.cases ?? [];

test("the core gives the output of each case of commit-type-of and markdown-in-code-commit", () => {
  assert.equal(cases("commit-type-of").length, 3);
  for (const { inputs, output } of cases("commit-type-of")) assert.equal(commitTypeOf(v.parse(CommitRulesSubjectSchema, inputs.subject)), output, String(inputs.subject));
  assert.equal(cases("markdown-in-code-commit").length, 5);
  for (const { inputs, output } of cases("markdown-in-code-commit")) {
    assert.deepEqual(markdownIn(v.parse(CommitRulesSubjectSchema, inputs.subject), v.parse(CommitRulesPathsSchema, inputs.paths)), output, String(inputs.subject));
  }
});

test("code commits may not change Markdown", () => {
  assert.deepEqual(markdownInCodeCommit("feat: add a rule", ["a.ts", "README.md"]), ["README.md"]);
  assert.deepEqual(markdownInCodeCommit("feat: add a rule", ["a.ts"]), []);
});

test("docs and instruction commits may change Markdown", () => {
  assert.deepEqual(markdownInCodeCommit("docs: explain", ["README.md"]), []);
  assert.deepEqual(markdownInCodeCommit("instruction: steer", ["AGENTS.md"]), []);
});

test("commit types come from Conventional Commits subjects", () => {
  assert.equal(commitType("feat!: x"), "feat");
  assert.equal(commitType("no type"), "untyped");
});

test("each result runs through the boundary built from the contract", () => {
  assert.throws(() => markdownInCodeCommit("feat: x", [7 as unknown as string]), /urn:domain:urnforge:commit-rules:shape:paths/);
  assert.throws(() => commitType(7 as unknown as string), /urn:domain:urnforge:commit-rules:shape:subject/);
});
