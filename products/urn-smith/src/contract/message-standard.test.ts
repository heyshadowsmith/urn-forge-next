import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";
import { checkContractFiles, type ContractFile, type Problem } from "./check-set.ts";
import { withoutFollowOns } from "./facts.ts";
import { problemLines } from "./problem-lines.ts";
import * as checking from "../contracts/contract-checking.generated.ts";

interface Edit {
  after?: string;
  find: string;
  write: string;
}

const RULE = "urn:urn-smith:contract-checking:rule:";
const fixture = (name: string): string => readFileSync(new URL(`../../fixtures/messages/${name}`, import.meta.url), "utf8");
const SHOP = fixture("shop.contract.yaml");
const PEOPLE = fixture("people.contract.yaml");
const mistakes = parse(fixture("mistakes.yaml")) as { name: string; edits: Edit[] }[];

const edited = (text: string, { after = "", find, write }: Edit): string => {
  const place = text.indexOf(find, text.indexOf(after));
  assert.ok(text.includes(after) && place >= 0, `${after} ${find}`);
  return `${text.slice(0, place)}${write}${text.slice(place + find.length)}`;
};
const shopWith = (...edits: Edit[]): string => edits.reduce(edited, SHOP);
const shop = (text: string): ContractFile => ({ name: "shop.contract.yaml", text });
const people = (text = PEOPLE): ContractFile => ({ name: "people.contract.yaml", text });

const CHAIN = [{ after: "  note:", find: "type: string", write: "type: urn:acme:shop:definition:sku" }, { after: "  sku:", find: "type: string", write: "type: urn:acme:shop:definition:note" }];
const LOOP = `definitions:
  few:
    description: A list with one item or more
    intent: Holds what is not empty
    type:
      urn:urn-smith:core:definition:list-of:
        t: t
    type-parameters:
      t: any
    rules: none
  bundle:
    description: A bundle of bundles
    intent: Packs an order
    type:
      urn:acme:shop:definition:few:
        t: urn:acme:shop:definition:bundle
    type-parameters: none
    rules: none
`;
const SETS: Record<string, ContractFile[]> = {
  "acyclic-parts": [shop(shopWith(...CHAIN)), people()],
  "acyclic-uses": [shop(SHOP), people(PEOPLE.replace("uses:\n", "uses:\n  urn:acme:shop: 1.0.0\n"))],
  "contract-file-name": [{ name: "shop.yaml", text: SHOP }],
  "free-domain-name": [{ name: "case-folding.contract.yaml", text: SHOP.replaceAll("urn:acme:shop:", "urn:acme:case-folding:").replace("domain: shop", "domain: case-folding") }, people()],
  "free-generated-name": [shop(SHOP.replaceAll("operation:total", "operation:delete").replace("  total:\n", "  delete:\n")), people()],
  "identified-contract": [shop(shopWith({ after: "  note:", find: "    type: string\n", write: "    type: string\n    identifies: urn:acme:persons\n" })), people()],
  "loaded-contract": [shop(SHOP)],
  "no-cycle-through-generic": [shop(shopWith({ find: "definitions:\n", write: LOOP })), people()],
  "one-file-per-contract": [shop(SHOP), people(), { name: "copy/shop.contract.yaml", text: SHOP }],
  "parse-rule-in-core": [shop(shopWith({ find: "check: urn:acme:shop:operation:paid-with-payment-check", write: "check: none" })), people()],
  "unique-domain": [shop(SHOP), people(), { name: "other/shop.contract.yaml", text: SHOP.replaceAll("urn:acme:shop:", "urn:other:shop:").replace("namespace: acme", "namespace: other") }],
};
const COMMAND_RULES = ["contract-in-folder", "readable-path"];

const problemsIn = (files: ContractFile[]): Problem[] => Object.values(checkContractFiles(files)).flat();
const broken: [string, Problem[]][] = [
  ...mistakes.map(({ name, edits }): [string, Problem[]] => [name, problemsIn([shop(shopWith(...edits)), people()])]),
  ...Object.entries(SETS).map(([rule, files]): [string, Problem[]] => [rule, problemsIn(files)]),
];

const ADVICE = /\b(?:Write|Add|Remove|Rename|Declare|Replace|Change|Use) /u;
const MOST_LETTERS = 260;

test("the contracts that the mistakes change have no problem", () => {
  assert.deepEqual(problemsIn([shop(SHOP), people()]), []);
});

