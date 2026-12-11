import assert from "node:assert/strict";
import { test } from "node:test";
import { Linter, type Rule } from "eslint";
import tseslint from "typescript-eslint";
import * as v from "valibot";
import * as yamlParser from "yaml-eslint-parser";
import { lintComments } from "./comments.ts";
import { FileNameTextSchema, FileSchema, findComments, hasComments, hasGenMarker, languageOf, lint, SourceTextSchema } from "./no-comments.gen.ts";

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


const named = (name: string) => v.parse(FileNameTextSchema, { "file-name": name });
const file = (name: string, source: string) => v.parse(FileSchema, { "file-name": name, source });
const plain = (found: unknown) => JSON.parse(JSON.stringify(found)) as unknown;

test("language-of gives yaml for a name that ends with .yml or .yaml, and typescript otherwise", () => {
  const cases: [string, string][] = [["invoice.ts", "typescript"], ["eslint.config.mjs", "typescript"], [".github/workflows/ci.yml", "yaml"], ["invoice.domain-contract.yaml", "yaml"], ["a.yaml.ts", "typescript"]];
  for (const [name, language] of cases) assert.equal(languageOf(named(name)), language, name);
});

test("has-gen-marker is true when the last part of the name has .gen. or _gen. after at least one other character", () => {
  const cases: [string, boolean][] = [["invoice.gen.ts", true], ["src/invoice.core.gen.ts", true], ["invoice_gen.go", true], ["invoice.ts", false], ["invoice.generated.ts", false], ["gen/invoice.ts", false], ["a.gen/b.ts", false], [".gen.ts", false], ["_gen.ts", false]];
  for (const [name, expected] of cases) assert.equal(hasGenMarker(named(name)), expected, name);
});

test("find-comments gives each comment except a shebang, in the order of the source, and never a string, a regular expression or a block scalar", () => {
  const cases: [string, "typescript" | "yaml", unknown[]][] = [
    ["const a = 1;\n", "typescript", []],
    ["// One.\nconst a = 1;\n", "typescript", [{ line: "1", column: "1", start: "0", end: "7" }]],
    ["const a = 1; /* Two. */\n", "typescript", [{ line: "1", column: "14", start: "13", end: "23" }]],
    ["/**\n * Three.\n */\nexport const b = 2;\n", "typescript", [{ line: "1", column: "1", start: "0", end: "17" }]],
    ["#!/usr/bin/env node\nconst a = 1;\n", "typescript", []],
    ["const s = '// not a comment';\nconst r = /\\/\\*x/;\n", "typescript", []],
    ["# One.\na: 1\n", "yaml", [{ line: "1", column: "1", start: "0", end: "6" }]],
    ["a: 1 # Two.\nb: [1, 2] # Three.\n", "yaml", [{ line: "1", column: "6", start: "5", end: "11" }, { line: "2", column: "11", start: "22", end: "30" }]],
    ["a: '# not a comment'\nb: |\n  # not a comment\n", "yaml", []],
  ];
  for (const [source, language, expected] of cases) assert.deepEqual(plain(findComments(v.parse(SourceTextSchema, { source, language }))), expected, source);
});

test("lint skips a generated file, flags a file with comments, and passes a file with none", () => {
  assert.deepEqual(lint(file("invoice.gen.ts", "// One.\n")), { output: "skipped" });
  assert.deepEqual(plain(lint(file("a.ts", "// One.\nconst a = 1;\n"))), { output: "flagged", value: [{ line: "1", column: "1", start: "0", end: "7" }] });
  assert.deepEqual(lint(file("a.ts", "const a = 1;\n")), { output: "clean" });
  assert.equal(hasComments(file("ci.yml", "# One.\n")), true);
  assert.equal(hasComments(file("ci.yml", "a: 1\n")), false);
});

test("the language of a source must be typescript or yaml", () => {
  assert.throws(() => v.parse(SourceTextSchema, { source: "", language: "go" }), /Must be one of/);
});

test("the linter runs each file through the boundary built from its contract", () => {
  assert.throws(() => lintComments(7 as unknown as string, ""), (error: unknown) => error instanceof v.ValiError && error.issues[0]?.path?.[0]?.key === "file-name");
});
