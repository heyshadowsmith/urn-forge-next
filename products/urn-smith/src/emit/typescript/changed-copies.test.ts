import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import type * as Runtime from "../../contracts/runtime.ts";
import { refusedByOwnRules } from "../../scenarios/finished-app.ts";
import { propertyLines, runOf } from "../../scenarios/judge.ts";
import { buildContractSet } from "../../shell/build.ts";
import { contractsIn } from "../../shell/contract-files.ts";
import { domainsIn } from "../../shell/feature-files.ts";
import { typeErrors } from "../../shell/gate.ts";
import { engineFor } from "../../shell/sandbox.ts";

const GENERATED = fileURLToPath(new URL("../../../generated/", import.meta.url));

const object = (name: string, properties: Record<string, string>, more = ""): string => `  ${name}:
    description: A part of the test
    intent: Gives the test an object
    type: object
    type-parameters: none
    properties:
${Object.entries(properties).map(([property, type]) => `      ${property}: ${type}`).join("\n")}
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
${Object.keys(properties).map((property) => `            - ${property}`).join("\n")}
${more}`;

const own = (name: string): string => `urn:acme:purse:definition:${name}`;

const PURSE = `contract:
  namespace: acme
  domain: purse
  version: 1.0.0
  description: A purse with cards
  intent: Gives the test rules at each depth of an input
uses:
  urn:urn-smith:core: 0.1.0
definitions:
${object("card", { status: "string", balance: "decimal" }, "      - urn:acme:purse:rule:status-fits-balance: none\n")}  cards:
    description: A part of the test
    intent: Gives the test a list
    type: array
    type-parameters: none
    items: ${own("card")}
    rules: none
  code:
    description: A part of the test
    intent: Gives the test a key with a rule
    type: string
    type-parameters: none
    rules:
      - urn:urn-smith:core:rule:matches-pattern:
          pattern: '[a-z]+'
  shelf:
    description: A part of the test
    intent: Gives the test a map with a rule
    type: map
    type-parameters: none
    keys: ${own("code")}
    values: ${own("card")}
    rules:
      - urn:urn-smith:core:rule:at-most-entries:
          count: 2
${object("loan", { card: own("card") })}${object("remark", { text: "string" })}  entry:
    description: A part of the test
    intent: Gives the test a union
    type: union
    type-parameters: none
    variants:
      loan: ${own("loan")}
      remark: ${own("remark")}
    rules: none
${object("pocket", { card: own("card"), pockets: own("pockets") })}  pockets:
    description: A part of the test
    intent: Gives the test a definition that reaches itself
    type: array
    type-parameters: none
    items: ${own("pocket")}
    rules: none
  boxed:
    description: A part of the test
    intent: Gives the test a generic definition
    type: object
    type-parameters:
      t: any
    properties:
      held: t
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - held
  purse:
    description: A purse
    intent: Gives the test an input with a card at each kind of place
    type: object
    type-parameters: none
    properties:
      card: ${own("card")}
      spare: ${own("card")}
      cards: ${own("cards")}
      shelf: ${own("shelf")}
      entry: ${own("entry")}
      pocket: ${own("pocket")}
      boxed:
        ${own("boxed")}:
          t: ${own("card")}
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - card
            - cards
            - shelf
            - entry
            - pocket
            - boxed
  card-to-check:
    description: A part of the test
    intent: Types the input of the check
    type: object
    type-parameters: none
    properties:
      value: ${own("card")}
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - value
rules:
  status-fits-balance:
    description: An active card has a balance
    intent: Gives the test a rule of two properties
    applies-to:
      - object
    check: urn:acme:purse:operation:status-fits-balance-check
    failure-message: Must have a balance when it is active
    severity: error
operations:
  status-fits-balance-check:
    description: If the status of a card fits its balance
    intent: Checks status-fits-balance
    type-parameters: none
    input: ${own("card-to-check")}
    outputs:
      - fits:
          value: boolean
          rules: none
          when: always
    rules: none
  count-cards:
    description: The number of cards in the list
    intent: Gives the test an operation on a purse
    type-parameters: none
    input: ${own("purse")}
    outputs:
      - count:
          value: decimal
          rules: none
          when: always
    rules: none
`;

const IMPLEMENTATION = `import type { PurseImplementation } from "./purse.generated.ts";
import { Decimal } from "./runtime.ts";

export const implementation: PurseImplementation = {
  statusFitsBalanceCheck: ({ value }) => value.status !== "active" || value.balance.compare(Decimal.of("0")) > 0,
  countCards: ({ cards }) => Decimal.of(String(cards.length)),
};
`;

const COPIES = `import type { Card, Cards, Purse } from "./purse.generated.ts";
import { Decimal } from "./runtime.ts";

export const emptied = (purse: Purse): Purse => ({ ...purse, card: { ...purse.card, balance: Decimal.of("0") } });
export const shelved = (purse: Purse, card: Card): Purse => ({ ...purse, shelf: { ...purse.shelf, "BAD KEY": card } });
// @ts-expect-error a copy of a list has no checked type
export const longer = (cards: Cards, card: Card): Cards => [...cards, card];
`;

const FEATURE = `Feature: count-cards

  Scenario: two cards
    When I run "urn:acme:purse:operation:count-cards" with:
      """
      card:
        status: active
        balance: 1
      cards:
        - status: active
          balance: 1
        - status: closed
          balance: 0
      shelf:
        a:
          status: active
          balance: 1
      entry:
        kind: loan
        card:
          status: active
          balance: 1
      pocket:
        card:
          status: active
          balance: 1
        pockets: []
      boxed:
        held:
          status: active
          balance: 1
      """
    Then the output is "count":
      """
      2
      """
`;

