import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildContractSet } from "../../shell/build.ts";
import { typeErrors } from "../../shell/gate.ts";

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
  hand:
    description: A part of the test
    intent: Gives the test a list with a rule
    type: array
    type-parameters: none
    items: ${own("card")}
    rules:
      - urn:urn-smith:core:rule:at-most-items:
          count: 5
  held-hand:
    description: A part of the test
    intent: Gives the test a list that narrows one with a rule
    type: ${own("hand")}
    type-parameters: none
    rules: none
  more-cards:
    description: A part of the test
    intent: Gives the test a list that narrows one with no rule
    type: ${own("cards")}
    type-parameters: none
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

const COPIES = `import type { Card, Cards, Entry, Hand, HeldHand, MoreCards, Purse, Shelf, UncheckedPurse } from "./purse.generated.ts";
import type { ListOf } from "./core.generated.ts";
import { Decimal } from "./runtime.ts";

const zero = Decimal.of("0");

// @ts-expect-error a changed copy of an object
export const emptied = (card: Card): Card => ({ ...card, balance: zero });
// @ts-expect-error a changed copy of an object inside an object
export const emptiedIn = (purse: Purse): Purse["card"] => ({ ...purse.card, balance: zero });
// @ts-expect-error a changed copy of a map
export const shelved = (shelf: Shelf, card: Card): Shelf => ({ ...shelf, "BAD KEY": card });
// @ts-expect-error a changed copy of a union
export const entered = (entry: Entry): Entry => ({ ...entry });
// @ts-expect-error a changed copy of a list with a rule
export const longer = (hand: Hand, card: Card): Hand => [...hand, card];
// @ts-expect-error a changed copy of a list that narrows one with a rule
export const longerHeld = (hand: HeldHand, card: Card): HeldHand => [...hand, card];
// @ts-expect-error a list of changed copies, also when the list has no rule
export const emptiedEach = (cards: Cards): Cards => cards.map((card) => ({ ...card, balance: zero }));
export const inPlace = (card: Card, shelf: Shelf): void => {
  // @ts-expect-error a change of an object in place
  card.balance = zero;
  // @ts-expect-error a change of a map in place
  shelf["BAD KEY"] = card;
};
export const listsInPlace = (purse: Purse, hand: Hand, listed: ListOf<Card>, card: Card): void => {
  // @ts-expect-error an item added to a list
  purse.cards.push(card);
  // @ts-expect-error an item of a list replaced
  purse.cards[0] = card;
  // @ts-expect-error a list sorted in place
  purse.cards.sort();
  // @ts-expect-error a list emptied in place
  purse.cards.length = 0;
  // @ts-expect-error an item added to a list with a rule
  hand.push(card);
  // @ts-expect-error an item added to a generic list
  listed.push(card);
};
export const sorted = (cards: Cards): Cards => cards.toSorted();
export const answered = (purse: Purse): UncheckedPurse => purse;
export const free = (cards: Cards, card: Card): Cards => [...cards.filter((each) => each !== card), card];
export const freeToo = (cards: Cards): MoreCards => cards.toReversed();
export const unchanged = (purse: Purse): Card[] => [purse.card, ...purse.cards, ...Object.values(purse.shelf), purse.boxed.held];
`;

let out = "";

before(() => {
  mkdirSync(GENERATED, { recursive: true });
  out = mkdtempSync(join(GENERATED, "copies-"));
  writeFileSync(join(out, "purse.implementation.ts"), IMPLEMENTATION);
  writeFileSync(join(out, "copies.ts"), COPIES);
  assert.deepEqual(buildContractSet([{ name: "purse.contract.yaml", text: PURSE }], out).lines, []);
});

after(() => {
  rmSync(out, { recursive: true, force: true });
});

test("TypeScript refuses a changed copy of a checked object, map, union or list with a rule, and a change in place, and takes a list with no rule that the app makes", () => {
  assert.deepEqual(typeErrors(out), []);
});
