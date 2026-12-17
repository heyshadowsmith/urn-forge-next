import assert from "node:assert/strict";
import { test } from "node:test";
import { readYaml, YamlNumber } from "./yaml.ts";

test("readYaml keeps the source text of each number, and lists the path of each flow map and flow list", () => {
  const { value, flows } = readYaml("total: 1.50\nlines:\n  - [1, 2]\nnote: '3'\nshape: {a: 1e3}\n");
  assert.deepEqual(value, { total: new YamlNumber("1.50"), lines: [[new YamlNumber("1"), new YamlNumber("2")]], note: "3", shape: { a: new YamlNumber("1e3") } });
  assert.deepEqual(flows, ["/lines/0", "/shape"]);
});

test("readYaml reads text with no flow collection and no number as plain values", () => {
  assert.deepEqual(readYaml("name: billing\nuses: none\n"), { value: { name: "billing", uses: "none" }, flows: [] });
});
