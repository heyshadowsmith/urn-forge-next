import assert from "node:assert/strict";
import { test } from "node:test";
import { parse, stringify } from "yaml";
import { type Comparison, weakerThan } from "./weaker.ts";

const RULE = "urn:urn-smith:core:rule:";
const SHOP = "urn:acme:shop:";
const definition = (name: string): string => `${SHOP}definition:${name}`;
const operation = (name: string): string => `${SHOP}operation:${name}`;
const rule = (name: string, given: unknown = "none"): Record<string, unknown> => ({ [name.startsWith("urn:") ? name : `${RULE}${name}`]: given });
const required = (...properties: string[]): Record<string, unknown> => rule("required-properties", { properties });

type Part = Record<string, unknown>;

interface Contract {
  contract: Part;
  definitions: Record<string, Part>;
  rules: Record<string, Part>;
  operations: Record<string, Part>;
  lifecycles?: Record<string, Part>;
}

const CONTRACT: Contract = {
  contract: { namespace: "acme", domain: "shop", version: "1.2.0" },
  definitions: {
    price: { type: "decimal", rules: [rule("at-least-bound", { bound: 1 }), rule("at-most-bound", { bound: 100 }), rule("multiple-of-factor", { factor: 0.5 })] },
    discount: { type: definition("price"), rules: [rule("at-most-bound", { bound: 50 })] },
    code: { type: "string", rules: [rule("matches-pattern", { pattern: "[A-Z]+" }), rule(`${SHOP}rule:known-code`)] },
    status: { type: "string", rules: [rule("one-of-choices", { choices: ["open", "paid", "sent"] })] },
    line: { type: "object", properties: { price: definition("price"), code: definition("code") }, rules: [required("price", "code")] },
    lines: { type: "array", items: definition("line"), rules: [rule("at-least-items", { items: 1 })] },
    prices: { type: "map", keys: definition("code"), values: definition("price"), rules: "none" },
    payment: { type: "union", variants: { card: definition("line") }, rules: "none" },
    codes: { type: { "urn:urn-smith:core:definition:list-of": { item: definition("code") } }, rules: "none" },
    order: { type: "object", properties: { status: definition("status"), lines: definition("lines"), paid: "urn:urn-smith:core:definition:timestamp-seconds" }, rules: [required("status", "lines")] },
  },
  rules: { "known-code": { severity: "error" }, "short-code": { severity: "warning" } },
  operations: {
    pay: { input: definition("order"), rules: [rule(`${SHOP}rule:known-code`)], outputs: [{ refused: { value: "none", rules: "none" } }, { done: { value: definition("order"), rules: [rule(`${SHOP}rule:short-code`)] } }] },
    send: { input: definition("order"), rules: "none", outputs: [{ done: { value: definition("order"), rules: "none" } }] },
  },
  lifecycles: {
    order: { initial: ["open"], final: ["sent"], transitions: [{ [operation("pay")]: { from: ["open"], to: ["paid"] } }, { [operation("send")]: { from: ["paid"], to: ["sent"] } }] },
  },
};

const scenario = (title: string, part: string, value: string): string => `\n  Scenario: ${title}\n    When I ${part.includes(":operation:") ? "run" : "check a"} "${part}" with:\n      """\n      ${value}\n      """\n    Then the output is "done"\n`;
const FEATURE = `Feature: shop\n${scenario("one line", operation("pay"), "lines: 1")}${scenario("no line", operation("pay"), "lines: 0")}${scenario("a low price", definition("price"), "0")}`;

interface Change {
  contract?: (contract: Contract) => void;
  feature?: (text: string) => string;
  version?: string;
  others?: { before: string[]; after: string[] };
}

const compared = ({ contract = () => undefined, feature = (text) => text, version = "1.2.0", others = { before: [], after: [] } }: Change): Comparison => {
  const text = stringify(CONTRACT, { aliasDuplicateObjects: false });
  const now = parse(text) as Contract;
  contract(now);
  now.contract["version"] = version;
  return weakerThan({ contract: text, others: others.before, features: [FEATURE] }, { contract: stringify(now, { aliasDuplicateObjects: false }), others: others.after, features: [feature(FEATURE)] });
};

const foundIn = (change: Change): string[] => compared(change).changes.map(({ path, found }) => `${path} ${found}`);

const rulesOf = (contract: Contract, name: string): Part[] => contract.definitions[name]!["rules"] as Part[];
const within = (part: Part, ...keys: (string | number)[]): Part => keys.reduce<unknown>((holder, key) => (holder as Record<string | number, unknown>)[key], part) as Part;
const given = (contract: Contract, name: string, index: number): Part => Object.values(rulesOf(contract, name)[index]!)[0] as Part;
const loose = (contract: Contract, name: string, type: string): void => {
  contract.definitions[name] = { type, rules: "none" };
};

