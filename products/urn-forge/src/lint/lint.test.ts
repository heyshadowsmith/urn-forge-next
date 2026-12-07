import assert from "node:assert/strict";
import { test } from "node:test";
import { Linter, type Rule } from "eslint";
import tseslint from "typescript-eslint";
import * as v from "valibot";
import * as yamlParser from "yaml-eslint-parser";
import { normalize } from "../ir/normalize.ts";
import { readContract } from "../load/read.ts";
import { lintComments } from "./lint.ts";
import { findComments, hasGenMarker, languageOf } from "./linter.core.ts";
import { LinterFileNameSchema, LinterLanguageSchema, LinterSourceSchema } from "./linter.gen.ts";

const contract = normalize(readContract(new URL("../../contracts/urnforge/linter.domain-contract.yaml", import.meta.url)));

const INPUTS: Record<string, string> = {
  "line.ts": "export const a = 1;\n// One.\nexport const b = 2; // Two.\n",
  "block.ts": "export const a = /* One. */ 1;\n/* Two.\n   Three. */\nexport const b = 2;\n",
  "doc.ts": "/**\n * The total, in cents.\n */\nexport type TotalCents = number;\n",
  "shebang.ts": "#!/usr/bin/env node\nexport const a = 1;\n",
  "shebang-and-comment.ts": "#!/usr/bin/env node\n// One.\nexport const a = 1;\n",
  "strings.ts": "export const s = '// not a comment';\nexport const r = /\\/\\*x/u;\nexport const t = `/* ${s} */`;\n",
  "ci.yml": "# One.\non: [push] # Two.\njobs:\n  test:\n    run: |\n      echo '# not a comment'\n    # Three.\n    name: '# not a comment'\n",
  "invoice.gen.ts": "/**\n * The total, in cents.\n */\nexport type TotalCents = number;\n// One.\n",
};

const eslintComments = (name: string, source: string): { line: number; column: number; start: number; end: number }[] => {
  const found: { line: number; column: number; start: number; end: number }[] = [];
  const collect: Rule.RuleModule = {
    create: (context) => ({
      Program: () => {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type === "Shebang" || comment.range === undefined || comment.loc == null) continue;
          found.push({ line: comment.loc.start.line, column: comment.loc.start.column + 1, start: comment.range[0], end: comment.range[1] });
        }
      },
    }),
  };
  const language = name.endsWith(".yml") ? { parser: yamlParser } : { parser: tseslint.parser };
  const messages = new Linter().verify(source, [{ files: ["**/*.ts", "**/*.yml"], languageOptions: language, plugins: { collect: { rules: { comments: collect } } }, rules: { "collect/comments": "error" } }], name);
  assert.deepEqual(messages, [], name);
  return found;
};

test("the compiled linter finds the same comments as the parsers that ESLint uses", () => {
  for (const [name, source] of Object.entries(INPUTS)) assert.deepEqual(lintComments(name, source), name.includes(".gen.") ? [] : eslintComments(name, source), name);
  assert.equal(lintComments("line.ts", INPUTS["line.ts"] ?? "").length, 2);
  assert.equal(lintComments("ci.yml", INPUTS["ci.yml"] ?? "").length, 3);
});

test("the agent's core gives the output of each case of language-of, has-gen-marker and find-comments", () => {
  const cases = (name: string) => contract.derivations.find((derivation) => derivation.name === name)?.cases ?? [];
  assert.equal(cases("language-of").length, 4);
  for (const { inputs, output } of cases("language-of")) assert.equal(languageOf(v.parse(LinterFileNameSchema, inputs["file-name"])), output, String(inputs["file-name"]));
  assert.equal(cases("has-gen-marker").length, 6);
  for (const { inputs, output } of cases("has-gen-marker")) assert.equal(hasGenMarker(v.parse(LinterFileNameSchema, inputs["file-name"])), output, String(inputs["file-name"]));
  assert.equal(cases("find-comments").length, 9);
  for (const { inputs, output } of cases("find-comments")) {
    const found = findComments(v.parse(LinterSourceSchema, inputs.source), v.parse(LinterLanguageSchema, inputs.language)).map((item) =>
      Object.fromEntries(Object.entries(item as Record<string, number>).map(([key, value]) => [key, BigInt(value)])),
    );
    assert.deepEqual(found, output, String(inputs.source));
  }
});

test("the linter runs each verdict through the boundary built from its contract", () => {
  assert.throws(() => lintComments(7 as unknown as string, ""), /urn:domain:urnforge:linter:shape:file-name/);
});
