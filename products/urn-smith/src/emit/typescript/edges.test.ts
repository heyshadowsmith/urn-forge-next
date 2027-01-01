import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import type * as Runtime from "../../contracts/runtime.ts";
import { typeErrors } from "../../shell/gate.ts";
import { buildContractSet } from "../../shell/build.ts";

const GENERATED = fileURLToPath(new URL("../../../generated/", import.meta.url));

const LAMP = `contract:
  namespace: acme
  domain: lamp
  version: 1.0.0
  description: The lamps of a house
  intent: Gives the test operations with rules at both edges
uses:
  urn:urn-smith:core: 0.1.0
definitions:
  status:
    description: If a lamp is on
    intent: Gives the test a choice
    type: string
    type-parameters: none
    rules:
      - urn:urn-smith:core:rule:one-of-choices:
          choices:
            - on
            - off
  hours:
    description: The hours that a lamp was on
    intent: Gives the test a decimal with a bound
    type: decimal
    type-parameters: none
    rules:
      - urn:urn-smith:core:rule:at-least-bound:
          bound: 0
  lamp:
    description: A lamp
    intent: Gives the test an object, whose rule takes the lamp again
    type: object
    type-parameters: none
    properties:
      status: urn:acme:lamp:definition:status
      hours: urn:acme:lamp:definition:hours
      note: string
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - status
            - hours
      - urn:acme:lamp:rule:known-lamp: none
  noted-input:
    description: A part of the test
    intent: Gives the test a rule
    type: object
    type-parameters: none
    properties:
      input: urn:acme:lamp:definition:lamp
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - input
  longer-input:
    description: A part of the test
    intent: Gives the test a rule
    type: object
    type-parameters: none
    properties:
      input: urn:acme:lamp:definition:lamp
      output: urn:acme:lamp:definition:hours
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - input
            - output
  lamp-check:
    description: A lamp to check
    intent: Types the input of the check of known-lamp
    type: object
    type-parameters: none
    properties:
      value: urn:acme:lamp:definition:lamp
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - value
  items:
    description: A list with one more item
    intent: Gives the test a generic input
    type: object
    type-parameters:
      t: any
      k:
        - decimal
        - string
    properties:
      list:
        urn:urn-smith:core:definition:list-of:
          t: t
      key: k
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - list
            - key
rules:
  noted:
    description: A part of the test
    intent: Gives the test a rule
    applies-to:
      - operation
    check: urn:acme:lamp:operation:noted-check
    failure-message: Must have a note
    severity: error
  longer:
    description: A part of the test
    intent: Gives the test a rule
    applies-to:
      - output
    check: urn:acme:lamp:operation:longer-check
    failure-message: Must be more than the hours before
    severity: error
  known-lamp:
    description: A lamp that the check knows
    intent: Gives the test a rule whose check takes the value that holds the rule
    applies-to:
      - object
    check: urn:acme:lamp:operation:known-lamp-check
    failure-message: Must be a lamp that the check knows
    severity: error
operations:
  known-lamp-check:
    description: If a lamp is known
    intent: Checks known-lamp
    type-parameters: none
    input: urn:acme:lamp:definition:lamp-check
    outputs:
      - known:
          value: boolean
          rules: none
          when: always
    rules: none
  is-worn:
    description: If a lamp is worn
    intent: Gives the test a condition
    type-parameters: none
    input: urn:acme:lamp:definition:lamp
    outputs:
      - worn:
          value: boolean
          rules: none
          when: always
    rules: none
  hours-left:
    description: The hours that a lamp has left
    intent: Gives the test an output that breaks its bound
    type-parameters: none
    input: urn:acme:lamp:definition:lamp
    outputs:
      - left:
          value: urn:acme:lamp:definition:hours
          rules: none
          when: always
    rules: none
  noted-check:
    description: A part of the test
    intent: Gives the test a rule
    type-parameters: none
    input: urn:acme:lamp:definition:noted-input
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
  longer-check:
    description: A part of the test
    intent: Gives the test a rule
    type-parameters: none
    input: urn:acme:lamp:definition:longer-input
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
  burn:
    description: The hours of a lamp after one more evening
    intent: Gives the test a rule of an operation and a rule of an output
    type-parameters: none
    input: urn:acme:lamp:definition:lamp
    outputs:
      - after:
          value: urn:acme:lamp:definition:hours
          rules:
            - urn:acme:lamp:rule:longer: none
          when: always
    rules:
      - urn:acme:lamp:rule:noted: none
  replace:
    description: What to do with a lamp
    intent: Gives the test an operation with a condition
    type-parameters: none
    input: urn:acme:lamp:definition:lamp
    outputs:
      - fresh:
          value: urn:acme:lamp:definition:lamp
          rules: none
          when: urn:acme:lamp:operation:is-worn
      - same:
          value: none
          rules: none
          when: otherwise
    rules: none
  add-item:
    description: The list of an object
    intent: Gives the test an implementation that can change its input
    type-parameters:
      t: any
      k:
        - decimal
        - string
    input:
      urn:acme:lamp:definition:items:
        t: t
        k: k
    outputs:
      - all:
          value:
            urn:urn-smith:core:definition:list-of:
              t: t
          rules: none
          when: always
    rules: none
  key-of:
    description: The key of a list
    intent: Gives the test a generic operation
    type-parameters:
      t: any
      k:
        - decimal
        - string
    input:
      urn:acme:lamp:definition:items:
        t: t
        k: k
    outputs:
      - key:
          value: k
          rules: none
          when: always
    rules: none
`;