const WEAKER: [name: string, change: Change, found: string[]][] = [
  ["a rule is removed", { contract: (now) => rulesOf(now, "price").splice(1, 1) }, ["/definitions/price no rule at-most-bound 100"]],
  ["a custom rule is removed", { contract: (now) => rulesOf(now, "code").pop() }, [`/definitions/code no rule ${SHOP}rule:known-code`]],
  ["a lower bound is lower", { contract: (now) => (given(now, "price", 0)["bound"] = 0.5) }, ["/definitions/price at-least-bound 0.5, and it was 1"]],
  ["an upper bound is higher", { contract: (now) => (given(now, "price", 1)["bound"] = 200) }, ["/definitions/price at-most-bound 200, and it was 100"]],
  ["a factor is finer", { contract: (now) => (given(now, "price", 2)["factor"] = 0.1) }, ["/definitions/price multiple-of-factor 0.1, and it was 0.5"]],
  ["a pattern is different", { contract: (now) => (given(now, "code", 0)["pattern"] = "[A-Z]*") }, ["/definitions/code matches-pattern [A-Z]*, and it was [A-Z]+"]],
  ["a choice is new", { contract: (now) => (given(now, "status", 0)["choices"] as string[]).push("lost") }, ["/definitions/status one-of-choices also has lost"]],
  ["a property is no longer required", { contract: (now) => (given(now, "line", 0)["properties"] = ["price"]) }, ["/definitions/line required-properties without code"]],
  ["a property points to a looser type", { contract: (now) => { loose(now, "any-price", "decimal"); within(now.definitions["line"]!, "properties")["price"] = definition("any-price"); } }, ["at-least-bound 1", "at-most-bound 100", "multiple-of-factor 0.5"].map((each) => `/definitions/line/properties/price no rule ${each}`)],
  ["a property points to a plain type in place of one of the core", { contract: (now) => (within(now.definitions["order"]!, "properties")["paid"] = "decimal") }, ["at-most-fraction-digits 9", "at-least-bound -62135596800", "at-most-bound 253402300799.999999999"].map((each) => `/definitions/order/properties/paid no rule ${each}`)],
  ["an item points to a looser type", { contract: (now) => { now.definitions["any-line"] = { type: "object", properties: { price: definition("price"), code: "string" }, rules: [required("price", "code")] }; now.definitions["lines"]!["items"] = definition("any-line"); } }, ["matches-pattern [A-Z]+", `${SHOP}rule:known-code`].map((each) => `/definitions/lines/items no rule ${each}, in properties/code`)],
  ["a key and a value point to looser types", { contract: (now) => { now.definitions["prices"]!["keys"] = "string"; now.definitions["prices"]!["values"] = "string"; } }, ["/definitions/prices/keys no rule matches-pattern [A-Z]+", `/definitions/prices/keys no rule ${SHOP}rule:known-code`, ...["at-least-bound 1", "at-most-bound 100", "multiple-of-factor 0.5"].map((each) => `/definitions/prices/values no rule ${each}`)]],
  ["a variant points to a looser type", { contract: (now) => { now.definitions["any-line"] = { type: "object", properties: { price: definition("price"), code: definition("code") }, rules: [required("price")] }; within(now.definitions["payment"]!, "variants")["card"] = definition("any-line"); } }, ["/definitions/payment/variants/card required-properties without code"]],
  ["a list of the core holds a looser type", { contract: (now) => (now.definitions["codes"]!["type"] = { "urn:urn-smith:core:definition:list-of": { item: "string" } }) }, ["matches-pattern [A-Z]+", `${SHOP}rule:known-code`].map((each) => `/definitions/codes/type no rule ${each}`)],
  ["a definition narrows a looser type", { contract: (now) => (now.definitions["discount"]!["type"] = "decimal") }, ["at-least-bound 1", "multiple-of-factor 0.5"].map((each) => `/definitions/discount no rule ${each}`)],
  ["a rule only warns", { contract: (now) => (now.rules["known-code"]!["severity"] = "warning") }, ["/rules/known-code/severity warning"]],
  ["an operation is removed", { contract: (now) => delete now.operations["send"] }, ["/operations no operation send"]],
  ["an output is removed", { contract: (now) => (now.operations["pay"]!["outputs"] as Part[]).shift() }, ["/operations/pay/outputs no output refused"]],
  ["an input points to a looser type", { contract: (now) => { now.definitions["any-order"] = { ...now.definitions["order"]!, rules: [required("status")] }; now.operations["send"]!["input"] = definition("any-order"); } }, ["/operations/send/input required-properties without lines"]],
  ["an output points to a looser type", { contract: (now) => { now.definitions["any-order"] = { ...now.definitions["order"]!, rules: [required("status")] }; within(now.operations["send"]!, "outputs", 0, "done")["value"] = definition("any-order"); } }, ["/operations/send/outputs/0/done/value required-properties without lines"]],
  ["an operation and an output lose a rule", { contract: (now) => { now.operations["pay"]!["rules"] = "none"; within(now.operations["pay"]!, "outputs", 1, "done")["rules"] = "none"; } }, [`/operations/pay no rule ${SHOP}rule:known-code`, `/operations/pay/outputs/1/done no rule ${SHOP}rule:short-code`]],
  ["a lifecycle is removed", { contract: (now) => delete now.lifecycles }, ["/lifecycles no lifecycle order"]],
  ["an old operation makes a new move between old states", { contract: (now) => (within(now.lifecycles!["order"]!, "transitions", 1, operation("send"))["from"] = ["paid", "open"]) }, ["/lifecycles/order/transitions send from open to sent"]],
  ["a new operation makes a new move between old states", { contract: (now) => { now.operations["undo"] = now.operations["send"]!; (now.lifecycles!["order"]!["transitions"] as Part[]).push({ [operation("undo")]: { from: ["sent"], to: ["open"] } }); } }, ["/lifecycles/order/transitions undo from sent to open"]],
  ["an old state is a new start", { contract: (now) => (now.lifecycles!["order"]!["initial"] = ["open", "paid"]) }, ["/lifecycles/order/initial paid"]],
  ["a scenario is removed", { feature: (text) => text.replace(scenario("no line", operation("pay"), "lines: 0"), "") }, [' no scenario "no line"']],
  ["the scenario of a definition is removed", { feature: (text) => text.replace(scenario("a low price", definition("price"), "0"), "") }, [' no scenario "a low price"']],
  ["a scenario goes to another operation", { feature: (text) => text.replace(scenario("no line", operation("pay"), "lines: 0"), scenario("no line", operation("send"), "lines: 0")) }, [' no scenario "no line"']],
];

