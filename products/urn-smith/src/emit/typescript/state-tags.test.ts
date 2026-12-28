import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { stringify } from "yaml";
import type { DomainModel } from "../../model/model.ts";
import { buildModels, coreModel } from "../../model/normalize.ts";
import { EXAMPLES } from "../../shell/snapshots.ts";
import { emitContract, implementationStubText } from "./emit.ts";

const textsOf = (text: string): { generated: string; stub: string } => {
  const name = `${/domain: (.*)/u.exec(text)?.[1] ?? ""}.contract.yaml`;
  const { models, problems } = buildModels([{ name, text }]);
  const model = models?.[name] as DomainModel | undefined;
  assert.ok(model !== undefined, JSON.stringify(problems));
  const set = [model, coreModel()];
  return { generated: emitContract(model, set), stub: implementationStubText(model, set) ?? "" };
};

const tagsAbove = (text: string, start: string): string[] => {
  const lines = text.split("\n");
  const at = lines.findIndex((line) => line.startsWith(start));
  assert.ok(at > 0, start);
  if (text.includes("const missing")) {
    const end = lines.findIndex((line, index) => index >= at && /^ *\)?,$|\),$/u.test(line));
    return lines.slice(at, end).flatMap((line) => /^ +"(@.*)",$/u.exec(line)?.[1] ?? []);
  }
  const comment = lines.slice(lines.findLastIndex((line, index) => index < at && line.trim() === "/**"), at);
  return comment.at(-1)?.trim() === "*/" ? comment.flatMap((line) => /^ *\* (@(?:transition|refuse|initial) .*)$/u.exec(line)?.[1] ?? []) : [];
};

const ACCOUNT = readFileSync(join(EXAMPLES, "account-management.contract.yaml"), "utf8");
const SUSPEND = ["@transition suspend-account: from active, to suspended", "@refuse pending-verification, suspended, deactivated"];

test("the comments of a move and of its condition name the states that it can start from, lead to and must refuse", () => {
  const { generated, stub } = textsOf(ACCOUNT);
  for (const [text, starts] of [
    [generated, ["  suspendAccount: {", "  cannotSuspendAccount(", "export function suspendAccount(", "export function cannotSuspendAccount("]],
    [stub, ["  suspendAccount: {", "  cannotSuspendAccount:"]],
  ] as const) {
    for (const start of starts) assert.deepEqual(tagsAbove(text, start), SUSPEND, start);
  }
  assert.deepEqual(tagsAbove(stub, "  deactivateAccount: {"), ["@transition deactivate-account: from pending-verification, active or suspended, to deactivated", "@refuse deactivated"]);
});

test("a change to the list changes the comment", () => {
  const before = "operation:suspend-account:\n          from:\n";
  assert.ok(ACCOUNT.includes(before));
  const at = ACCOUNT.indexOf(before) + before.length;
  const { generated } = textsOf(`${ACCOUNT.slice(0, at)}            - pending-verification\n${ACCOUNT.slice(at)}`);
  assert.deepEqual(tagsAbove(generated, "  cannotSuspendAccount("), ["@transition suspend-account: from pending-verification or active, to suspended", "@refuse suspended, deactivated"]);
});

test("the stub of an operation with no move has no lines, and a stub with no lifecycle keeps its text", () => {
  const { stub } = textsOf(ACCOUNT);
  assert.ok(stub.includes('  evaluatePasswordStrength: missing("urn:acme:account-management:operation:evaluate-password-strength"),\n'));
  assert.ok(stub.includes("const missing: (operation: string, ...states: string[]) => () => never"));
  const plain = textsOf(ACCOUNT.slice(0, ACCOUNT.indexOf("lifecycles:"))).stub;
  assert.ok(plain.includes("const missing = (operation: string) => (): never => {\n"));
  assert.doesNotMatch(plain, /@transition/u);
});

const URN = "urn:acme:doors";
const CORE = "urn:urn-smith:core";
const TOLD = { description: "A part of the doors", intent: "Gives the test a part" };
const DOOR = `${URN}:definition:door`;
const PLAIN = { ...TOLD, "type-parameters": "none", rules: "none" };
const choices = (...names: string[]): object => ({ ...PLAIN, type: "string", rules: [{ [`${CORE}:rule:one-of-choices`]: { choices: names } }] });
const object = (properties: Record<string, string>): object => ({ ...PLAIN, type: "object", properties, rules: [{ [`${CORE}:rule:required-properties`]: { properties: Object.keys(properties) } }] });
const guard = (name: string): string => `${URN}:operation:${name}`;
const output = (name: string, value: string, when = "always"): object => ({ [name]: { value, rules: "none", when } });
const operation = (input: string, ...outputs: object[]): object => ({ ...PLAIN, input, outputs });
const refusing = (...conditions: string[]): object => operation(DOOR, ...conditions.map((name) => output(`refused-as-${name}`, "none", guard(name))), output("done", DOOR, "otherwise"));
const condition = operation(DOOR, output("result", "boolean"));
const transition = (name: string, from: string[], to: string[]): object => ({ [guard(name)]: { from, to } });
const lifecycle = (property: string, final: string[] | "none", initial: string[], ...transitions: object[]): object => ({ ...TOLD, subject: DOOR, "state-property": property, initial, final, transitions });

