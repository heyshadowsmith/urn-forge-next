import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { checkContractFile } from "../contract/check-set.ts";
import { stepTold } from "../scenarios/told.ts";

const FILE = "scenario-checking.contract.yaml";
const TEXT = readFileSync(new URL(FILE, import.meta.url), "utf8");

const VALUE_RULES = ["scenario-shape", "filled-input", "filled-scenario"];
const TEXT_RULES = ["plain-number", "well-formed-waiver", "covered-condition", "covered-output", "covered-transition", "covered-state", "covered-bound", "covered-rule", "known-step"];
const FOLDER_RULES = [
  "generated-files-present",
  "generated-files-current",
  "generated-files-load",
  "scenarios-present",
  "earlier-command-passes",
  "output-keeps-rules",
  "implementation-present",
  "implementation-returns",
  "same-output",
  "listed-transition",
  "generated-inputs-pass",
  "enough-generated-inputs",
  "inputs-in-time",
  "pure-implementation",
  "implementation-fits-types",
  "unforced-types",
  "step-value-fits-type",
  "passing-scenario",
  "killed-mutant",
  "needed-waiver",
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
  assert.deepEqual(Object.keys(rules).sort(), [...VALUE_RULES, ...TEXT_RULES, ...FOLDER_RULES].sort());
});

test("each rule that needs a run has no check and no places, because the commands enforce it", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, unknown>> }).rules;
  const unchecked = Object.keys(rules).filter((name) => rules[name]?.["check"] === "none" && rules[name]["applies-to"] === "none");
  assert.deepEqual(unchecked.sort(), [...FOLDER_RULES].sort());
});

test("known-step lists the eight steps that the commands allow", () => {
  const description = (parse(TEXT) as { rules: Record<string, Record<string, string>> }).rules["known-step"]?.["description"] ?? "";
  const allowed = stepTold("Given 2 lines").allowed?.split(" | ") ?? [];
  assert.equal(allowed.length, 8);
  assert.deepEqual(allowed.filter((step) => !description.includes(step)), []);
});

const READERS = ["feature-in-text", "problems-of-features", "waivers-in-file"];

test("the operations of the contract are the checks of its other rules, and three that give what the checks read", () => {
  const { operations } = parse(TEXT) as { operations: Record<string, unknown> };
  assert.deepEqual(Object.keys(operations).sort(), [...[...VALUE_RULES, ...TEXT_RULES].map((name) => `${name}-check`), ...READERS].sort());
});

test("implementation-present asks for each operation that is not written yet, not only for the implementation file", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, string>> }).rules;
  assert.deepEqual([rules["implementation-present"]?.["failure-message"], rules["implementation-present"]?.["fix"]], [
    "Must have an implementation that writes each operation",
    "Write each operation that is not written yet, or run urn-smith generate implementation-stub to write the stub of the implementation",
  ]);
});

test("pure-implementation names the pure subset and tells what to use instead", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, unknown>> }).rules;
  assert.deepEqual([rules["pure-implementation"]?.["failure-message"], rules["pure-implementation"]?.["fix"], rules["pure-implementation"]?.["severity"], rules["pure-implementation"]?.["applies-to"]], [
    "Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state",
    "Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls",
    "error",
    "none",
  ]);
});

test("generated-files-present tells to generate the code into the folder of the contract", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, string>> }).rules;
  assert.deepEqual([rules["generated-files-present"]?.["failure-message"], rules["generated-files-present"]?.["fix"]], [
    "Must have the files that generate code writes beside the contract",
    "Run urn-smith generate code with --out set to the folder of the contract",
  ]);
});

test("plain-number asks for each number of a doc string as digits", () => {
  const rules = (parse(TEXT) as { rules: Record<string, Record<string, string>> }).rules;
  assert.deepEqual([rules["plain-number"]?.["failure-message"], rules["plain-number"]?.["fix"]], [
    "Must write each number as digits, such as 1000",
    "Write the number as digits with an optional minus and fraction",
  ]);
});

test("no name, description or message of the rules and the commands names a programming language or an old command", () => {
  for (const file of ["scenario-checking", "contract-checking", "command-line"]) {
    const text = readFileSync(new URL(`${file}.contract.yaml`, import.meta.url), "utf8");
    assert.doesNotMatch(text, /TypeScript|JavaScript|urn-smith (?:build|check|test)\b(?! (?:contract|scenarios|coverage|types|purity|waivers|inputs))/u, file);
  }
});
