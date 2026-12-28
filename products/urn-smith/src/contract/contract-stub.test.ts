import assert from "node:assert/strict";
import { test } from "node:test";
import { CORE_CONTRACT } from "../contracts/core-contract.generated.ts";
import { valueOf } from "../contracts/runtime.ts";
import { checkContractFiles, type Problem } from "./check-set.ts";
import { contractStubText } from "./contract-stub.ts";

const TEXT = contractStubText("acme", "billing");
const HOLE = /^( *)(description|intent):$/gmu;
const problemsIn = (text: string): Problem[] => Object.values(checkContractFiles([{ name: "billing.contract.yaml", text }])).flat();

test("a fresh stub has one problem for each empty description and intent, and no other problem", () => {
  const holes = [...TEXT.matchAll(HOLE)].length;
  const problems = problemsIn(TEXT);
  assert.equal(problems.length, holes);
  assert.ok(problems.every(({ path }) => /\/(?:description|intent)$/u.test(path)));
});

test("a stub with its texts written has no problem", () => {
  assert.deepEqual(problemsIn(TEXT.replace(HOLE, "$1$2: A text")), []);
});

test("a stub with all but one of its texts written still has a problem", () => {
  let left = 0;
  assert.equal(problemsIn(TEXT.replace(HOLE, (hole) => (left++ === 0 ? hole : `${hole} A text`))).length, 1);
});

const argumentsOf = (rule: unknown): string => {
  const names = new Set([...`${String(valueOf(rule, "failure-message"))} ${String(valueOf(rule, "fix"))}`.matchAll(/\{([a-z-]+)\}/gu)].map(([, name]) => name));
  return names.size === 0 ? "" : ` (${[...names].join(", ")})`;
};

test("the comments list each standard rule with its arguments, under each type that it applies to, and no other", () => {
  const rules = Object.keys(Object(CORE_CONTRACT.rules)).map((name) => ({ name, rule: valueOf(CORE_CONTRACT.rules, name) }));
  for (const kind of ["decimal", "string", "array", "map", "object"]) {
    const line = TEXT.split("\n").find((each) => each.startsWith(`#   ${kind}:`))!;
    const wanted = rules.filter(({ rule }) => [valueOf(rule, "applies-to")].flat().includes(kind)).map(({ name, rule }) => `${name}${argumentsOf(rule)}`);
    assert.deepEqual(line.slice(line.indexOf(":") + 1).trim().split(", ").toSorted(), wanted.toSorted(), kind);
  }
});

test("the stub names the version of the core contract, and holds no name of another contract", () => {
  assert.ok(TEXT.includes(`  urn:urn-smith:core: ${String(valueOf(CORE_CONTRACT.contract, "version"))}\n`));
  assert.deepEqual(new Set([...contractStubText("shop", "orders").matchAll(/urn:[a-z-]+:[a-z-]+/gu)].map(([urn]) => urn)), new Set(["urn:urn-smith:core", "urn:shop:orders"]));
});