const doors = (lifecycles: Record<string, object>, operations: Record<string, object> = {}): string =>
  stringify({
    contract: { namespace: "acme", domain: "doors", version: "1.0.0", ...TOLD },
    uses: { [CORE]: "0.1.0" },
    definitions: { status: choices("closed", "open", "removed"), lock: choices("locked", "unlocked"), door: object({ status: `${URN}:definition:status`, lock: `${URN}:definition:lock` }), name: { ...PLAIN, type: "string" } },
    rules: "none",
    operations: {
      "open-door": refusing("is-stuck"),
      "remove-door": refusing("is-stuck", "is-listed"),
      "shut-door": operation(DOOR, output("done", DOOR, guard("can-shut")), output("refused", "none", "otherwise")),
      "make-door": operation(`${URN}:definition:name`, output("result", DOOR)),
      "is-stuck": condition,
      "is-listed": condition,
      "can-shut": condition,
      ...operations,
    },
    lifecycles,
  });

const MOVES = [transition("open-door", ["closed"], ["open"]), transition("shut-door", ["open"], ["closed"]), transition("remove-door", ["closed"], ["removed"]), transition("remove-door", ["open"], ["removed"])];
const STATUS = lifecycle("status", ["removed"], ["closed"], ...MOVES);

test("a condition gives the states to refuse only when it alone decides the refusal", () => {
  const { stub } = textsOf(doors({ status: STATUS }));
  assert.deepEqual(tagsAbove(stub, "  removeDoor: {"), ["@transition remove-door: from closed, to removed", "@transition remove-door: from open, to removed", "@refuse removed"]);
  assert.deepEqual(tagsAbove(stub, "  isListed:"), ["@transition remove-door: from closed, to removed", "@transition remove-door: from open, to removed"]);
  assert.deepEqual(tagsAbove(stub, "  shutDoor: {"), ["@transition shut-door: from open, to closed", "@refuse closed, removed"]);
  assert.deepEqual(tagsAbove(stub, "  canShut:"), ["@transition shut-door: from open, to closed"]);
});

test("an output that gives the value back in another state is no refusal, so the one real refusal keeps its states", () => {
  const status = lifecycle("status", ["removed"], ["closed"], ...MOVES, transition("slam-door", ["open"], ["closed", "removed"]));
  const slam = operation(DOOR, output("refused", "none", guard("is-slammed")), output("lapsed", DOOR, guard("is-lapsed")), output("done", DOOR, "otherwise"));
  const { generated, stub } = textsOf(doors({ status }, { "slam-door": slam, "is-slammed": condition, "is-lapsed": condition }));
  const move = "@transition slam-door: from open, to closed or removed";
  for (const start of ["  slamDoor: {", "  isSlammed:"]) assert.deepEqual(tagsAbove(stub, start), [move, "@refuse closed, removed"], start);
  assert.deepEqual(tagsAbove(stub, "  isLapsed:"), [move]);
  assert.match(generated, /refuse: \["isSlammed"\]/u);
});

test("a condition of two moves names the move of each list of states to refuse", () => {
  const { stub } = textsOf(doors({ status: STATUS }));
  assert.deepEqual(tagsAbove(stub, "  isStuck:"), ["@transition open-door: from closed, to open", "@refuse open-door: open, removed", "@transition remove-door: from closed, to removed", "@transition remove-door: from open, to removed"]);
});

test("an operation that makes a new value names the states that it can start in", () => {
  const { generated, stub } = textsOf(doors({ status: STATUS }));
  for (const [text, start] of [[generated, "  makeDoor("], [stub, "  makeDoor:"]] as const) assert.deepEqual(tagsAbove(text, start), ["@initial closed"]);
});

test("with two lifecycles, each line names its state property, and an operation with nothing to refuse says nothing of it", () => {
  const lock = lifecycle("lock", "none", ["locked", "unlocked"], transition("open-door", ["locked"], ["locked", "unlocked"]), transition("open-door", ["unlocked"], ["locked"]));
  const { stub } = textsOf(doors({ status: STATUS, lock }));
  assert.deepEqual(tagsAbove(stub, "  openDoor: {"), [
    "@transition open-door: status from closed, to open",
    "@transition open-door: lock from locked, to locked or unlocked",
    "@transition open-door: lock from unlocked, to locked",
    "@refuse status open, removed",
  ]);
  assert.deepEqual(tagsAbove(stub, "  makeDoor:"), ["@initial status closed", "@initial lock locked, unlocked"]);
});
