import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";
import { stringify } from "yaml";
import { someStateIssue } from "../contracts/runtime.ts";
import { EXAMPLES } from "../shell/snapshots.ts";
import { GENERATED, generateAll, run } from "../shell/tally.ts";

const URN = "urn:acme:doors";
const CORE = "urn:urn-smith:core";
const LISTED = "urn:urn-smith:scenario-checking:rule:listed-transition";
const TOLD = { description: "A part of the doors", intent: "Gives the test a part" };
const type = (name: string): string => `${URN}:definition:${name}`;
const required = (...properties: string[]): object => ({ [`${CORE}:rule:required-properties`]: { properties } });
const choices = (...names: string[]): object => ({ ...TOLD, type: "string", "type-parameters": "none", rules: [{ [`${CORE}:rule:one-of-choices`]: { choices: names } }] });
const object = (properties: Record<string, string>): object => ({ ...TOLD, type: "object", "type-parameters": "none", properties, rules: [required(...Object.keys(properties))] });
const output = (name: string, value: string, when = "always"): object => ({ [name]: { value, rules: "none", when } });
const operation = (input: unknown, ...outputs: object[]): object => ({ ...TOLD, "type-parameters": "none", input, outputs, rules: "none" });
const transition = (name: string, from: string[], to: string[]): object => ({ [`${URN}:operation:${name}`]: { from, to } });
const lifecycle = (property: string, initial: string[], final: string[] | "none", ...transitions: object[]): object => ({ ...TOLD, subject: type("door"), "state-property": property, initial, final, transitions });
const STUCK = `${URN}:operation:is-stuck`;

const CONTRACT = {
  contract: { namespace: "acme", domain: "doors", version: "1.0.0", ...TOLD },
  uses: { [CORE]: "0.1.0" },
  definitions: {
    status: choices("closed", "open", "removed"),
    lock: choices("locked", "unlocked"),
    door: object({ name: "string", status: type("status"), lock: type("lock"), "next-status": type("status"), "next-lock": type("lock") }),
    "main-door": { ...TOLD, type: type("door"), "type-parameters": "none", rules: "none" },
    turn: object({ door: type("door"), key: "string" }),
    order: object({ name: "string", status: type("status"), lock: type("lock") }),
  },
  rules: "none",
  operations: {
    "open-door": operation(type("door"), output("result", type("door"))),
    "turn-key": operation(type("turn"), output("refused", "none", STUCK), output("done", type("door"), "otherwise")),
    "is-stuck": operation(type("turn"), output("result", "boolean")),
    "remove-door": operation(type("main-door"), output("result", type("main-door"))),
    "make-door": operation(type("order"), output("result", type("door"))),
    "newest-door": operation({ [`${CORE}:definition:list-of`]: { t: type("door") } }, output("result", type("door"))),
  },
  lifecycles: {
    status: lifecycle("status", ["closed"], ["removed"], transition("open-door", ["closed"], ["open"]), transition("remove-door", ["closed"], ["removed"]), transition("remove-door", ["open"], ["closed", "removed"])),
    lock: lifecycle("lock", ["locked", "unlocked"], "none", transition("turn-key", ["locked"], ["unlocked"]), transition("turn-key", ["unlocked"], ["locked"])),
  },
};

const IMPLEMENTATION = `import type { DoorFields, DoorsImplementation, UncheckedDoor } from "./doors.generated.ts";
const next = (door: DoorFields): UncheckedDoor => ({ ...door, status: door["next-status"], lock: door["next-lock"] });
export const implementation: DoorsImplementation = {
  openDoor: next,
  turnKey: { done: ({ door }) => next(door) },
  isStuck: ({ key }) => key === "bent",
  removeDoor: next,
  makeDoor: ({ name, status, lock }) => ({ name, status, lock, "next-status": status, "next-lock": lock }),
  newestDoor: ([first]) => first ?? { name: "a", status: "closed", lock: "locked", "next-status": "closed", "next-lock": "locked" },
};
`;

type Call = (input: unknown) => unknown;
type DoorsModule = Record<string, Call>;

let doors = "";
let accounts = "";
let door: DoorsModule;
let account: DoorsModule;

const imported = async (folder: string, name: string): Promise<DoorsModule> => (await import(pathToFileURL(join(folder, `${name}.generated.ts`)).href)) as DoorsModule;

