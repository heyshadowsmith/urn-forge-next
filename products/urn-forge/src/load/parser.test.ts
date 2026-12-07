import assert from "node:assert/strict";
import { test } from "node:test";
import { normalize } from "../ir/normalize.ts";
import { checkedFindings } from "../validate.ts";
import { detectFormat } from "./parser.core.ts";
import { ParserFileNameSchema } from "./parser.gen.ts";
import { readContract } from "./read.ts";
import * as v from "valibot";

const contract = normalize(readContract(new URL("../../contracts/urnforge/parser.domain-contract.yaml", import.meta.url)));

test("the agent's core gives the output of each case of detect-format", () => {
  const [derivation] = contract.derivations;
  assert.equal(derivation?.name, "detect-format");
  for (const { inputs, output } of derivation.cases) {
    assert.equal(detectFormat(v.parse(ParserFileNameSchema, inputs["file-name"])), output, String(inputs["file-name"]));
  }
});

test("the findings of a check pass through the generated parser boundary", () => {
  const finding = { file: "a.domain-contract.yaml", path: "/version", rule: "pattern", message: "must match" };
  assert.deepEqual(checkedFindings("a.domain-contract.yaml", []), []);
  assert.deepEqual(checkedFindings("a.domain-contract.yaml", [finding]), [finding]);
  assert.deepEqual(checkedFindings("package.json", [{ ...finding, file: "package.json", path: "", rule: "load" }]), [{ ...finding, file: "package.json", path: "", rule: "load" }]);
  assert.throws(() => checkedFindings("a.domain-contract.yaml", [{ ...finding, path: 7 as unknown as string }]), /urn:domain:urnforge:parser:shape:findings:path/);
});
