import assert from "node:assert/strict";
import { test } from "node:test";
import { stringify } from "yaml";
import { checkContractFile } from "./header.ts";

const RULE = "urn:urn-forge:contract-language:rule";
const OWN = "urn:acme:billing";
const CHECKED_HERE = [`${RULE}:acyclic-parts`, `${RULE}:finite-definition`];
const block = (value: unknown, indent: number): string[] =>
  stringify(value, { indent: 2 })
    .trimEnd()
    .split("\n")
    .map((line) => `${" ".repeat(indent)}${line}`);

const part = (name: string, fields: Record<string, unknown>): string[] => [`  ${name}:`, `    description: The ${name} of the test`, "    intent: Gives the test a part", ...block(fields, 4)];

const definition = (name: string, fields: Record<string, unknown>): string[] => part(name, { "type-parameters": "none", rules: "none", ...fields });

const operation = (name: string, body: unknown, rules: unknown = "none"): string[] =>
  part(name, { "type-parameters": "none", input: "decimal", outputs: [{ result: { value: "decimal", rules: "none", when: "always" } }], rules, body });

const rule = (name: string, check: string): string[] =>
  part(name, { "applies-to": ["operation"], check: `${OWN}:operation:${check}`, "failure-message": "Must hold", fix: "Change it", severity: "error" });

const contract = (definitions: string[], rules: string[] = [], operations: string[] = []): string =>
  [
    "contract:",
    "  namespace: acme",
    "  domain: billing",
    "  version: 1.0.0",
    "  description: The invoices of a customer",
    "  intent: Bills each customer once for each order",
    "  compatibility:",
    "    callers: refuse-unknown",
    "uses:",
    "  urn:urn-forge:core: 0.1.0",
    ...(definitions.length === 0 ? ["definitions: none"] : ["definitions:", ...definitions]),
    ...(rules.length === 0 ? ["rules: none"] : ["rules:", ...rules]),
    ...(operations.length === 0 ? ["operations: none"] : ["operations:", ...operations]),
    "",
  ].join("\n");

const problems = (text: string): string[] =>
  checkContractFile("billing.contract.yaml", text)
    .filter((problem) => CHECKED_HERE.includes(problem.rule))
    .map((problem) => `${problem.path} ${problem.rule}`);

const call = (name: string): unknown => ({ [`${OWN}:operation:${name}`]: { value: { decimal: 1 } } });
const required = (...properties: string[]): unknown => [{ "urn:urn-forge:core:rule:required": { properties } }];

test("no body calls the operation that holds it, through any chain of calls", () => {
  assert.deepEqual(problems(contract([], [], [...operation("a", call("b")), ...operation("b", { decimal: 1 })])), []);
  assert.deepEqual(problems(contract([], [], [...operation("a", call("a"))])), [`/operations/a ${RULE}:acyclic-parts`]);
  assert.deepEqual(problems(contract([], [], [...operation("a", call("b")), ...operation("b", call("a"))])), [`/operations/a ${RULE}:acyclic-parts`, `/operations/b ${RULE}:acyclic-parts`]);
});

test("no definition narrows itself, through any chain of narrowings", () => {
  assert.deepEqual(problems(contract([...definition("a", { type: `${OWN}:definition:b` }), ...definition("b", { type: "decimal" })])), []);
  assert.deepEqual(problems(contract([...definition("a", { type: `${OWN}:definition:b` }), ...definition("b", { type: `${OWN}:definition:a` })])), [
    `/definitions/a ${RULE}:acyclic-parts`,
    `/definitions/b ${RULE}:acyclic-parts`,
  ]);
});

test("no rule needs itself to run its check", () => {
  const checked = (rules: unknown): string[] => operation("c", { decimal: 1 }, rules);
  assert.deepEqual(problems(contract([], rule("r", "c"), checked("none"))), []);
  assert.deepEqual(problems(contract([], rule("r", "c"), checked([{ [`${OWN}:rule:r`]: "none" }]))), [`/rules/r ${RULE}:acyclic-parts`, `/operations/c ${RULE}:acyclic-parts`]);
});

test("each definition has a finite value", () => {
  const node = (fields: Record<string, unknown>, rules: unknown): string[] => definition("node", { type: "object", properties: fields, rules });
  assert.deepEqual(problems(contract(node({ label: "string", next: `${OWN}:definition:node` }, required("label", "next")))), [`/definitions/node ${RULE}:finite-definition`]);
  assert.deepEqual(problems(contract(node({ label: "string", next: `${OWN}:definition:node` }, required("label")))), []);
  assert.deepEqual(problems(contract(node({ children: { "urn:urn-forge:core:definition:list-of": { t: `${OWN}:definition:node` } } }, required("children")))), []);
  const tree = [...node({ child: `${OWN}:definition:tree` }, required("child")), ...definition("tree", { type: "union", variants: { node: `${OWN}:definition:node`, leaf: "string" } })];
  assert.deepEqual(problems(contract(tree)), []);
});
