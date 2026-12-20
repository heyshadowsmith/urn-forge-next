import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { checksOfCommit, commitType, markdownInCodeCommit } from "./commit-rules.ts";

test("code commits may not change Markdown, and the list is sorted", () => {
  assert.deepEqual(markdownInCodeCommit("feat: add a rule", ["a.ts", "README.md"]), ["README.md"]);
  assert.deepEqual(markdownInCodeCommit("feat: add a rule", ["a.ts", "docs/Guide.MD", "b.md"]), ["b.md", "docs/Guide.MD"]);
  assert.deepEqual(markdownInCodeCommit("feat: add a rule", ["a.ts"]), []);
});

test("docs and instruction commits may change Markdown", () => {
  assert.deepEqual(markdownInCodeCommit("docs: explain", ["README.md"]), []);
  assert.deepEqual(markdownInCodeCommit("instruction: steer", ["AGENTS.md"]), []);
});

test("commit types come from Conventional Commits subjects", () => {
  assert.equal(commitType("feat!: x"), "feat");
  assert.equal(commitType("no type"), "untyped");
});

test("each input runs through the boundary built from the pr-prep contract", () => {
  const at = (key: string) => (error: unknown) => error instanceof v.ValiError && error.issues[0]?.path?.[0]?.key === key;
  assert.throws(() => markdownInCodeCommit("feat: x", [7 as unknown as string]), at("paths"));
  assert.throws(() => commitType(7 as unknown as string), at("subject"));
});

test("a commit that changes only Markdown runs the lint of Markdown and the build of the sites, and any other commit runs every script", () => {
  assert.deepEqual(checksOfCommit(["README.md", "docs/Guide.MD"]), ["lint:markdown", "lint:prose", "build:sites"]);
  assert.deepEqual(checksOfCommit(["README.md", "a.ts"]), ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"]);
  assert.throws(() => checksOfCommit([7 as unknown as string]), (error: unknown) => error instanceof v.ValiError);
});
