import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { checksOfFiles, commitType } from "./commit-rules.ts";

test("commit types come from Conventional Commits subjects", () => {
  assert.equal(commitType("feat!: x"), "feat");
  assert.equal(commitType("no type"), "untyped");
});

test("each input runs through the boundary built from the pr-prep contract", () => {
  const at = (key: string) => (error: unknown) => error instanceof v.ValiError && error.issues[0]?.path?.[0]?.key === key;
  assert.throws(() => checksOfFiles([7 as unknown as string]), at("paths"));
  assert.throws(() => commitType(7 as unknown as string), at("subject"));
});

test("a change of only Markdown runs the lint of Markdown and the build of the sites, and any other change runs every script", () => {
  assert.deepEqual(checksOfFiles(["README.md", "docs/Guide.MD"]), ["lint:markdown", "lint:prose", "build:sites"]);
  assert.deepEqual(checksOfFiles(["README.md", "a.ts"]), ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"]);
  assert.throws(() => checksOfFiles([7 as unknown as string]), (error: unknown) => error instanceof v.ValiError);
});
