import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { checkContractFile } from "../contract/check-set.ts";

const FILE = "scenario-checking.contract.yaml";
const TEXT = readFileSync(new URL(FILE, import.meta.url), "utf8");

const VALUE_RULES = ["scenario-shape", "filled-input", "filled-scenario"];
const RUN_RULES = [
  "built-files-present",
  "built-files-load",
  "output-keeps-rules",
  "implementation-present",
  "implementation-returns",
  "same-output",
  "plain-number",
  "generated-inputs-pass",
  "enough-generated-inputs",
  "inputs-in-time",
  "pure-implementation",
  "step-value-fits-type",
  "passing-scenario",
  "killed-mutant",
  "well-formed-waiver",
  "needed-waiver",
  "covered-condition",
  "covered-output",
  "covered-rule",
  "known-step",
];

test("the scenario-checking contract passes the check with no problem and no warning", () => {
  assert.deepEqual(checkContractFile(FILE, TEXT), []);
});

test("the scenario-checking contract is urn:urn-smith:scenario-checking at 0.1.0", () => {
  const contract = (parse(TEXT) as { contract: Record<string, string> }).contract;
  assert.deepEqual([contract["namespace"], contract["domain"], contract["version"]], ["urn-smith", "scenario-checking", "0.1.0"]);
});

test("the contract declares each problem of the scenario check as a rule, and no other rule", () => {
  const rules = (parse(TEXT) as { rules: Record<string, unknown> }).rules;
  assert.deepEqual(Object.keys(rules).sort(), [...VALUE_RULES, ...RUN_RULES].sort());
});

const READERS = ["feature-in-text", "problems-of-features", "problems-of-run", "waivers-in-file"];

test("the operations of the contract are the checks of its rules, and four that give what the checks read", () => {
  const { rules, operations } = parse(TEXT) as { rules: Record<string, { check: string }>; operations: Record<string, unknown> };
  assert.deepEqual(Object.keys(operations).sort(), [...Object.values(rules).map(({ check }) => check.split(":").at(-1)), ...READERS].sort());
});

test("implementation-present asks for each operation that is not written yet, not only for the implementation file", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, string>> }).rules;
  assert.deepEqual([rules["implementation-present"]?.["failure-message"], rules["implementation-present"]?.["fix"]], [
    "Must have an implementation that writes each operation",
    "Write each operation that is not written yet, or run urn-smith build to write the stub of the implementation",
  ]);
});

test("pure-implementation names the pure subset and tells what to use instead", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, unknown>> }).rules;
  assert.deepEqual([rules["pure-implementation"]?.["failure-message"], rules["pure-implementation"]?.["fix"], rules["pure-implementation"]?.["severity"], rules["pure-implementation"]?.["applies-to"]], [
    "Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state",
    "Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls",
    "error",
    ["object"],
  ]);
});

test("built-files-present tells to build into the folder of the contract", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, string>> }).rules;
  assert.deepEqual([rules["built-files-present"]?.["failure-message"], rules["built-files-present"]?.["fix"]], [
    "Must have the files that build writes beside the contract",
    "Run urn-smith build with --out set to the folder of the contract",
  ]);
});

test("plain-number asks for each number of a doc string as digits", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, string>> }).rules;
  assert.deepEqual([rules["plain-number"]?.["failure-message"], rules["plain-number"]?.["fix"]], [
    "Must write each number as digits, such as 1000",
    "Write the number as digits with an optional minus and fraction",
  ]);
});
