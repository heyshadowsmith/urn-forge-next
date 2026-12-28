import assert from "node:assert/strict";
import { test } from "node:test";
import { readYaml, YamlNumber } from "./yaml.ts";

const read = (text: string) => {
  const { value, flows, keys, faults } = readYaml(text);
  return { value, flows, keys, faults };
};

test("readYaml keeps the source text of each number, and lists the path of each flow map and flow list", () => {
  const { value, flows } = readYaml("total: 1.50\nlines:\n  - [1, 2]\nnote: '3'\nshape: {a: 1e3}\n");
  assert.deepEqual(value, { total: new YamlNumber("1.50"), lines: [[new YamlNumber("1"), new YamlNumber("2")]], note: "3", shape: { a: new YamlNumber("1e3") } });
  assert.deepEqual(flows, ["/lines/0", "/shape"]);
});

test("readYaml reads text with no flow collection and no number as plain values", () => {
  assert.deepEqual(read("name: billing\nuses: none\n"), { value: { name: "billing", uses: "none" }, flows: [], keys: [], faults: [] });
});

test("readYaml reads a number as a key as its text, so no two keys become one", () => {
  assert.deepEqual(read("1: a\n2: b\n1.50: c\n"), { value: { "1": "a", "2": "b", "1.50": "c" }, flows: [], keys: [], faults: [] });
});

test("readYaml lists the path of each key that is a map or a list, and gives no value", () => {
  assert.deepEqual(read("a:\n  ? - 1\n    - b\n  : c\n"), { value: undefined, flows: [], keys: ['/a/[1,"b"]'], faults: [] });
  assert.deepEqual(readYaml("a:\n  ? b: 1\n  : c\n").keys, ['/a/{"b":1}']);
  assert.deepEqual(readYaml("? {a: 1}\n: 2\n").keys, ['/{"a":1}']);
  assert.deepEqual(readYaml("a: &x\n  - b\n? *x\n: 2\n").keys, ["/*x"]);
  assert.deepEqual(readYaml("? ? 1\n  : 2\n: 3\n").keys, ['/{"1":2}']);
  assert.deepEqual(readYaml("a: &x b\n*x : c\n").keys, []);
});

test("readYaml gives no value and a fault for aliases that grow without end", () => {
  const nine = (name: string): string => Array.from({ length: 9 }, () => name).join(", ");
  const { value, faults } = readYaml(`a: &a [${nine("x")}]\nb: &b [${nine("*a")}]\nc: &c [${nine("*b")}]\nd: [${nine("*c")}]\n`);
  assert.equal(value, undefined);
  assert.deepEqual(faults, [{ code: "TOO_MANY_ALIASES", line: 4, message: "Excessive alias count indicates a resource exhaustion attack" }]);
});
