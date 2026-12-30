import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./check-set.ts";
import { problemLines } from "./problem-lines.ts";

const CORE_RULE = "urn:urn-smith:core:rule";

const header = (fields: Record<string, string>): string =>
  [
    "contract:",
    ...Object.entries({
      namespace: "acme",
      domain: "billing",
      version: "1.2.3",
      description: "The invoices of a customer",
      intent: "Bills each customer once for each order",
      ...fields,
    }).map(([key, value]) => `  ${key}: ${value}`),
    "uses: none",
    "definitions: none",
    "rules: none",
    "operations: none",
    "",
  ].join("\n");

const found = (text: string, name = "billing.contract.yaml"): string[] => checkContractFile(name, text).map((problem) => `${problem.path} ${problem.rule}: ${problem.message}`);

test("a contract with a valid header has no problems", () => {
  assert.deepEqual(checkContractFile("billing.contract.yaml", header({})), []);
  assert.deepEqual(checkContractFile("billing.contract.yaml", header({ namespace: "acme-co2", version: "0.10.0" })), []);
});

test("a header with a compatibility setting is refused at its path, because every object refuses unknown keys", () => {
  assert.deepEqual(found(header({}).replace("uses: none", "  compatibility:\n    callers: refuse-unknown\nuses: none")), [`/contract/compatibility ${CORE_RULE}:known-key: Must not be here, because the header of a contract has no key compatibility`]);
});

test("a file whose name does not end in .contract.yaml is refused at its root, with the message of contract-file-name", () => {
  assert.deepEqual(found(header({}), "billing.yaml"), [" urn:urn-smith:contract-checking:rule:contract-file-name: Must be named <domain>.contract.yaml"]);
});

test("a file that is not a mapping is refused at its root, with the message of its type", () => {
  assert.deepEqual(found("- one\n"), [` ${CORE_RULE}:value-fits-type: Must be a map of the sections contract, uses, definitions, rules and operations, and lifecycles when the contract has one`]);
});

test("each missing section is a problem of required at its path, with its message", () => {
  const text = header({}).replace("uses: none\n", "").replace("rules: none\n", "");
  assert.deepEqual(found(text), ["/uses urn:urn-smith:core:rule:required-properties: Must have uses, because a contract file needs it", "/rules urn:urn-smith:core:rule:required-properties: Must have rules, because a contract file needs it"]);
});

test("an unknown section or header field is refused at its path, with its message", () => {
  assert.deepEqual(found(`${header({ owner: "finance" })}extra: none\n`), [`/contract/owner ${CORE_RULE}:known-key: Must not be here, because the header of a contract has no key owner`, `/extra ${CORE_RULE}:known-key: Must not be here, because a contract file has no key extra`]);
});

test("a domain that does not match the file name is refused at its path, with the message of domain-matches-file", () => {
  assert.deepEqual(found(header({}), "invoice.contract.yaml"), ["/contract/domain urn:urn-smith:contract-checking:rule:domain-matches-file: Must be invoice, the name of the file"]);
});

test("a namespace that breaks a rule of its length or of its pattern is refused at its path, with the message of the rule", () => {
  assert.deepEqual(found(header({ namespace: "a" })), ["/contract/namespace urn:urn-smith:core:rule:at-least-characters: Must have 2 or more characters"]);
  assert.deepEqual(found(header({ namespace: "a".repeat(33) })), ["/contract/namespace urn:urn-smith:core:rule:at-most-characters: Must have 32 or fewer characters"]);
  assert.deepEqual(found(header({ namespace: "Acme" })), ["/contract/namespace urn:urn-smith:core:rule:matches-pattern: Must be lowercase words joined by hyphens, such as acme"]);
});

test("a number that is not a plain decimal stops the check at its path, with the message of plain-decimal", () => {
  assert.deepEqual(found(header({ namespace: "1e3" })), [
    "/contract/namespace urn:urn-smith:contract-checking:rule:plain-decimal: Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits",
  ]);
});

test("a version is read as its text, so a version of two numbers gets the message of a version", () => {
  const wrong = "/contract/version urn:urn-smith:core:rule:matches-pattern: Must be a version of three numbers joined by points, such as 1.0.0";
  for (const version of ["1.0", "1e3", "1.10"]) assert.deepEqual(found(header({ version })), [wrong], version);
});

test("a section in flow style is refused at its path, with the message of block-style", () => {
  assert.deepEqual(found(header({}).replace("uses: none", "uses: []")), ["/uses urn:urn-smith:contract-checking:rule:block-style: Must be none when it is empty"]);
  assert.deepEqual(found(header({}).replace("uses: none", "uses: {urn:urn-smith:core: 0.1.0}")), ["/uses urn:urn-smith:contract-checking:rule:block-style: Must be written in block style, one entry on each line"]);
});

test("problemLines says that the place breaks the rule, then gives the message and the fix on their own lines", () => {
  assert.deepEqual(problemLines("billing.contract.yaml#/contract/domain", { severity: "warning", rule: `${CORE_RULE}:required-properties`, message: "Must be present", fix: "Add the field" }), [
    `billing.contract.yaml#/contract/domain warning: breaks ${CORE_RULE}:required-properties`,
    "  Must be present",
    "  fix: Add the field",
  ]);
});
