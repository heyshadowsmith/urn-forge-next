import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContractFile } from "./header.ts";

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

test("a contract with a valid header has no findings", () => {
  assert.deepEqual(checkContractFile("billing.contract.yaml", header({})), []);
});

test("a file whose name does not end in .contract.yaml is refused", () => {
  for (const name of ["billing.yaml", "billing.domain-contract.yaml", "billing.contract.json", ".contract.yaml", "x/.contract.yaml"]) {
    assert.deepEqual(rules(name, header({})), [" urn:urn-forge:contract-language:rule:contract-file-name"]);
  }
});

test("a file that is not a mapping is refused", () => {
  assert.deepEqual(rules("billing.contract.yaml", "- one\n"), [" urn:urn-forge:contract-language:definition:domain-contract"]);
});

test("each missing section is a finding of required", () => {
  const text = header({}).replace("uses: none\n", "").replace("rules: none\n", "");
  assert.deepEqual(rules("billing.contract.yaml", text), ["/uses urn:urn-forge:standard:rule:required", "/rules urn:urn-forge:standard:rule:required"]);
});

test("an unknown section or header field is refused", () => {
  assert.deepEqual(rules("billing.contract.yaml", `${header({ owner: "finance" })}extra: none\n`), [
    "/extra urn:urn-forge:contract-language:definition:domain-contract",
    "/contract/owner urn:urn-forge:contract-language:definition:contract-header",
  ]);
});

test("the domain must match the file name", () => {
  assert.deepEqual(rules("invoice.contract.yaml", header({})), ["/contract/domain urn:urn-forge:contract-language:rule:domain-matches-file"]);
});

test("a namespace has 2 to 32 characters in lowercase words joined by hyphens", () => {
  assert.deepEqual(rules("billing.contract.yaml", header({ namespace: "a" })), ["/contract/namespace urn:urn-forge:standard:rule:min-length"]);
  assert.deepEqual(rules("billing.contract.yaml", header({ namespace: "a".repeat(33) })), ["/contract/namespace urn:urn-forge:standard:rule:max-length"]);
  for (const namespace of ["Acme", "acme--co", "acme-", "1acme", "acme-2x"]) {
    assert.deepEqual(rules("billing.contract.yaml", header({ namespace })), ["/contract/namespace urn:urn-forge:standard:rule:pattern"], namespace);
  }
  assert.deepEqual(rules("billing.contract.yaml", header({ namespace: "acme-co2" })), []);
});

test("a domain is a name of at most 63 characters", () => {
  const long = `${"a".repeat(64)}`;
  assert.deepEqual(rules(`${long}.contract.yaml`, header({ domain: long })), ["/contract/domain urn:urn-forge:standard:rule:max-length"]);
  assert.deepEqual(rules("Billing.contract.yaml", header({ domain: "Billing" })), ["/contract/domain urn:urn-forge:standard:rule:pattern"]);
});

test("a version is major.minor.patch with no suffix and no leading zero", () => {
  for (const version of ["'1.2'", "1.2.3-beta", "01.2.3", "v1.2.3", "'1.2.3.4'"]) {
    assert.deepEqual(rules("billing.contract.yaml", header({ version })), ["/contract/version urn:urn-forge:standard:rule:pattern"], version);
  }
  assert.deepEqual(rules("billing.contract.yaml", header({ version: "0.10.0" })), []);
});

test("a description and an intent are one line with a character that is not a space", () => {
  assert.deepEqual(rules("billing.contract.yaml", header({ description: "'  '" })), ["/contract/description urn:urn-forge:standard:rule:pattern"]);
  assert.deepEqual(rules("billing.contract.yaml", header({ intent: '"two\\nlines"' })), ["/contract/intent urn:urn-forge:standard:rule:pattern"]);
});

test("callers is ignore-unknown or refuse-unknown", () => {
  const text = header({}).replace("refuse-unknown", "warn");
  assert.deepEqual(rules("billing.contract.yaml", text), ["/contract/compatibility/callers urn:urn-forge:standard:rule:enum"]);
  assert.deepEqual(rules("billing.contract.yaml", header({}).replace("refuse-unknown", "ignore-unknown")), []);
});

test("a field of the wrong kind is refused by its definition", () => {
  assert.deepEqual(rules("billing.contract.yaml", header({ version: "1" })), ["/contract/version urn:urn-forge:contract-language:definition:version"]);
  assert.deepEqual(rules("billing.contract.yaml", "contract: 7\nuses: none\ndefinitions: none\nrules: none\noperations: none\n"), ["/contract urn:urn-forge:contract-language:definition:contract-header"]);
});

test("a number that is not a plain decimal stops the check at its path", () => {
  assert.deepEqual(rules("billing.contract.yaml", header({ version: "1e3" })), ["/contract/version urn:urn-forge:contract-language:rule:plain-decimal"]);
});

test("a section in flow style is refused, and its empty form is none", () => {
  assert.deepEqual(rules("billing.contract.yaml", header({}).replace("uses: none", "uses: []").replace("rules: none", "rules: {}")), [
    "/uses urn:urn-forge:contract-language:rule:block-style",
    "/rules urn:urn-forge:contract-language:rule:block-style",
  ]);
  assert.deepEqual(rules("billing.contract.yaml", header({}).replace("uses: none", "uses: nothing")), ["/uses urn:urn-forge:contract-language:definition:uses"]);
});
