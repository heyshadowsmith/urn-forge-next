import assert from "node:assert/strict";
import { test } from "node:test";
import { implementation } from "./scenario-checking.implementation.ts";
import { FeatureSchema } from "./scenario-checking.generated.ts";
import { Decimal, Failure, parse } from "./runtime.ts";

const RULE = "urn:urn-smith:scenario-checking:rule";
const line = (n: number): Decimal => Decimal.of(String(n));
const run = (input?: string) => ({ kind: "run", line: line(5), operation: "urn:acme:grading:operation:double", ...(input === undefined ? {} : { input }) });
const output = (expected?: string) => ({ kind: "output", line: line(9), output: "result", ...(expected === undefined ? {} : { expected }) });
const noValue = { kind: "no-value-output", line: line(9), output: "stopped" };
const check = { kind: "check", line: line(5), definition: "urn:acme:grading:definition:count", value: "1.5" };
const valueRefused = { kind: "value-refused", line: line(9), rule: "urn:urn-smith:core:rule:at-most-fraction-digits" };
const inputRefused = { kind: "input-refused", line: line(9), rule: "urn:urn-smith:core:rule:at-least-bound" };
const feature = (when: unknown, then: unknown) => ({ name: "double", scenarios: [{ title: "Two times 2 is 4", line: line(4), when, then }] });

const rulesOf = (value: unknown): string[] => {
  const parsed = parse(FeatureSchema, value);
  return parsed.ok ? [] : parsed.issues.map((issue) => `${issue.rule} /${issue.path.join("/")}`);
};

test("a feature whose scenarios pair a When step with a Then step that fits it parses", () => {
  assert.deepEqual(rulesOf(feature(run("n: 2"), output("4"))), []);
  assert.deepEqual(rulesOf(feature(run("n: 2"), noValue)), []);
  assert.deepEqual(rulesOf(feature(run("n: -1"), inputRefused)), []);
  assert.deepEqual(rulesOf(feature(check, valueRefused)), []);
  assert.deepEqual(rulesOf(feature(run("n: 1"), { kind: "fails", line: line(9) })), []);
  assert.deepEqual(rulesOf(feature(run("n: 1"), { kind: "fails", line: line(9), reason: "the amount is odd" })), []);
});

test("a step with no doc string where its kind needs one breaks scenario-shape at its scenario", () => {
  assert.deepEqual(rulesOf(feature(run(), output("4"))), [`${RULE}:scenario-shape /scenarios/0`]);
  assert.deepEqual(rulesOf(feature(run("n: 2"), output())), [`${RULE}:scenario-shape /scenarios/0`]);
});

test("a check followed by anything but a refused value, or a run followed by one, breaks scenario-shape", () => {
  assert.deepEqual(rulesOf(feature(check, output("4"))), [`${RULE}:scenario-shape /scenarios/0`]);
  assert.deepEqual(rulesOf(feature(check, noValue)), [`${RULE}:scenario-shape /scenarios/0`]);
  assert.deepEqual(rulesOf(feature(run("n: 2"), valueRefused)), [`${RULE}:scenario-shape /scenarios/0`]);
});

test("an empty doc string in a When step breaks filled-input, and in an output step filled-scenario", () => {
  assert.deepEqual(rulesOf(feature(run(""), output("4"))), [`${RULE}:filled-input /scenarios/0`]);
  assert.deepEqual(rulesOf(feature({ ...check, value: "" }, valueRefused)), [`${RULE}:filled-input /scenarios/0`]);
  assert.deepEqual(rulesOf(feature(run("n: 2"), output(""))), [`${RULE}:filled-scenario /scenarios/0`]);
});

const NOT_WRITTEN = ["builtFilesLoad", "builtFilesPresent", "enoughGeneratedInputs", "generatedInputsPass", "implementationPresent", "implementationReturns", "inputsInTime", "killedMutant", "neededWaiver", "outputKeepsRules", "passingScenario", "pureImplementation", "sameOutput", "stepValueFitsType"].map((name) => `${name}Check`);

test("each check that needs a run or the type checker is a stub until its own step writes it", () => {
  const isStub = (check: (input: never) => unknown): boolean => {
    try {
      check({ value: {} } as never);
    } catch (error) {
      return error instanceof Failure && error.message.includes("is not written yet");
    }
    return false;
  };
  const written = new Set(["scenarioShapeCheck", "filledInputCheck", "filledScenarioCheck"]);
  const stubs = Object.entries(implementation).flatMap(([name, check]) => (!written.has(name) && isStub(check) ? [name] : []));
  assert.deepEqual(stubs.sort(), NOT_WRITTEN);
});