interface Card {
  status: string;
  balance: Runtime.Decimal;
}

interface Purse {
  card: Card;
  spare?: Card | undefined;
  cards: Card[];
  shelf: Record<string, Card>;
  entry: object;
  pocket: { card: Card; pockets: object[] };
  boxed: { held: Card };
}

let out = "";
let countCards: (purse: Purse) => unknown = () => undefined;
let rt: typeof Runtime;
let purse: Purse;
let empty: Card;

before(async () => {
  mkdirSync(GENERATED, { recursive: true });
  out = mkdtempSync(join(GENERATED, "copies-"));
  writeFileSync(join(out, "purse.implementation.ts"), IMPLEMENTATION);
  writeFileSync(join(out, "copies.ts"), COPIES);
  writeFileSync(join(out, "purse.contract.yaml"), PURSE);
  mkdirSync(join(out, "purse.features"));
  writeFileSync(join(out, "purse.features", "count-cards.feature"), FEATURE);
  assert.deepEqual(buildContractSet([{ name: "purse.contract.yaml", text: PURSE }], out).lines, []);
  rt = (await import(pathToFileURL(join(out, "runtime.ts")).href)) as typeof Runtime;
  const module = (await import(pathToFileURL(join(out, "purse.generated.ts")).href)) as { countCards: typeof countCards; PurseSchema: Parameters<typeof Runtime.parse>[0] };
  countCards = module.countCards;
  const card = { status: "active", balance: 5 };
  const entry = { kind: "loan", card };
  purse = rt.parseOrFail(module.PurseSchema, { card, cards: [card, card], shelf: { a: card }, entry, pocket: { card, pockets: [{ card, pockets: [] }] }, boxed: { held: card } }, "test") as Purse;
  empty = { ...purse.card, balance: rt.Decimal.of("0") };
});

after(() => {
  rmSync(out, { recursive: true, force: true });
});

const issuesOf = (input: Purse, full: boolean): readonly Runtime.RuleIssue[] => {
  rt.setFullChecks(full);
  try {
    countCards(input);
    return [];
  } catch (error) {
    if (!(error instanceof rt.Failure)) throw error;
    return error.issues;
  } finally {
    rt.setFullChecks(false);
  }
};

const told = (issues: readonly Runtime.RuleIssue[]): string[] => issues.map(({ path, rule, message }) => `/${path.join("/")} ${rule.split(":").at(-1) ?? ""} ${message}`);

const domainIn = (folder: string) => domainsIn(contractsIn([folder]).files).find(({ model }) => model.contract.domain === "purse")!;

test("TypeScript takes a changed copy of a checked object or map, and not of a checked list", () => {
  assert.deepEqual(typeErrors(out), []);
});

test("a finished app refuses a changed copy at each depth of the input, as the commands do", () => {
  const balance = (path: string): string => `${path} status-fits-balance Must have a balance when it is active`;
  const { card, cards, pocket } = purse;
  const copies: [Partial<Purse>, string[]][] = [
    [{}, []],
    [{ spare: undefined }, []],
    [{ entry: { kind: "remark", text: "a" } }, []],
    [{ card: empty }, [balance("/card")]],
    [{ spare: empty }, [balance("/spare")]],
    [{ cards: [card, empty, empty] }, [balance("/cards/1"), balance("/cards/2")]],
    [{ shelf: { a: empty } }, [balance("/shelf/a")]],
    [{ shelf: { a: card, b: card, c: card } }, ["/shelf at-most-entries Must have 2 or fewer entries"]],
    [{ shelf: { "BAD KEY": card } }, ['/shelf/BAD KEY matches-pattern Key "BAD KEY": Must match [a-z]+']],
    [{ entry: { kind: "loan", card: empty } }, [balance("/entry/card")]],
    [{ pocket: { card, pockets: [{ card, pockets: [{ card: empty, pockets: [] }] }] } }, [balance("/pocket/pockets/0/pockets/0/card")]],
    [{ boxed: { held: empty } }, [balance("/boxed/held")]],
    [{ card: empty, cards: [...cards, empty], pocket: { ...pocket, card: empty } }, [balance("/card"), balance("/cards/2"), balance("/pocket/card")]],
  ];
  const { byUrn, model } = domainIn(out);
  const models = new Map([...byUrn, [model.contract.urn, model]]);
  for (const [change, expected] of copies) {
    const copy = { ...purse, ...change };
    const issues = issuesOf(copy, true);
    assert.deepEqual(told(issues), expected);
    assert.deepEqual(told(issuesOf(copy, false)), expected);
    assert.equal(refusedByOwnRules({ models }, { ref: "urn:acme:purse:definition:purse", arguments: {} }, issues), expected.length > 0);
  }
});

test("a generated input catches a finished app that skips the rules of the objects inside an input", async () => {
  const path = join(out, "runtime.ts");
  const text = readFileSync(path, "utf8");
  const rules = "refusedBy(whole ? kept.groups : kept.ownGroups, value)";
  assert.ok(text.includes(rules));
  const linesWith = async (runtime: string): Promise<string[]> => (await propertyLines(runOf(engineFor(out, new Map([[path, runtime]])), domainIn(out), true), domainIn(out), () => () => false)).lines;
  assert.deepEqual(await linesWith(text), []);
  const lines = await linesWith(text.replace(rules, () => `(whole ? ${rules} : NONE)`));
  assert.ok(lines.some((line) => line.endsWith("rule:same-output")), lines.join("\n"));
  assert.ok(lines.includes("  expected: a refusal by urn:acme:purse:rule:status-fits-balance"), lines.join("\n"));
});
