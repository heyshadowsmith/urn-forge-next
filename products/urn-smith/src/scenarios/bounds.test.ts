import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";
import { stringify } from "yaml";
import { GENERATED, generateAll, run } from "../shell/tally.ts";

const URN = "urn:acme:cards";
const CORE = "urn:urn-smith:core";
const TOLD = { description: "A part of the cards", intent: "Gives the test a part" };
const type = (name: string): string => `${URN}:definition:${name}`;
const rule = (name: string, argument: string, value: number): object => ({ [`${CORE}:rule:${name}`]: { [argument]: value } });
const most = (value: number): object => rule("at-most-bound", "bound", value);
const least = (value: number): object => rule("at-least-bound", "bound", value);
const definition = (kind: string, rules: object[] | "none", rest: object = {}): object => ({ ...TOLD, type: kind, "type-parameters": "none", ...rest, rules });
const object = (properties: Record<string, unknown>): object => definition("object", [{ [`${CORE}:rule:required-properties`]: { properties: Object.keys(properties) } }], { properties });

const contract = (definitions: Record<string, object>): object => ({
  contract: { namespace: "acme", domain: "cards", version: "1.0.0", ...TOLD },
  uses: { [CORE]: "0.1.0" },
  definitions: { ...definitions, input: object({ amount: type("amount"), all: { [`${CORE}:definition:list-of`]: { t: type("amount") } } }) },
  rules: "none",
  operations: { "top-up": { ...TOLD, "type-parameters": "none", input: type("input"), outputs: [{ result: { value: "string", rules: "none", when: "always" } }], rules: "none" } },
});

const scenario = (amount: string, all: string, expected: string): string => `
  Scenario: A top-up of ${amount} and ${all}
    When I run "${URN}:operation:top-up" with:
      """
      amount: ${amount}
      all: [${all}]
      """
    Then the output is "result":
      """
      ${expected}
      """
`;

const told = (definitions: Record<string, object>, scenarios: string, look: (folder: string) => string[]): string[] => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "cards-"));
  after(() => rmSync(folder, { recursive: true, force: true }));
  writeFileSync(join(folder, "cards.contract.yaml"), stringify(contract(definitions)));
  mkdirSync(join(folder, "cards.features"));
  writeFileSync(join(folder, "cards.features", "top-up.feature"), `Feature: top-up\n${scenarios}`);
  return look(folder);
};

const limits = (folder: string): string[] => run("check", "coverage", folder).stdout.split("\n").flatMap((line) => /whose input has the (.*) that the contract allows/u.exec(line)?.[1] ?? []);

test("check coverage names each limit of a number that no scenario reaches, once, also for a number in a list of the core", () => {
  const amount = definition("decimal", [least(10), most(2500)]);
  assert.deepEqual(told({ amount }, scenario("20", "30", "ok"), limits), ["amount 10, the least", "amount 2500, the most"]);
  assert.deepEqual(told({ amount }, scenario("20", "30, 2500", "ok") + scenario("10", "30", "ok"), limits), []);
});

test("a definition that narrows another one needs its own tighter limit, and the limit that it inherits", () => {
  const money = definition("decimal", [least(0), most(9000)]);
  assert.deepEqual(told({ money, amount: definition(type("money"), [most(2500)]) }, scenario("20", "30", "ok"), limits), ["money 0, the least", "amount 2500, the most"]);
});

test("a limit that another rule of the number refuses needs no scenario", () => {
  const digits = rule("at-most-fraction-digits", "digits", 0);
  const fives = rule("multiple-of-factor", "factor", 5);
  assert.deepEqual(told({ amount: definition("decimal", [digits, least(0.5), most(12)]) }, scenario("1", "2", "ok"), limits), ["amount 12, the most"]);
  assert.deepEqual(told({ amount: definition("decimal", [fives, least(3), most(15)]) }, scenario("5", "10", "ok"), limits), ["amount 15, the most"]);
});

test("code that keeps an old limit fails the scenario that a new limit asks for", () => {
  const amount = definition("decimal", [most(2500)]);
  const failing = told({ amount }, scenario("20", "30", "ok") + scenario("2500", "30", "ok"), (folder) => {
    writeFileSync(join(folder, "cards.implementation.ts"), 'import type { CardsImplementation } from "./cards.generated.ts";\nimport { Decimal } from "./runtime.ts";\nconst MOST = Decimal.of("1000");\nexport const implementation: CardsImplementation = { topUp: ({ amount }) => (amount.compare(MOST) > 0 ? "refused" : "ok") };\n');
    assert.equal(generateAll(folder, folder).status, 0);
    assert.deepEqual(limits(folder), []);
    return run("test", "scenarios", folder).stdout.split("\n");
  });
  assert.equal(failing.filter((line) => line.endsWith(":passing-scenario")).length, 1);
});