test("each change that lets more through is found, and a higher version allows it", () => {
  for (const [name, change, found] of WEAKER) {
    assert.deepEqual(foundIn(change), found, name);
    assert.equal(compared(change).raised, false, name);
    const raised = compared({ ...change, version: "1.2.1" });
    assert.deepEqual([raised.raised, raised.changes.map((each) => `${each.path} ${each.found}`)], [true, found], name);
  }
});

const SAME: [name: string, change: Change][] = [
  ["nothing", {}],
  ["new parts", { contract: (now) => { loose(now, "note", "string"); within(now.definitions["order"]!, "properties")["note"] = definition("note"); now.operations["look"] = now.operations["send"]!; now.rules["new"] = { severity: "warning" }; within(now.definitions["payment"]!, "variants")["cash"] = definition("line"); (now.operations["send"]!["outputs"] as Part[]).unshift({ late: { value: "none", rules: "none" } }); } }],
  ["tighter rules", { contract: (now) => { given(now, "price", 0)["bound"] = 2; given(now, "price", 1)["bound"] = 99.5; given(now, "price", 2)["factor"] = 1; given(now, "status", 0)["choices"] = ["open", "sent"]; given(now, "order", 0)["properties"] = ["status", "lines", "paid"]; given(now, "lines", 0)["items"] = 2; rulesOf(now, "code").push(rule("at-most-characters", { characters: 9 })); } }],
  ["new wording", { contract: (now) => { now.definitions["price"]!["description"] = "The price"; now.rules["known-code"]!["failure-message"] = "Must be known"; now.operations["pay"]!["intent"] = "Takes money"; } }],
  ["a new name for a type with the same rules", { contract: (now) => { now.definitions["cost"] = now.definitions["price"]!; delete now.definitions["price"]; now.definitions["discount"]!["type"] = definition("cost"); within(now.definitions["line"]!, "properties")["price"] = definition("cost"); now.definitions["prices"]!["values"] = definition("cost"); } }],
  ["a rule that moves to the type that is narrowed", { contract: (now) => { given(now, "price", 1)["bound"] = 50; now.definitions["discount"]!["rules"] = "none"; } }],
  ["a removed property", { contract: (now) => { delete within(now.definitions["line"]!, "properties")["code"]; given(now, "line", 0)["properties"] = ["price"]; } }],
  ["a rule that is an error now", { contract: (now) => (now.rules["short-code"]!["severity"] = "error") }],
  ["a new state with its moves", { contract: (now) => { (now.lifecycles!["order"]!["initial"] as string[]).push("draft"); within(now.lifecycles!["order"]!, "transitions", 0, operation("pay"))["from"] = ["open", "draft"]; } }],
  ["fewer moves", { contract: (now) => (now.lifecycles!["order"]!["transitions"] as Part[]).pop() }],
  ["a scenario with a new title", { feature: (text) => text.replace("no line", "nothing to pay") }],
  ["a scenario with new steps", { feature: (text) => text.replace("lines: 0", "lines: -1") }],
  ["a new scenario, in another order", { feature: () => `Feature: shop\n${scenario("new", operation("pay"), "1")}${scenario("a low price", definition("price"), "0")}${scenario("no line", operation("pay"), "lines: 0")}${scenario("one line", operation("pay"), "lines: 1")}` }],
];

