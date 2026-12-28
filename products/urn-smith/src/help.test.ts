import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { USAGES } from "./command.ts";
import { GUIDE, PAGES, rulesFor } from "./help.ts";
import { contractStubText } from "./contract/contract-stub.ts";
import { cli } from "./shell/tally.ts";

test("the help names each rule of the core with its arguments, as the stub does", () => {
  const stub = contractStubText("acme", "billing");
  for (const kind of ["decimal", "string", "array", "map", "object"]) {
    const line = stub.split("\n").find((each) => each.startsWith(`#   ${kind}:`))!;
    assert.deepEqual(rulesFor(kind).toSorted(), line.slice(line.indexOf(":") + 1).trim().split(", ").toSorted(), kind);
  }
});

test("each command has one page, and only the notes of a language name it", () => {
  assert.deepEqual(PAGES.map(({ words }) => words), [...USAGES.keys()]);
  assert.doesNotMatch(GUIDE, /TypeScript|JavaScript/u);
  for (const { does } of PAGES) assert.ok(GUIDE.includes(does), does);
});

const CONTRACT = `contract:
  namespace: acme
  domain: billing
  version: 1.0.0
  description: Text
  intent: Text
uses:
  urn:urn-smith:core: 0.1.0
definitions:
  money:
    description: Text
    intent: Text
    type: decimal
    type-parameters: none
    rules:
      - urn:urn-smith:core:rule:at-least-bound:
          bound: 0
      - urn:urn-smith:core:rule:at-most-fraction-digits:
          digits: 2
  count:
    description: Text
    intent: Text
    type: decimal
    type-parameters: none
    rules:
      - urn:urn-smith:core:rule:at-least-bound:
          bound: 1
      - urn:urn-smith:core:rule:at-most-fraction-digits:
          digits: 0
  order-status:
    description: Text
    intent: Text
    type: string
    type-parameters: none
    rules:
      - urn:urn-smith:core:rule:one-of-choices:
          choices:
            - open
            - paid
  line:
    description: Text
    intent: Text
    type: object
    type-parameters: none
    properties:
      count: urn:acme:billing:definition:count
      unit-price: urn:acme:billing:definition:money
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - count
            - unit-price
  line-list:
    description: Text
    intent: Text
    type: array
    type-parameters: none
    items: urn:acme:billing:definition:line
    rules: none
  basket:
    description: Text
    intent: Text
    type: object
    type-parameters: none
    properties:
      lines: urn:acme:billing:definition:line-list
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - lines
  order:
    description: Text
    intent: Text
    type: object
    type-parameters: none
    properties:
      status: urn:acme:billing:definition:order-status
      total: urn:acme:billing:definition:money
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - status
            - total
rules: none
operations:
  price-line:
    description: Text
    intent: Text
    type-parameters: none
    input: urn:acme:billing:definition:line
    outputs:
      - result:
          value: urn:acme:billing:definition:money
          rules: none
          when: always
    rules: none
  place-order:
    description: Text
    intent: Text
    type-parameters: none
    input: urn:acme:billing:definition:basket
    outputs:
      - refused:
          value: none
          rules: none
          when: urn:acme:billing:operation:is-too-long
      - placed:
          value: urn:acme:billing:definition:order
          rules: none
          when: otherwise
    rules: none
  is-too-long:
    description: Text
    intent: Text
    type-parameters: none
    input: urn:acme:billing:definition:basket
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
`;
const without = (text: string): string => text.split("\n").map((line) => line.slice(2)).join("\n");

test("the code and the scenario of the help pass on the contract that they are about", () => {
  const folder = mkdtempSync(join(tmpdir(), "urn-smith-help-"));
  const run = (...words: string[]): [number | null, string] => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [cli, ...words], { cwd: folder, encoding: "utf8" });
    return [status, `${stdout}${stderr}`];
  };
  try {
    mkdirSync(join(folder, "shop/billing.features"), { recursive: true });
    writeFileSync(join(folder, "package.json"), '{ "type": "module" }');
    writeFileSync(join(folder, "shop/billing.contract.yaml"), CONTRACT);
    writeFileSync(join(folder, "shop/billing.implementation.ts"), without(/^ {2}import \{ priceLine[\s\S]*?^ {2}\};$/mu.exec(GUIDE)![0]));
    writeFileSync(join(folder, "shop/billing.features/place-order.feature"), without(/^ {2}Feature: [\s\S]*?(?=\n\n- )/mu.exec(GUIDE)![0]));
    assert.equal(run("generate", "code", "--out", "shop", "shop")[0], 0);
    for (const name of ["check types", "check purity", "check scenarios"]) assert.deepEqual(run(...name.split(" "), "shop"), [0, ""], name);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