const IMPLEMENTATION = `import type { LampImplementation } from "./lamp.generated.ts";
import { Decimal } from "./runtime.ts";

export const implementation: LampImplementation = {
  knownLampCheck: () => true,
  isWorn: (input) => input.hours.compare(Decimal.of("10")) >= 0,
  hoursLeft: (input) => (input.status === "on" ? JSON.parse("0.5") : Decimal.of("-1")),
  notedCheck: ({ input }) => input.note !== undefined,
  longerCheck: ({ input, output }) => output.compare(input.hours) > 0,
  burn: (input) => (input.note === "stuck" ? input.hours : input.hours.add(Decimal.of("4"))),
  replace: { fresh: (input) => ({ ...input, hours: Decimal.of("0") }) },
  addItem: (input) => {
    if (input.key === "push") (input.list as unknown[]).push(1);
    if (input.key === "deep") Object.assign(input.list[0] as object, { a: 1 });
    return input.list;
  },
  keyOf: (input) => input.key,
};
`;

let out = "";
let lamp: Record<string, (input: unknown) => unknown> = {};
let rt: typeof Runtime;

before(async () => {
  mkdirSync(GENERATED, { recursive: true });
  out = mkdtempSync(join(GENERATED, "edges-"));
  writeFileSync(join(out, "lamp.implementation.ts"), IMPLEMENTATION);
  const { lines } = buildContractSet([{ name: "lamp.contract.yaml", text: LAMP }], out);
  assert.deepEqual(lines, []);
  lamp = (await import(pathToFileURL(join(out, "lamp.generated.ts")).href)) as typeof lamp;
  rt = (await import(pathToFileURL(join(out, "runtime.ts")).href)) as typeof Runtime;
  rt.setFullChecks(true);
});

after(() => {
  rmSync(out, { recursive: true, force: true });
});

const run = (name: string, input: unknown): unknown => lamp[name]?.(input);

const refusal = (name: string, input: unknown): { operation: string; issues: string[] } => {
  try {
    run(name, input);
  } catch (error) {
    if (!(error instanceof rt.Failure)) throw error;
    return { operation: error.operation, issues: error.issues.map(({ path, rule }) => `/${path.join("/")} ${rule.split(":").at(-1) ?? ""}`) };
  }
  throw new Error("did not fail");
};

test("the generated folder type-checks", () => {
  assert.deepEqual(typeErrors(out), []);
});

test("a function parses its input, so a JavaScript number is a decimal and a missing property can be undefined", () => {
  assert.equal(run("isWorn", { status: "on", hours: 9 }), false);
  assert.equal(run("isWorn", { status: "on", hours: 10 }), true);
});

