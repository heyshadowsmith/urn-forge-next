import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkContractFiles } from "./check-set.ts";

const CORE_RULE = "urn:urn-smith:core:rule";

const FIXTURES = new URL("../../fixtures/test-contract-set/", import.meta.url);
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
    ...block("uses", [...(sections.definitions?.includes("urn:urn-smith:core:") === true ? ["urn:urn-smith:core: 0.1.0"] : []), ...(sections.uses?.split("\n") ?? [])].join("\n") || "none"),
    ...block("definitions", sections.definitions ?? "none"),
    ...block("rules", sections.rules ?? "none"),
    ...block("operations", sections.operations ?? "none"),
    "",
  ].join("\n");

const indent = (text: string, spaces: string): string[] => text.split("\n").map((line) => `${spaces}${line}`);

const ALL_OPTIONAL = "rules:\n  - urn:urn-smith:core:rule:required-properties:\n      properties: none";

const definition = (name: string, fields: string): string => {
  const defaults = ["description: A value", "intent: Names a value", "type-parameters: none", fields.startsWith("type: object") ? ALL_OPTIONAL : "rules: none"].filter((line) => !fields.includes(`${line.split(":")[0] ?? ""}:`));
  return [`${name}:`, ...indent([...defaults, ...fields.split("\n")].join("\n"), "  ")].join("\n");
};

const rule = (name: string, check: string): string =>
  [`${name}:`, "  description: A rule", "  intent: Keeps totals", "  applies-to:", "    - decimal", `  check: ${check}`, "  failure-message: Must total", "  fix: Add again", "  severity: error"].join("\n");

const problems = (sections: Sections): string[] => checkContractFile("billing.contract.yaml", contract(sections)).map((problem) => `${problem.path} ${problem.rule}`);
const found = (sections: Sections): string[] => checkContractFile("billing.contract.yaml", contract(sections)).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

const RULE = "urn:urn-smith:contract-checking:rule";
const OWN = "urn:acme:billing";
const own = (sort: string, name: string): string => `${OWN}:${sort}:${name}`;
const LIST = definition("list-of", "type: array\ntype-parameters:\n  t: any\nitems: t");

test("a name that is not a kind or a part is refused at its path, with the message of known-part", () => {
  assert.deepEqual(found({ definitions: definition("line", "type: object\nproperties:\n  amount: amount") }), [
    `/definitions/line/properties/amount ${RULE}:known-part: Must be a type that exists`,
  ]);
});

test("a URN in the wrong section is refused at its path, with a message that names the section of its place", () => {
  const uses = "urn:acme:checks: 1.0.0";
  assert.deepEqual(found({ uses, definitions: definition("line", "type: object\nproperties:\n  check: urn:acme:checks:operation:total") }), [`/definitions/line/properties/check ${RULE}:right-section: Must be a type that exists`]);
  assert.deepEqual(found({ uses, definitions: definition("total", "type: decimal\nrules:\n  - urn:acme:checks:definition:total: none") }), [
    `/definitions/total/rules/0/urn:acme:checks:definition:total ${RULE}:right-section: Must be the URN of a rule that exists`,
  ]);
  assert.deepEqual(found({ uses, rules: rule("total-matches", "urn:acme:checks:rule:total") }), [`/rules/total-matches/check ${RULE}:right-section: Must be the URN of an operation that exists`]);
});

test("a URN of a contract that uses does not list is refused at its path, with the message of listed-contract", () => {
  assert.deepEqual(found({ rules: rule("total-matches", "urn:acme:checks:operation:total") }), [`/rules/total-matches/check ${RULE}:listed-contract: Must list urn:acme:checks in uses with its version`]);
});

test("type arguments that miss a type parameter are refused at their path, with the message of type-arguments-match", () => {
  assert.deepEqual(found({ definitions: [LIST, definition("use", `type: object\nproperties:\n  x: ${own("definition", "list-of")}`)].join("\n") }), [
    `/definitions/use/properties/x ${RULE}:type-arguments-match: Must give a type for t, because urn:acme:billing:definition:list-of takes t`,
  ]);
});

test("references are resolved only when the shape of the contract is right", () => {
  assert.deepEqual(problems({ definitions: definition("line", "type: object\nproperties:\n  amount: amout\nscale: 2") }), [`/definitions/line/scale ${CORE_RULE}:known-key`]);
});