before(async () => {
  mkdirSync(GENERATED, { recursive: true });
  doors = mkdtempSync(join(GENERATED, "doors-"));
  accounts = mkdtempSync(join(GENERATED, "accounts-"));
  writeFileSync(join(doors, "doors.contract.yaml"), stringify(CONTRACT));
  writeFileSync(join(doors, "doors.implementation.ts"), IMPLEMENTATION);
  cpSync(join(EXAMPLES, "account-management.contract.yaml"), join(accounts, "account-management.contract.yaml"));
  cpSync(join(EXAMPLES, "account-management.features"), join(accounts, "account-management.features"), { recursive: true });
  const code = readFileSync(join(EXAMPLES, "account-management.implementation.ts"), "utf8");
  writeFileSync(join(accounts, "account-management.implementation.ts"), code.replace(/cannotSuspendAccount: .*/u, 'cannotSuspendAccount: ({ "account-status": status }) => status === "suspended",'));
  for (const folder of [doors, accounts]) {
    const { status, stdout, stderr } = generateAll(folder, folder);
    assert.equal(status, 0, stdout + stderr);
  }
  door = await imported(doors, "doors");
  account = await imported(accounts, "account-management");
});

after(() => {
  for (const folder of [doors, accounts]) rmSync(folder, { recursive: true, force: true });
});

const given = (status: string, next: string, lock = "locked", nextLock = lock): Record<string, string> => ({ name: "front", status, lock, "next-status": next, "next-lock": nextLock });

const refusal = (call: () => unknown): string[] => {
  try {
    call();
  } catch (error) {
    const { issues } = error as { issues: { rule: string; path: string[]; message: string; fix: string }[] };
    return issues.flatMap(({ rule, path, message, fix }) => [`${rule} ${path.join("/")}`, message, fix]);
  }
  return [];
};

test("an app that calls the generated function cannot suspend a closed account, also when the implementation does not refuse it", () => {
  const closed = { id: "0b7e6f1e-3c1a-4c2e-9a51-2f4d6f0a9b11", "account-status": "deactivated", "email-verified": true, "mfa-enabled": false, "failed-login-attempts": 0 };
  assert.deepEqual(refusal(() => account["suspendAccount"]!(closed)), [
    `${LISTED} account-status`,
    "Must not lead from deactivated to suspended, because the lifecycle account lists only active to suspended",
    "Refuse each account-status other than active. If no output of suspend-account does that, add a first one to the contract with value: none, and an operation for its when. If the contract says that cannotSuspendAccount does that, change it in the implementation. Add deactivated to a from list of suspend-account only when the contract must allow this change",
  ]);
  assert.deepEqual(refusal(() => account["suspendAccount"]!({ ...closed, "account-status": "active" })), []);
});

test("a transition that its lifecycle lists passes, for each entry of the operation", () => {
  assert.deepEqual(door["openDoor"]!(given("closed", "open")), { ...given("closed", "open"), status: "open" });
  for (const [from, to] of [["closed", "removed"], ["open", "closed"], ["open", "removed"]] as const) assert.deepEqual(refusal(() => door["removeDoor"]!(given(from, to))), []);
  for (const [from, to] of [["locked", "unlocked"], ["unlocked", "locked"]] as const) assert.deepEqual(refusal(() => door["turnKey"]!({ door: given("open", "open", from, to), key: "a" })), []);
});

test("a new state that the lifecycle does not list for the old one is refused, with the states that it can give", () => {
  assert.deepEqual(refusal(() => door["removeDoor"]!(given("closed", "closed"))), [
    `${LISTED} status`,
    "Must not lead from closed to closed, because the lifecycle status lists only closed to removed, and open to closed or removed",
    "Change removeDoor in the implementation so that it gives removed, or add closed to the to list of remove-door when the contract must allow it",
  ]);
});

test("an operation with no condition that runs from a state of no entry is told to give an output for it", () => {
  assert.deepEqual(refusal(() => door["openDoor"]!(given("removed", "open"))), [
    `${LISTED} status`,
    "Must not lead from removed to open, because the lifecycle status lists only closed to open",
    "Refuse each status other than closed. If no output of open-door does that, add a first one to the contract with value: none, and an operation for its when. Add removed to a from list of open-door only when the contract must allow this change",
  ]);
});

