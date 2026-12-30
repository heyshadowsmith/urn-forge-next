import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { stringify } from "yaml";
import { everyCommand, generateAll, GENERATED } from "../shell/tally.ts";

const CORE = "urn:urn-smith:core";
const RULE = "urn:urn-smith:scenario-checking:rule:";

const about = { description: "A part of the locks", intent: "Gives the test a part" };
const number = { ...about, type: "object", "type-parameters": "none", properties: { n: "decimal" }, rules: [{ [`${CORE}:rule:required-properties`]: { properties: ["n"] } }] };
const operation = (input: string, ...outputs: Record<string, unknown>[]) => ({ ...about, "type-parameters": "none", input, outputs, rules: "none" });
const result = (value: string, name = "result", when = "always") => ({ [name]: { value, rules: "none", when } });
const contract = (domain: string, uses: Record<string, string>, operations: Record<string, unknown>) => ({
  contract: { namespace: "acme", domain, version: "1.0.0", ...about },
  uses: { [CORE]: "0.1.0", ...uses },
  definitions: { number },
  rules: "none",
  operations,
});

const KEYS = contract("keys", {}, { cut: operation("urn:acme:keys:definition:number", result("decimal")) });
const own = "urn:acme:locks:definition:number";
const LOCKS = contract("locks", { "urn:acme:keys": "1.0.0" }, {
  inner: operation(own, result("decimal")),
  odd: operation(own, result("boolean")),
  pick: operation(own, result("decimal", "odd", "urn:acme:locks:operation:odd"), result("decimal", "even", "otherwise")),
  outer: operation(own, result("decimal")),
  borrowed: operation("urn:acme:keys:definition:number", result("decimal")),
});

const refuse = (urn: string): string => `() => { throw new Failure("${urn}", "no"); }`;
const INNER = "urn:acme:locks:operation:inner";

const linesOf = (outer: string, others: Record<string, string> = {}, extra = ""): string[] => {
  mkdirSync(GENERATED, { recursive: true });
  const folder = mkdtempSync(join(GENERATED, "refusals-"));
  try {
    writeFileSync(join(folder, "keys.contract.yaml"), stringify(KEYS, { aliasDuplicateObjects: false }));
    writeFileSync(join(folder, "locks.contract.yaml"), stringify(LOCKS, { aliasDuplicateObjects: false }));
    writeFileSync(join(folder, "keys.implementation.ts"), `import type { KeysImplementation } from "./keys.generated.ts";\nimport { Failure } from "./runtime.ts";\n\nexport const implementation: KeysImplementation = { cut: ${refuse("urn:acme:keys:operation:cut")} };\n`);
    const members = { inner: refuse(INNER), odd: "() => true", pick: `{ odd: ${refuse("urn:acme:locks:operation:pick")}, even: ({ n }) => n }`, borrowed: "({ n }) => n", outer, ...others };
    writeFileSync(
      join(folder, "locks.implementation.ts"),
      `import type { LocksImplementation } from "./locks.generated.ts";\nimport * as keys from "./keys.generated.ts";\nimport * as locks from "./locks.generated.ts";\nimport { Decimal, Failure } from "./runtime.ts";\n${extra}\nexport const implementation: LocksImplementation = {\n${Object.entries(members).map(([name, body]) => `  ${name}: ${body},`).join("\n")}\n};\n\nexport const used = [keys, locks, Decimal, Failure].length;\n`,
    );
    for (const { contract: { domain }, operations } of [KEYS, LOCKS]) {
      mkdirSync(join(folder, `${domain}.features`));
      for (const name of Object.keys(operations)) {
        writeFileSync(join(folder, `${domain}.features`, `${name}.feature`), `Feature: ${name}\n\n  Scenario: it refuses\n    When I run "urn:acme:${domain}:operation:${name}" with:\n      """\n      n: 1\n      """\n    Then the run fails\n`);
      }
    }
    const built = generateAll(folder, folder);
    assert.equal(built.status, 0, built.stdout);
    return everyCommand(folder).stdout.split("\n").flatMap((line, index, all) => (/outer\.feature:3 |operations\/outer error|\.implementation\.ts(?::\d+)? error/u.test(line) ? [`${line.split(RULE)[1] ?? line} ${all[index + 2]?.trim() ?? ""}`] : []));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

test("a refusal of an operation that the implementation calls passes, in a scenario and in the property run", () => {
  assert.deepEqual(linesOf("({ n }) => implementation.inner({ n })"), []);
  assert.deepEqual(linesOf("(input) => locks.inner(input)"), []);
  assert.deepEqual(linesOf("(input) => locks.pick(input).value"), []);
  assert.deepEqual(linesOf("(input) => keys.cut(input)"), []);
  assert.deepEqual(linesOf("(input) => implementation.pick.even(input)", { pick: "{ odd: ({ n }) => n, even: (input) => implementation.inner(input) }" }), []);
});

const onAnInput = (cause: string): string[] => [cause, `generated-inputs-pass ${cause.slice(cause.indexOf("cause: "))}`];

test("a Failure in the name of an operation that did not refuse does not pass", () => {
  const cause = "implementation-returns cause: urn:acme:locks:operation:inner: no";
  assert.deepEqual(linesOf(refuse(INNER)), onAnInput(cause));
  assert.deepEqual(linesOf(`(input) => { try { return implementation.inner(input); } catch { throw new Failure("${INNER}", "no"); } }`), onAnInput(cause));
  assert.deepEqual(linesOf("(input) => implementation.inner(input)", { inner: refuse("urn:acme:keys:operation:cut") }), onAnInput("implementation-returns cause: urn:acme:keys:operation:cut: no"));
});

test("a core operation that cannot give an answer is no refusal, so the implementation must refuse in its own name", () => {
  assert.deepEqual(linesOf('({ n }) => n.divide(Decimal.of("0"), 0, "down")'), onAnInput("implementation-returns cause: urn:urn-smith:scenario-checking:rule:implementation-returns: Decimal.divide: the divisor is 0"));
});

test("a call that breaks a rule of the operation that it calls is a bug of the caller", () => {
  assert.deepEqual(linesOf('() => locks.inner(JSON.parse("{}"))'), onAnInput("output-keeps-rules cause: /n: Must have n"));
});

test("a call that TypeScript can see is wrong is refused by its type too", () => {
  assert.deepEqual(linesOf("() => locks.inner({})"), ["implementation-fits-types found: Argument of type '{}' is not assignable to parameter of type 'NumberFields'.", ...onAnInput("output-keeps-rules cause: /n: Must have n")]);
});

test("an implementation object that its author froze still runs", () => {
  assert.deepEqual(linesOf("frozenOuter", {}, `const frozenOuter = Object.freeze(${refuse("urn:acme:locks:operation:outer")});`), []);
});
