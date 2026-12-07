import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { normalize } from "../../products/urn-forge/src/ir/normalize.ts";
import { readContract } from "../../products/urn-forge/src/load/read.ts";
import { baseBranch, createsPr, headBranch, readRequest, repoOf } from "./creates-pr.ts";
import { baseBranchOf, createsPullRequest, headBranchOf, repoOf as repoIn } from "./pr-request.core.ts";
import { PrRequestCommandSchema, PrRequestToolNameSchema } from "./pr-request.gen.ts";

const contract = normalize(readContract(new URL("../../products/urn-forge/contracts/urnforge/pr-request.domain-contract.yaml", import.meta.url)));
const cases = (name: string) => contract.derivations.find((derivation) => derivation.name === name)?.cases ?? [];
const command = (value: unknown) => v.parse(PrRequestCommandSchema, value);

test("the core gives the output of each case of the pr-request contract", () => {
  assert.equal(cases("creates-pull-request").length, 8);
  for (const { inputs, output } of cases("creates-pull-request")) assert.equal(createsPullRequest(v.parse(PrRequestToolNameSchema, inputs["tool-name"]), command(inputs.command)), output, String(inputs.command));
  for (const [name, derive, count] of [["head-branch-of", headBranchOf, 3], ["base-branch-of", baseBranchOf, 3], ["repo-of", repoIn, 2]] as const) {
    assert.equal(cases(name).length, count, name);
    for (const { inputs, output } of cases(name)) assert.equal(derive(command(inputs.command)), output, `${name} ${String(inputs.command)}`);
  }
});

test("each request runs through the boundary built from the contract", () => {
  assert.throws(() => readRequest("Bash", 7 as unknown as string), /urn:domain:urnforge:pr-request:shape:command/);
});

test("pull request creation is caught", () => {
  assert.ok(createsPr("Bash", "gh pr create --fill"));
  assert.ok(createsPr("Bash", "gh api repos/o/r/pulls -f title=x -f head=b -f base=main"));
  assert.ok(createsPr("Bash", "gh api -X POST repos/o/r/pulls --input body.json"));
  assert.ok(createsPr("mcp__github__create_pull_request", ""));
});

test("reading pull requests is allowed", () => {
  assert.ok(!createsPr("Bash", "git status"));
  assert.ok(!createsPr("Bash", "gh api repos/o/r/pulls/1"));
  assert.ok(!createsPr("Bash", "gh api -X GET repos/o/r/pulls"));
  assert.ok(!createsPr("Bash", "gh api repos/o/r/pulls/1/files"));
});

test("the head branch comes from the request", () => {
  assert.equal(headBranch("gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=main"), "claude/a");
  assert.equal(headBranch("gh pr create --head claude/b --fill"), "claude/b");
  assert.equal(headBranch("gh pr create --fill"), undefined);
});

test("the base branch and the repository come from the request", () => {
  assert.equal(baseBranch("gh api repos/o/r/pulls -f title=x -f head=claude/a -f base=claude/b"), "claude/b");
  assert.equal(baseBranch("gh pr create --base main --fill"), "main");
  assert.equal(baseBranch("gh pr create --fill"), undefined);
  assert.equal(repoOf("gh api -X POST repos/o/r/pulls -f head=b"), "o/r");
  assert.equal(repoOf("gh pr create --fill"), undefined);
});
