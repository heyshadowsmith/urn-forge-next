import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const root = fileURLToPath(new URL("../../", import.meta.url));
const source = "/**\n * The total of an invoice, in cents.\n */\nexport type TotalCents = number;\n";

const ruleIds = async (filePath: string): Promise<(string | null)[]> => {
  const [result] = await new ESLint({ cwd: root }).lintText(source, { filePath });
  return (result?.messages ?? []).map((message) => message.ruleId);
};

test("a doc comment passes in a generated file", async () => {
  assert.deepEqual(await ruleIds("x.generated.ts"), []);
  assert.deepEqual(await ruleIds("products/urn-smith/src/x_generated.ts"), []);
});

test("the same doc comment fails in a file an agent writes", async () => {
  assert.deepEqual(await ruleIds("x.ts"), ["local/no-comments"]);
  assert.deepEqual(await ruleIds("products/urn-smith/src/x.gen.ts"), ["local/no-comments"]);
});

test("a generated file still gets the other rules", async () => {
  const [result] = await new ESLint({ cwd: root }).lintText("const unused = 1;\n", { filePath: "x.generated.ts" });
  assert.deepEqual(result?.messages.map((message) => message.ruleId), ["@typescript-eslint/no-unused-vars"]);
});
