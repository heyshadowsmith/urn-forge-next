import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./header.ts";

const CORE_RULE = "urn:urn-forge:core:rule";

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

const found = (text: string, name = "billing.contract.yaml"): string[] => checkContractFile(name, text).map((finding) => `${finding.path} ${finding.rule}: ${finding.message}`);

test("a contract with a valid header has no findings", () => {
  assert.deepEqual(checkContractFile("billing.contract.yaml", header({})), []);
  assert.deepEqual(checkContractFile("billing.contract.yaml", header({ namespace: "acme-co2", version: "0.10.0" }).replace("refuse-unknown", "ignore-unknown")), []);
});

test("a file whose name does not end in .contract.yaml is refused at its root, with the message of contract-file-name", () => {
  assert.deepEqual(found(header({}), "billing.yaml"), [" urn:urn-forge:contract-checking:rule:contract-file-name: Must be named <domain>.contract.yaml"]);
});

test("a file that is not a mapping is refused at its root, with the message of its type", () => {
  assert.deepEqual(found("- one\n"), [` ${CORE_RULE}:type: Must be an object`]);
});

test("each missing section is a finding of required at its path, with its message", () => {
  const text = header({}).replace("uses: none\n", "").replace("rules: none\n", "");
  assert.deepEqual(found(text), ["/uses urn:urn-forge:core:rule:required: Must have uses", "/rules urn:urn-forge:core:rule:required: Must have rules"]);
});

test("an unknown section or header field is refused at its path, with its message", () => {
  assert.deepEqual(found(`${header({ owner: "finance" })}extra: none\n`), [`/contract/owner ${CORE_RULE}:unknown-key: Must not be here`, `/extra ${CORE_RULE}:unknown-key: Must not be here`]);
});

test("a domain that does not match the file name is refused at its path, with the message of domain-matches-file", () => {
  assert.deepEqual(found(header({}), "invoice.contract.yaml"), ["/contract/domain urn:urn-forge:contract-checking:rule:domain-matches-file: Must be invoice, the name of the file"]);
});

test("a namespace that breaks a rule of its length or of its pattern is refused at its path, with the message of the rule", () => {
  assert.deepEqual(found(header({ namespace: "a" })), ["/contract/namespace urn:urn-forge:core:rule:min-length: Must have at least 2 characters"]);
  assert.deepEqual(found(header({ namespace: "a".repeat(33) })), ["/contract/namespace urn:urn-forge:core:rule:max-length: Must have at most 32 characters"]);
  assert.deepEqual(found(header({ namespace: "Acme" })), ["/contract/namespace urn:urn-forge:core:rule:pattern: Must match [a-z][a-z0-9]*(-[a-z][a-z0-9]*)*"]);
});

test("callers that is not one of its choices is refused at its path, with the message of enum", () => {
  assert.deepEqual(found(header({}).replace("refuse-unknown", "warn")), ["/contract/compatibility/callers urn:urn-forge:core:rule:enum: Must be one of ignore-unknown, refuse-unknown"]);
});

test("a number that is not a plain decimal stops the check at its path, with the message of plain-decimal", () => {
  assert.deepEqual(found(header({ version: "1e3" })), [
    "/contract/version urn:urn-forge:contract-checking:rule:plain-decimal: Must be digits with an optional minus and fraction, in the shortest form, with at most 100000 digits",
  ]);
});

test("a section in flow style is refused at its path, with the message of block-style", () => {
  assert.deepEqual(found(header({}).replace("uses: none", "uses: []")), ["/uses urn:urn-forge:contract-checking:rule:block-style: Must be written in block style, one entry on each line, and none when empty"]);
});
