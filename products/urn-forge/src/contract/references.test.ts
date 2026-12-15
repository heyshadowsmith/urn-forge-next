import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles } from "./header.ts";

const CORE_RULE = "urn:urn-forge:core:rule";

const FIXTURES = new URL("../../fixtures/domain/", import.meta.url);
const fixtures = readdirSync(FIXTURES)
  .filter((name) => name.endsWith(".contract.yaml"))
  .map((name) => ({ name, text: readFileSync(new URL(name, FIXTURES), "utf8") }));
const checkContractFile = (name: string, text: string) => checkContractFiles([{ name, text }, ...fixtures])[name] ?? [];

interface Sections {
  uses?: string;
  definitions?: string;
  rules?: string;
  operations?: string;
}

const block = (key: string, lines: string): string[] => (lines === "none" ? [`${key}: none`] : [`${key}:`, ...lines.split("\n").map((line) => `  ${line}`)]);

const contract = (sections: Sections): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "  compatibility:",
    "    callers: refuse-unknown",
    ...block("uses", sections.uses ?? "none"),
    ...block("definitions", sections.definitions ?? "none"),
    ...block("rules", sections.rules ?? "none"),
    ...block("operations", sections.operations ?? "none"),
    "",
  ].join("\n");

const indent = (text: string, spaces: string): string[] => text.split("\n").map((line) => `${spaces}${line}`);

const definition = (name: string, fields: string): string => {
  const defaults = ["description: A value", "intent: Names a value", "type-parameters: none", "rules: none"].filter((line) => !fields.includes(`${line.split(":")[0] ?? ""}:`));
  return [`${name}:`, ...indent([...defaults, ...fields.split("\n")].join("\n"), "  ")].join("\n");
};

const rule = (name: string, check: string): string =>
  [`${name}:`, "  description: A rule", "  intent: Keeps totals", "  applies-to:", "    - decimal", `  check: ${check}`, "  failure-message: Must total", "  fix: Add again", "  severity: error"].join("\n");

const problems = (sections: Sections): string[] => checkContractFile("billing.contract.yaml", contract(sections)).map((problem) => `${problem.path} ${problem.rule}`);
const found = (sections: Sections): string[] => checkContractFile("billing.contract.yaml", contract(sections)).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

const RULE = "urn:urn-forge:contract-checking:rule";
const OWN = "urn:acme:billing";
const own = (sort: string, name: string): string => `${OWN}:${sort}:${name}`;
const LIST = definition("list-of", "type: array\ntype-parameters:\n  t: any\nitems: t");

test("a name that is not a kind or a part is refused at its path, with the message of known-part", () => {
  assert.deepEqual(found({ definitions: definition("line", "type: object\nproperties:\n  amount: amount") }), [
    `/definitions/line/properties/amount ${RULE}:known-part: Must name a kind, a type parameter of this part, or a part of this contract that exists`,
  ]);
});

test("a URN of the wrong sort is refused at its path, with a message that names the sort of its place", () => {
  const uses = "urn:acme:checks: 1.0.0";
  assert.deepEqual(found({ uses, definitions: definition("line", "type: object\nproperties:\n  check: urn:acme:checks:operation:total") }), [`/definitions/line/properties/check ${RULE}:right-sort: Must name a definition`]);
  assert.deepEqual(found({ uses, definitions: definition("total", "type: decimal\nrules:\n  - urn:acme:checks:definition:total: none") }), [
    `/definitions/total/rules/0/urn:acme:checks:definition:total ${RULE}:right-sort: Must name a rule`,
  ]);
  assert.deepEqual(found({ uses, rules: rule("total-matches", "urn:acme:checks:rule:total") }), [`/rules/total-matches/check ${RULE}:right-sort: Must name an operation`]);
});

test("a URN of a contract that uses does not list is refused at its path, with the message of listed-contract", () => {
  assert.deepEqual(found({ rules: rule("total-matches", "urn:acme:checks:operation:total") }), [`/rules/total-matches/check ${RULE}:listed-contract: Must list urn:acme:checks in uses with its version`]);
});

test("type arguments that miss a type parameter are refused at their path, with the message of type-arguments-match", () => {
  assert.deepEqual(found({ definitions: [LIST, definition("use", `type: object\nproperties:\n  x: ${own("definition", "list-of")}`)].join("\n") }), [
    `/definitions/use/properties/x ${RULE}:type-arguments-match: Must give each type parameter of the definition once, and no other`,
  ]);
});

test("references are resolved only when the shape of the contract is right", () => {
  assert.deepEqual(problems({ definitions: definition("line", "type: object\nproperties:\n  amount: amout\nscale: 2") }), [`/definitions/line/scale ${CORE_RULE}:unknown-key`]);
});