test("each change that lets no more through passes", () => {
  for (const [name, change] of SAME) assert.deepEqual(foundIn(change), [], name);
});

test("only a higher version allows a change", () => {
  const versions = ["1.2.0", "1.1.9", "0.9.9", "1.2.1", "1.3.0", "2.0.0", "1.10.0"];
  assert.deepEqual(versions.filter((version) => compared({ version }).raised), ["1.2.1", "1.3.0", "2.0.0", "1.10.0"]);
});

test("a change has the line of its part, or of the part that holds it", () => {
  const text = stringify(CONTRACT, { aliasDuplicateObjects: false });
  const { changes } = weakerThan({ contract: text, others: [], features: [FEATURE] }, { contract: text.replace("          bound: 100\n", "          bound: 101\n"), others: [], features: [""] });
  assert.equal(text.split("\n")[changes[0]!.line! - 1]!.trim(), "price:");
  assert.deepEqual(changes.slice(1).map(({ line }) => line), [undefined, undefined, undefined]);
});

test("the scenarios of a part that is gone are not asked for", () => {
  assert.deepEqual(foundIn({ contract: (now) => delete now.operations["pay"], feature: (text) => text.slice(0, text.indexOf("\n  Scenario: one line")) + scenario("a low price", definition("price"), "0") }), ["/operations no operation pay"]);
});

test("a type of another contract is followed, also when that contract is gone", () => {
  const money = stringify({ contract: { namespace: "acme", domain: "money" }, definitions: { euro: { type: "decimal", rules: [rule("at-least-bound", { bound: 0 })] } } });
  const holding = (type: string): string => stringify({ contract: { namespace: "acme", domain: "shop", version: "1.0.0" }, definitions: { bill: { type: "object", properties: { total: type }, rules: "none" } } });
  const found = weakerThan({ contract: holding("urn:acme:money:definition:euro"), others: [money], features: [] }, { contract: holding("decimal"), others: [], features: [] });
  assert.deepEqual(found.changes.map(({ path, found: each }) => `${path} ${each}`), ["/definitions/bill/properties/total no rule at-least-bound 0"]);
});

test("a base that does not pass check contract can still be compared, and one that is not YAML has nothing to compare", () => {
  const now = { contract: stringify(CONTRACT, { aliasDuplicateObjects: false }), others: [], features: [FEATURE] };
  const looped = stringify({ contract: { namespace: "acme", domain: "shop", version: "1.0.0" }, colors: "none", definitions: { tree: { type: definition("tree"), items: definition("tree"), rules: [rule("at-most-bound", { bound: 1 })] }, price: { type: definition("gone"), rules: [rule("at-most-bound", { bound: 9 })] } } });
  assert.deepEqual(weakerThan({ contract: looped, others: [], features: [] }, now).changes.map(({ found }) => found), ["at-most-bound 100, and it was 9"]);
  assert.deepEqual(weakerThan({ contract: "contract: [", others: [], features: [] }, now).changes, []);
});

test("two types that hold themselves are compared one time", () => {
  const tree = (name: string, bound: number): Record<string, Part> => ({ [name]: { type: "object", properties: { value: definition(`${name}-value`), next: definition(name) }, rules: "none" }, [`${name}-value`]: { type: "decimal", rules: [rule("at-most-bound", { bound })] } });
  const holding = (name: string, bound: number) => ({ contract: stringify({ contract: { namespace: "acme", domain: "shop", version: "1.0.0" }, definitions: { ...tree(name, bound), root: { type: "object", properties: { top: definition(name) }, rules: "none" } } }), others: [], features: [] });
  assert.deepEqual(weakerThan(holding("tree", 1), holding("bush", 2)).changes.map(({ path, found }) => `${path} ${found}`), ["/definitions/root/properties/top at-most-bound 2, and it was 1, in properties/value"]);
});
