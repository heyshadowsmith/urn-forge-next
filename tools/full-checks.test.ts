import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("the switch is on for the generated code of each tool", () => {
  const tools = fileURLToPath(new URL(".", import.meta.url));
  const text = readFileSync(`${tools}full-checks.ts`, "utf8");
  const missing = readdirSync(tools).filter((tool) => existsSync(`${tools}${tool}/runtime.ts`) && !text.includes(`"./${tool}/runtime.ts"`));
  assert.deepEqual(missing, []);
});