test("the subject in a property of the input is compared too", () => {
  assert.deepEqual(refusal(() => door["turnKey"]!({ door: given("open", "open", "locked", "locked"), key: "a" })), [
    `${LISTED} lock`,
    "Must not lead from locked to locked, because the lifecycle lock lists only locked to unlocked, and unlocked to locked",
    "Change turnKey.done in the implementation so that it gives unlocked, or add locked to the to list of turn-key when the contract must allow it",
  ]);
  assert.deepEqual(door["turnKey"]!({ door: given("open", "open", "locked", "locked"), key: "bent" }), { output: "refused" });
});

test("an operation that one of two lifecycles does not list keeps the state of that lifecycle", () => {
  assert.deepEqual(refusal(() => door["openDoor"]!(given("closed", "open", "locked", "unlocked"))), [
    `${LISTED} lock`,
    "Must not lead from locked to unlocked, because the lifecycle lock lists no transition of open-door",
    "Change openDoor in the implementation so that it keeps locked, or add open-door to transitions in the lifecycle when the contract must allow it",
  ]);
});

test("an operation that makes a new value gives an initial state of each lifecycle", () => {
  assert.deepEqual(refusal(() => door["makeDoor"]!({ name: "front", status: "closed", lock: "unlocked" })), []);
  assert.deepEqual(refusal(() => door["makeDoor"]!({ name: "front", status: "open", lock: "locked" })), [
    `${LISTED} status`,
    "Must not start in open, because the lifecycle status starts in closed",
    "Change makeDoor in the implementation so that it gives closed, or add open to initial in the lifecycle when the contract must allow it",
  ]);
});

test("an operation that takes several values can give a state that one of them has, or an initial state", () => {
  assert.deepEqual(door["newestDoor"]!([given("removed", "open")]), given("removed", "open"));
  assert.deepEqual(refusal(() => door["newestDoor"]!([])), []);
});

test("an operation that takes several values and starts a new one in another state is refused", () => {
  const issue = (state: string, held: string[], transitions: { from: string[]; to: string[] }[]) =>
    someStateIssue({ status: state }, { doors: held.map((status) => ({ status })) }, { operation: `${URN}:operation:add-door`, lifecycle: `${URN}:lifecycle:status`, property: "status", initial: ["closed"], transitions, change: "addDoor" });
  assert.deepEqual(issue("removed", ["open"], []), {
    rule: LISTED,
    path: ["status"],
    message: "Must not start in removed, because the lifecycle status starts in closed, and no value in the input leads to removed",
    fix: "Change addDoor in the implementation so that it gives closed, or add removed to initial in the lifecycle when the contract must allow it",
  });
  assert.notEqual(issue("removed", [], [{ from: ["open"], to: ["removed"] }]), undefined);
  assert.equal(issue("removed", ["open"], [{ from: ["open"], to: ["removed"] }]), undefined);
  assert.equal(issue("open", ["open"], [{ from: ["open"], to: ["removed"] }]), undefined);
  assert.equal(issue("closed", [], []), undefined);
});

