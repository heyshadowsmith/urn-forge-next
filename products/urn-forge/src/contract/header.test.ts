import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./header.ts";

const ISSUE = "urn:urn-forge:core:issue";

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
    "  compatibility:",
    "    callers: refuse-unknown",
    "uses: none",
    "definitions: none",
    "rules: none",
    "operations: none",
    "",
  ].join("\n");

const rules = (name: string, text: string): string[] => checkContractFile(name, text).map((finding) => `${finding.path} ${finding.rule}`);

const found = (text: string): string[] => checkContractFile("billing.contract.yaml", text).map((finding) => `${finding.path} ${finding.rule}: ${finding.message}`);

test("a contract with a valid header has no findings", () => {
  assert.deepEqual(checkContractFile("billing.contract.yaml", header({})), []);
  assert.deepEqual(checkContractFile("billing.contract.yaml", header({ namespace: "acme-co2", version: "0.10.0" }).replace("refuse-unknown", "ignore-unknown")), []);
});

test("a file whose name does not end in .contract.yaml is refused", () => {
  for (const name of ["billing.yaml", "billing.domain-contract.yaml", "billing.contract.json", ".contract.yaml", "x/.contract.yaml"]) {
    assert.deepEqual(rules(name, header({})), [" urn:urn-forge:contract-checking:rule:contract-file-name"]);
  }
});

test("a file that is not a mapping is refused at its root, with the message of its type", () => {
  assert.deepEqual(found("- one\n"), [` ${ISSUE}:type: Must be an object`]);
});

test("each missing section is a finding of required at its path, with its message", () => {
  const text = header({}).replace("uses: none\n", "").replace("rules: none\n", "");
  assert.deepEqual(found(text), ["/uses urn:urn-forge:core:rule:required: Must have uses", "/rules urn:urn-forge:core:rule:required: Must have rules"]);
});

test("an unknown section or header field is refused at its path, with its message", () => {
  assert.deepEqual(found(`${header({ owner: "finance" })}extra: none\n`), [`/contract/owner ${ISSUE}:unknown-key: Must not be here`, `/extra ${ISSUE}:unknown-key: Must not be here`]);
});

test("the domain must match the file name", () => {
  assert.deepEqual(rules("invoice.contract.yaml", header({})), ["/contract/domain urn:urn-forge:contract-checking:rule:domain-matches-file"]);
});

test("a namespace that breaks a rule of its length or of its pattern is refused at its path, with the message of the rule", () => {
  assert.deepEqual(found(header({ namespace: "a" })), ["/contract/namespace urn:urn-forge:core:rule:min-length: Must have at least 2 characters"]);
  assert.deepEqual(found(header({ namespace: "a".repeat(33) })), ["/contract/namespace urn:urn-forge:core:rule:max-length: Must have at most 32 characters"]);
  assert.deepEqual(found(header({ namespace: "Acme" })), ["/contract/namespace urn:urn-forge:core:rule:pattern: Must match [a-z][a-z0-9]*(-[a-z][a-z0-9]*)*"]);
});

test("callers that is not one of its choices is refused at its path, with the message of enum", () => {
  assert.deepEqual(found(header({}).replace("refuse-unknown", "warn")), ["/contract/compatibility/callers urn:urn-forge:core:rule:enum: Must be one of ignore-unknown, refuse-unknown"]);
});

test("a number that is not a plain decimal stops the check at its path", () => {
  assert.deepEqual(rules("billing.contract.yaml", header({ version: "1e3" })), ["/contract/version urn:urn-forge:contract-checking:rule:plain-decimal"]);
});

test("a section in flow style is refused", () => {
  assert.deepEqual(rules("billing.contract.yaml", header({}).replace("uses: none", "uses: []").replace("rules: none", "rules: {}")), [
    "/uses urn:urn-forge:contract-checking:rule:block-style",
    "/rules urn:urn-forge:contract-checking:rule:block-style",
  ]);
});
