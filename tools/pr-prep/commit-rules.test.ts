import assert from "node:assert/strict";
import { test } from "node:test";
import { markdownInCodeCommit } from "./commit-rules.ts";

test("code commits may not change Markdown", () => {
  assert.deepEqual(markdownInCodeCommit("feat: add a rule", ["a.ts", "README.md"]), ["README.md"]);
  assert.deepEqual(markdownInCodeCommit("feat: add a rule", ["a.ts"]), []);
});

test("docs and instruction commits may change Markdown", () => {
  assert.deepEqual(markdownInCodeCommit("docs: explain", ["README.md"]), []);
  assert.deepEqual(markdownInCodeCommit("instruction: steer", ["CLAUDE.md"]), []);
});