test("each mistake gives one problem, and no second problem that follows from it", () => {
  assert.deepEqual(
    mistakes.flatMap(({ name, edits }) => {
      const problems = problemsIn([shop(shopWith(...edits)), people()]);
      return problems.length === 1 ? [] : [`${name}: ${problems.map(({ path, message }) => `${path} ${message}`).join(" | ")}`];
    }),
    ["name-snake: /definitions/order_lines Key \"order_lines\": Must be lowercase words joined by hyphens, such as order-lines | /definitions/order/properties/lines Must end with lowercase words joined by hyphens, such as order-lines"],
  );
});

test("a contract with a problem never loses its last one, so no broken contract is accepted", () => {
  const rulesOf = ({ path }: { path: string }): string => `/rules/${path.split(":").at(-1)!}/check`;
  const all = broken.flatMap(([, problems]) => problems);
  for (const [index, problem] of all.entries()) {
    assert.equal(withoutFollowOns([problem], rulesOf).length, 1, `${problem.path} ${problem.message}`);
    for (const other of all.slice(index + 1)) assert.ok(withoutFollowOns([problem, other], rulesOf).length > 0, `${problem.path} ${other.path}`);
  }
});

test("each message says what must be true, and does not tell what to do", () => {
  for (const [name, problems] of broken) {
    assert.ok(problems.length > 0, name);
    for (const { message } of problems) {
      assert.match(message, /^(?:Key "[^"]*": )?Must /u, name);
      assert.doesNotMatch(message, ADVICE, name);
      assert.ok(message.length <= MOST_LETTERS, `${name}: ${message}`);
      assert.doesNotMatch(message, /\[a-z\]\[a-z0-9\]/u, name);
    }
  }
});

const NAMES_WHAT_IS_NOT_THERE = /^Must (?:have|say|be written) /u;

test("each problem shows what the author wrote, what the place takes, what is not there or the part that it is about", () => {
  assert.deepEqual(
    broken.flatMap(([name, problems]) => problems.filter(({ path, message, found, allowed, nearest }) => found === undefined && allowed === undefined && nearest === undefined && !NAMES_WHAT_IS_NOT_THERE.test(message) && !message.includes(path.split("/").at(-1)!)).map(({ message }) => `${name}: ${message}`)),
    [],
  );
});

test("the nearest name repairs the contract when it replaces what the author wrote", () => {
  const made = mistakes.flatMap(({ name, edits }) => {
    const text = shopWith(...edits);
    const [problem] = problemsIn([shop(text), people()]);
    const { line, nearest, found, path } = problem!;
    const given = found ?? path.split("/").at(-1)!;
    if (nearest === undefined || nearest.includes(" ")) return [];
    const lines = text.split("\n");
    const place = lines.findIndex((each, index) => index >= line - 1 && each.includes(given));
    if (place < 0) return [];
    lines[place] = lines[place]!.replace(given, nearest);
    const left = problemsIn([shop(lines.join("\n")), people()]).filter((each) => each.path === path);
    return [`${name}${left.length === 0 ? "" : `: ${nearest}`}`];
  });
  assert.deepEqual(made.filter((name) => name.includes(":")), []);
  assert.ok(made.length >= 30, String(made.length));
});

test("each rule that check applies has a mistake that breaks it", () => {
  const rules = Object.values(checking).flatMap((value) => (typeof value === "object" && "urn" in value && "severity" in value && value.urn.startsWith(RULE) ? [value.urn.slice(RULE.length)] : []));
  const seen = new Set(broken.flatMap(([, problems]) => problems.map(({ rule }) => rule.slice(RULE.length))));
  assert.deepEqual(rules.filter((rule) => !seen.has(rule) && !COMMAND_RULES.includes(rule)), []);
});

test("a problem prints what is found, what is allowed, what is nearest and the fix, in this order", () => {
  assert.deepEqual(problemLines("shop.contract.yaml:14#/a", { rule: "urn:a:b:rule:c", message: "Must be b", found: "x", allowed: "b, c", nearest: "b", fix: "Run b" }), [
    "shop.contract.yaml:14#/a error: breaks urn:a:b:rule:c",
    "  Must be b",
    "  found: x",
    "  allowed: b, c",
    "  nearest: b",
    "  fix: Run b",
  ]);
});
