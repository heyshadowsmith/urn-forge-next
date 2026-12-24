import assert from "node:assert/strict";
import { test } from "node:test";
import { failedFirst, nearestTo, turnsOf } from "./nearest.ts";
import { readFeature } from "./read.ts";

const SOURCE = `import { other } from "./other.ts";
const low = 1;
const middle = (n: number): number => n + low;
function high(n: number): number {
  return middle(n);
}
const ping = (n: number): number => (n > 0 ? pong(n - 1) : n);
const pong = (n: number): number => ping(n);
const alone = 3;
export const implementation = {
  far: ({ n }) => high(n),
  near: ({ n }) => low + n,
  between: ({ n }) => middle(n),
  round: { some: ({ n }) => ping(n), none: ({ n }) => other(n) },
};
`;

const lineOf = (text: string): number => SOURCE.split("\n").findIndex((line) => line.includes(text)) + 1;

test("the operations that use a statement come nearest first, through each helper between them", () => {
  const nearest = nearestTo(SOURCE);
  assert.deepEqual(nearest(lineOf("const low")), ["near", "between", "far"]);
  assert.deepEqual(nearest(lineOf("const middle")), ["between", "far"]);
  assert.deepEqual(nearest(lineOf("return middle")), ["far"]);
});

test("helpers that use each other end the search", () => {
  assert.deepEqual(nearestTo(SOURCE)(lineOf("const pong")), ["round"]);
});

test("a statement that no operation uses, and a line of the implementation object, have no nearest operation", () => {
  const nearest = nearestTo(SOURCE);
  assert.deepEqual(nearest(lineOf("const alone")), []);
  assert.deepEqual(nearest(lineOf("far:")), []);
});

test("the turns run each nearest operation alone, then all the others together, and leave none out", () => {
  assert.deepEqual(turnsOf(["a", "b", "c", "d"], ["c", "a"]), [["c"], ["a"], ["b", "d"]]);
  assert.deepEqual(turnsOf(["a", "b"], []), [["a", "b"]]);
  assert.deepEqual(turnsOf(["a", "b"], ["b", "a"]), [["b"], ["a"]]);
  assert.deepEqual(turnsOf(["a"], ["b"]), [["a"]]);
});

const URN = "urn:acme:shop:operation:total";
const featureOf = (path: string, titles: string[]): { path: string; read: ReturnType<typeof readFeature> } => {
  const scenarios = titles.flatMap((title) => [`  Scenario: ${title}`, `    When I run "${URN}" with:`, '      """', "      1", '      """', '    Then the output is "ok":', '      """', "      1", '      """']);
  return { path, read: readFeature(["Feature: Total", ...scenarios, ""].join("\n"), { contract: "total.contract.yaml", operations: [{ urn: URN, input: [], outputs: [{ name: "ok", valued: true }] }], used: [], definitions: [], rules: [], refusals: [], conditions: [], checks: [] }) };
};
const orderOf = (features: ReturnType<typeof featureOf>[]): string[] => features.flatMap(({ path, read }) => (read.feature?.scenarios ?? []).map(({ title }) => `${path} ${String(title)}`));

test("the scenario that failed last runs first for the next mutant, and none is left out", () => {
  const features = [featureOf("a.feature", ["one", "two"]), featureOf("b.feature", ["three", "four", "five"])];
  const all = orderOf(features);
  assert.equal(all.length, 5);
  assert.deepEqual(orderOf(failedFirst(features, "b.feature:16 error: breaks a rule")), ["b.feature four", "b.feature three", "b.feature five", "a.feature one", "a.feature two"]);
  assert.deepEqual(orderOf(failedFirst(features, "b.feature:12 error: breaks a rule")), ["b.feature four", "b.feature three", "b.feature five", "a.feature one", "a.feature two"]);
  assert.deepEqual(orderOf(failedFirst(features, "c.feature:12 error: breaks a rule")), all);
});
