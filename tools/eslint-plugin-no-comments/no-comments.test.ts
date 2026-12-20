import assert from "node:assert/strict";
import { test } from "node:test";
import { Linter, type Rule } from "eslint";
import tseslint from "typescript-eslint";
import * as v from "valibot";
import * as yamlParser from "yaml-eslint-parser";
import { lintComments } from "./comments.ts";

const INPUTS: Record<string, string> = {
  "line.ts": "export const a = 1;\n// One.\nexport const b = 2; // Two.\n",
  "block.ts": "export const a = /* One. */ 1;\n/* Two.\n   Three. */\nexport const b = 2;\n",
  "doc.ts": "/**\n * The total, in cents.\n */\nexport type TotalCents = number;\n",
  "shebang.ts": "#!/usr/bin/env node\nexport const a = 1;\n",
  "shebang-and-comment.ts": "#!/usr/bin/env node\n// One.\nexport const a = 1;\n",
  "strings.ts": "export const s = '// not a comment';\nexport const r = /\\/\\*x/u;\nexport const t = `/* ${s} */`;\n",
  "ci.yml": "# One.\non: [push] # Two.\njobs:\n  test:\n    run: |\n      echo '# not a comment'\n    # Three.\n    name: '# not a comment'\n",
  "invoice.generated.ts": "/**\n * The total, in cents.\n */\nexport type TotalCents = number;\n// One.\n",
};

const eslintComments = (name: string, source: string): { line: number; column: number; start: number; end: number }[] => {
  const found: { line: number; column: number; start: number; end: number }[] = [];
  const collect: Rule.RuleModule = {
    create: (context) => ({
      Program: () => {
        for (const comment of context.sourceCode.getAllComments()) {
          if ((comment.type as string) === "Shebang" || comment.range === undefined || comment.loc == null) continue;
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
  for (const [name, source] of Object.entries(INPUTS)) assert.deepEqual(lintComments(name, source), name.includes(".generated.") ? [] : eslintComments(name, source), name);
  assert.equal(lintComments("line.ts", INPUTS["line.ts"] ?? "").length, 2);
  assert.equal(lintComments("ci.yml", INPUTS["ci.yml"] ?? "").length, 3);
});


test("the linter runs each file through the boundary built from its contract", () => {
  assert.throws(() => lintComments(7 as unknown as string, ""), (error: unknown) => error instanceof v.ValiError && error.issues[0]?.path?.[0]?.key === "file-name");
});
