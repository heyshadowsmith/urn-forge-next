import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const root = fileURLToPath(new URL("../../", import.meta.url));

const fixed = async (filePath: string, source: string): Promise<string | undefined> => {
  const [result] = await new ESLint({ cwd: root, fix: true }).lintText(source, { filePath });
  return result?.output;
};

test("the fix removes each comment of a TypeScript file and keeps tokens apart", async () => {
  assert.equal(await fixed("x.ts", "export const a = 1/* One. */+2;\n// Two.\n"), "export const a = 1 +2;\n\n");
});

test("the fix removes each comment of a YAML file and leaves a block scalar alone", async () => {
  assert.equal(await fixed("x.yml", "# One.\na: 1 # Two.\nb: |\n  # three\n"), "\na: 1 \nb: |\n  # three\n");
});