test("a function refuses an input that breaks a type or a rule, in the name of its operation", () => {
  const operation = "urn:acme:lamp:operation:is-worn";
  assert.deepEqual(refusal("isWorn", { status: "lit", hours: 1 }), { operation, issues: ["/status one-of-choices"] });
  assert.deepEqual(refusal("isWorn", { status: "on", hours: -5 }), { operation, issues: ["/hours at-least-bound"] });
  assert.deepEqual(refusal("isWorn", new Map([["status", "on"]])), { operation, issues: ["/ value-fits-type"] });
  assert.deepEqual(refusal("replaceOutputName", { status: "on" }), { operation: "urn:acme:lamp:operation:replace", issues: ["/hours required-properties"] });
});

test("a function parses what the implementation gives back, and refuses it when it breaks a rule", () => {
  assert.deepEqual(run("hoursLeft", { status: "on", hours: 1 }), rt.Decimal.of("0.5"));
  assert.deepEqual(refusal("hoursLeft", { status: "off", hours: 11 }), { operation: "urn:acme:lamp:operation:hours-left", issues: ["/ at-least-bound"] });
});

test("a function checks the rules of the operation on its input, and the rules of the output on its answer", () => {
  const operation = "urn:acme:lamp:operation:burn";
  assert.deepEqual(run("burn", { status: "on", hours: 20, note: "a" }), rt.Decimal.of("24"));
  assert.deepEqual(refusal("burn", { status: "on", hours: 20 }), { operation, issues: ["/ noted"] });
  assert.deepEqual(refusal("burn", { status: "on", hours: 20, note: "stuck" }), { operation, issues: ["/ longer"] });
});

test("the check of a rule can take the value that holds the rule, because generated code does not parse a parsed value again", () => {
  assert.equal(run("knownLampCheck", { value: { status: "on", hours: 1 } }), true);
  assert.deepEqual(run("replace", { status: "on", hours: 12 }), { output: "fresh", value: { status: "on", hours: rt.Decimal.of("0") } });
  assert.deepEqual(run("replace", { status: "on", hours: 1 }), { output: "same" });
});

test("a generic function reads each value of a type parameter as JSON of the kinds that the parameter lists", () => {
  assert.deepEqual(run("keyOf", { list: [1], key: 2 }), rt.Decimal.of("2"));
  assert.deepEqual(refusal("keyOf", { list: [], key: true }), { operation: "urn:acme:lamp:operation:key-of", issues: ["/key value-fits-type"] });
  assert.deepEqual(refusal("keyOf", { list: [new Date(0)], key: "a" }), { operation: "urn:acme:lamp:operation:key-of", issues: ["/list/0 value-fits-type"] });
});

test("an implementation cannot change its input, and the caller keeps an input and an output that it can change", () => {
  const input = { list: [{ a: 2 }], key: "none" };
  assert.throws(() => run("addItem", { ...input, key: "push" }), { name: "TypeError" });
  assert.throws(() => run("addItem", { ...input, key: "deep" }), { name: "TypeError" });
  const all = run("addItem", input) as unknown[];
  all.push(1);
  input.list.push({ a: 3 });
  assert.deepEqual(input, { list: [{ a: 2 }, { a: 3 }], key: "none" });
  assert.deepEqual(all, [{ a: rt.Decimal.of("2") }, 1]);
});

test("with the full checks off, a function still refuses what a rule of its input object or of the operation refuses, and checks no other value", () => {
  rt.setFullChecks(false);
  try {
    const input = { list: [{ a: 2 }], key: "push" };
    assert.deepEqual(refusal("isWorn", { status: "on" }), { operation: "urn:acme:lamp:operation:is-worn", issues: ["/hours required-properties"] });
    assert.equal(run("isWorn", { status: "lit", hours: rt.Decimal.of("-5") }), false);
    assert.equal(run("hoursLeft", { status: "on", hours: rt.Decimal.of("1") }), 0.5);
    assert.deepEqual(refusal("burn", { status: "on", hours: rt.Decimal.of("1") }), { operation: "urn:acme:lamp:operation:burn", issues: ["/ noted"] });
    assert.deepEqual(run("burn", { status: "on", hours: rt.Decimal.of("20"), note: "stuck" }), rt.Decimal.of("20"));
    assert.equal(run("addItem", input), input.list);
    assert.equal(input.list.length, 2);
    assert.throws(() => rt.parseOrFail(rt.string(), 1, "urn:acme:lamp:operation:is-worn"), { name: "Failure" });
  } finally {
    rt.setFullChecks(true);
  }
});
