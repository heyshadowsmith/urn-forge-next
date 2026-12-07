import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import * as v from "valibot";
import { normalize } from "../ir/normalize.ts";
import { readContract } from "../load/read.ts";
import { lintComments } from "./lint.ts";
import { findComments, hasGenMarker } from "./linter.core.ts";
import { LinterFileNameSchema, LinterSourceSchema } from "./linter.gen.ts";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const contract = normalize(readContract(new URL("../../contracts/urnforge/linter.domain-contract.yaml", import.meta.url)));

const INPUTS: Record<string, string> = {
  "line.ts": "export const a = 1;\n// One.\nexport const b = 2; // Two.\n",
  "block.ts": "export const a = /* One. */ 1;\n/* Two.\n   Three. */\nexport const b = 2;\n",
  "doc.ts": "/**\n * The total, in cents.\n */\nexport type TotalCents = number;\n",
  "shebang.ts": "#!/usr/bin/env node\nexport const a = 1;\n",
  "shebang-and-comment.ts": "#!/usr/bin/env node\n// One.\nexport const a = 1;\n",
  "strings.ts": "export const s = '// not a comment';\nexport const r = /\\/\\*x/u;\nexport const t = `/* ${s} */`;\n",
  "invoice.gen.ts": "/**\n * The total, in cents.\n */\nexport type TotalCents = number;\n// One.\n",
};

test("the compiled linter reports the same comments as local/no-comments", async () => {
  const eslint = new ESLint({ cwd: root });
  for (const [name, source] of Object.entries(INPUTS)) {
    const [result] = await eslint.lintText(source, { filePath: `products/urn-forge/src/lint/${name}` });
    const expected = (result?.messages ?? []).filter((message) => message.ruleId === "local/no-comments").map(({ line, column }) => ({ line, column }));
    assert.deepEqual(lintComments(name, source), expected, name);
  }
  assert.ok(lintComments("line.ts", INPUTS["line.ts"] ?? "").length === 2);
});

test("the agent's core gives the output of each case of has-gen-marker and find-comments", () => {
  const [marker, comments] = contract.derivations;
  assert.equal(marker?.name, "has-gen-marker");
  for (const { inputs, output } of marker.cases) assert.equal(hasGenMarker(v.parse(LinterFileNameSchema, inputs["file-name"])), output, String(inputs["file-name"]));
  assert.equal(comments?.name, "find-comments");
  for (const { inputs, output } of comments.cases) {
    const found = findComments(v.parse(LinterSourceSchema, inputs.source)).map((item) => {
      const { line, column } = item as { line: number; column: number };
      return { line: BigInt(line), column: BigInt(column) };
    });
    assert.deepEqual(found, output, String(inputs.source));
  }
});

test("the linter runs each verdict through the boundary built from its contract", () => {
  assert.throws(() => lintComments(7 as unknown as string, ""), /urn:domain:urnforge:linter:shape:file-name/);
});