test("test inputs reports a new value among others that starts in a state that is not initial", () => {
  const folder = mkdtempSync(join(GENERATED, "new-doors-"));
  after(() => rmSync(folder, { recursive: true, force: true }));
  writeFileSync(join(folder, "doors.contract.yaml"), stringify(CONTRACT));
  writeFileSync(join(folder, "doors.implementation.ts"), IMPLEMENTATION.replace('{ name: "a", status: "closed"', '{ name: "a", status: "removed"'));
  assert.equal(generateAll(folder, folder).status, 0);
  assert.match(run("test", "inputs", folder).stdout, /#\/operations\/newest-door error: breaks \S+:listed-transition\n {2}Must not start in removed, because the lifecycle status starts in closed, and no value in the input leads to removed\n.*\n {2}input: \[\]/u);
  assert.match(readFileSync(join(folder, "doors.generated.ts"), "utf8"), /@see urn:acme:doors:operation:newest-door\n \* @initial status closed\n \* @initial lock locked, unlocked\n/u);
});

test("test inputs and test scenarios report a transition that is not listed under its own rule, with the fix", () => {
  const inputs = run("test", "inputs", accounts).stdout.split("\n");
  const at = inputs.findIndex((line) => line.includes("#/operations/suspend-account error"));
  assert.deepEqual([inputs[at]?.split(" ").at(-1), ...inputs.slice(at + 1, at + 3)], [
    LISTED,
    "  Must not lead from pending-verification to suspended, because the lifecycle account lists only active to suspended",
    "  fix: Refuse each account-status other than active. If no output of suspend-account does that, add a first one to the contract with value: none, and an operation for its when. If the contract says that cannotSuspendAccount does that, change it in the implementation. Add pending-verification to a from list of suspend-account only when the contract must allow this change",
  ]);
  assert.match(inputs[at + 3] ?? "", /^ {2}input: \{ .*account-status: "pending-verification"/u);
  assert.equal(inputs.filter((line) => line.includes("error: breaks")).length, 1);
  const code = join(accounts, "account-management.implementation.ts");
  const right = readFileSync(code, "utf8");
  writeFileSync(code, right.replace(/suspendAccount: .*/u, 'suspendAccount: { done: (account) => ({ ...account, "account-status": "active" }) },'));
  assert.deepEqual(toldIn(run("test", "scenarios", accounts).stdout), [
    "  Must not lead from active to active, because the lifecycle account lists only active to suspended",
    "  fix: Change suspendAccount.done in the implementation so that it gives suspended, or add active to the to list of suspend-account when the contract must allow it",
  ]);
  writeFileSync(code, right);
});

const toldIn = (text: string): string[] => {
  const lines = text.split("\n");
  const place = lines.findIndex((line) => line.includes("suspend-account.feature") && line.endsWith(LISTED));
  return lines.slice(place + 1, place + 3);
};

test("check scenarios refuses a scenario that expects a transition that is not listed, before any run", () => {
  const path = join(accounts, "account-management.features", "suspend-account.feature");
  const right = readFileSync(path, "utf8");
  writeFileSync(path, right.replace("account-status: active", "account-status: pending-verification"));
  assert.deepEqual(toldIn(run("check", "scenarios", accounts).stdout), [
    "  Must not lead from pending-verification to suspended, because the lifecycle account lists only active to suspended",
    "  fix: Expect the output refused, or change account-status in the When step to active, or add pending-verification to a from list of suspend-account when the contract must allow it",
  ]);
  writeFileSync(path, right);
});

test("a scenario that expects a rule to refuse a transition that is not listed gets the message of the transition", () => {
  const path = join(accounts, "account-management.features", "suspend-account.feature");
  const right = readFileSync(path, "utf8");
  writeFileSync(path, right.replace("account-status: active", "account-status: pending-verification").replace(/Then the output is "done":\n {6}"""[\s\S]*?"""/u, 'Then the input is refused by "urn:acme:account-management:rule:active-verified"'));
  assert.notEqual(readFileSync(path, "utf8"), right);
  const told = run("test", "scenarios", accounts).stdout;
  writeFileSync(path, right);
  assert.deepEqual(toldIn(told).slice(0, 1), ["  Must not lead from pending-verification to suspended, because the lifecycle account lists only active to suspended"]);
  assert.doesNotMatch(told, /step-value-fits-type/u);
});

test("test inputs tries each operation from every state, so a condition that accepts one wrong state fails", () => {
  const folder = mkdtempSync(join(GENERATED, "wrong-states-"));
  after(() => rmSync(folder, { recursive: true, force: true }));
  cpSync(join(EXAMPLES, "account-management.contract.yaml"), join(folder, "account-management.contract.yaml"));
  cpSync(join(EXAMPLES, "account-management.features"), join(folder, "account-management.features"), { recursive: true });
  const accepts = { VerifyEmail: ["pending-verification", "deactivated"], RecordFailedLogin: ["active", "deactivated"], SuspendAccount: ["active", "deactivated"], RestoreAccount: ["suspended", "deactivated"], DeactivateAccount: ["pending-verification", "active", "suspended", "deactivated"] };
  let code = readFileSync(join(EXAMPLES, "account-management.implementation.ts"), "utf8");
  for (const [name, states] of Object.entries(accepts)) code = code.replace(new RegExp(`cannot${name}: .*`, "u"), `cannot${name}: ({ "account-status": status, "email-verified": verified }) => ![${states.map((state) => `"${state}"`).join(", ")}].includes(status)${name === "RestoreAccount" ? " || !verified" : ""},`);
  writeFileSync(join(folder, "account-management.implementation.ts"), code);
  assert.equal(generateAll(folder, folder).status, 0);
  const told = run("test", "inputs", folder).stdout.split("\n");
  for (const name of ["verify-email", "record-failed-login", "suspend-account", "restore-account", "deactivate-account"]) {
    const at = told.findIndex((line) => line.includes(`#/operations/${name} error`));
    assert.match(told.slice(at, at + 4).join("\n"), /listed-transition\n {2}Must not lead from deactivated to /u, name);
  }
});

const stub = (name: string): string => readFileSync(join(doors, "doors.features", `${name}.feature`), "utf8");
const titles = (name: string): string[] => [...stub(name).matchAll(/Scenario: (.*)/gu)].map(([, title = ""]) => title);

test("a scenario stub with the code written leaves out an input that leads to another output, and says so", () => {
  const folder = mkdtempSync(join(GENERATED, "stuck-doors-"));
  after(() => rmSync(folder, { recursive: true, force: true }));
  writeFileSync(join(folder, "doors.contract.yaml"), stringify(CONTRACT));
  const written = (stuck: string): string => {
    rmSync(join(folder, "doors.features"), { recursive: true, force: true });
    writeFileSync(join(folder, "doors.implementation.ts"), IMPLEMENTATION.replace(/isStuck: .*/u, `isStuck: ${stuck},`));
    assert.equal(generateAll(folder, folder).status, 0);
    return readFileSync(join(folder, "doors.features", "turn-key.feature"), "utf8");
  };
  const locksIn = (text: string): string[] => [...text.matchAll(/^ {8}lock: (.*)$/gmu)].map(([, lock = ""]) => lock);
  const never = written('({ door }) => door.lock === "unlocked"');
  assert.match(never, /\n {2}The build found no input from unlocked that the code gives done for\. For each one that it tried, the code gives refused\n/u);
  assert.match(never, /\n {2}Inputs for the scenarios below\. The code picked them, so check each answer against the contract before you use one:\n {2}refused: \{ door: \{ .*lock: "unlocked"/u);
  assert.deepEqual(locksIn(never), ["locked"]);
  const sometimes = written('({ door }) => door.lock === "unlocked" && door["next-status"] === "closed"');
  assert.doesNotMatch(sometimes, /found no input/u);
  assert.deepEqual(locksIn(sometimes), ["locked", "unlocked"]);
  assert.match(sometimes, /lock: unlocked\n(?:.*\n)*? {8}next-status: (?:open|removed)/u);
});

test("a scenario stub has one scenario for each from state, with an input in that state", () => {
  assert.deepEqual(titles("remove-door"), ["remove-door gives result from closed", "remove-door gives result from open"]);
  assert.deepEqual([...stub("remove-door").matchAll(/^ {6}status: (.*)$/gmu)].map(([, state]) => state), ["closed", "open"]);
  assert.deepEqual(titles("turn-key"), ["turn-key gives refused", "turn-key gives done from locked", "turn-key gives done from unlocked"]);
  assert.deepEqual([...stub("turn-key").matchAll(/^ {8}lock: (.*)$/gmu)].map(([, state]) => state), ["locked", "unlocked"]);
  assert.match(stub("turn-key"), /\n {2}Example input: \{ door: /u);
  assert.deepEqual(titles("make-door"), ["make-door gives result"]);
});

test("check coverage names an initial state that no scenario gives, unless an operation that takes several values can start in it", () => {
  const folder = mkdtempSync(join(GENERATED, "started-doors-"));
  after(() => rmSync(folder, { recursive: true, force: true }));
  mkdirSync(join(folder, "doors.features"));
  const value = ["name: front", "status: closed", "lock: locked"];
  const doc = (lines: string[]): string => ["", '"""', ...lines, '"""'].join("\n      ");
  writeFileSync(join(folder, "doors.features", "make-door.feature"), `Feature: make-door\n\n  Scenario: A new door\n    When I run "${URN}:operation:make-door" with:${doc(value)}\n    Then the output is "result":${doc([...value, "next-status: closed", "next-lock: locked"])}\n`);
  const told = (operations: object): string[] => {
    writeFileSync(join(folder, "doors.contract.yaml"), stringify({ ...CONTRACT, operations }));
    return run("check", "coverage", folder).stdout.split("\n");
  };
  const { "newest-door": newest, ...others } = CONTRACT.operations;
  const lines = told(others);
  const at = lines.findIndex((line) => line.endsWith(":covered-state"));
  assert.match(lines[at] ?? "", /#\/lifecycles\/lock\/initial error: /u);
  assert.equal(lines[at + 1], "  Must have a filled scenario that gives the lock unlocked, which the lifecycle lock lists here");
  assert.equal(lines.filter((line) => line.endsWith(":covered-state")).length, 1);
  assert.equal(told({ ...others, "newest-door": newest }).filter((line) => line.endsWith(":covered-state")).length, 0);
});
