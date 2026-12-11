import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { commitType, markdownInCodeCommit } from "./commit-rules.ts";
import { CommitFilesSchema, commitType as commitTypeOf, isTyped, markdownInCodeCommit as markdownIn, SubjectTextSchema } from "./pr-prep.gen.ts";

const subject = (text: string) => v.parse(SubjectTextSchema, { subject: text });

test("is-typed is true for a subject that starts with a type, an optional scope, an optional ! and a colon", () => {
  const cases: [string, boolean][] = [["feat: add a rule", true], ["fix(lint)!: stop a crash", true], ["Merge pull request #1", false], ["feat add", false], [": no type", false]];
  for (const [text, expected] of cases) assert.equal(isTyped(subject(text)), expected, text);
});

test("commit-type gives the type of a typed subject, and no value for any other subject", () => {
  assert.deepEqual(commitTypeOf(subject("feat: add a rule")), { output: "typed", value: "feat" });
  assert.deepEqual(commitTypeOf(subject("fix(lint)!: stop a crash")), { output: "typed", value: "fix" });
  assert.deepEqual(commitTypeOf(subject("Merge pull request #1")), { output: "untyped" });
});

test("markdown-in-code-commit keeps the paths that end with .md in any case, in their order, for a commit that is not docs or instruction", () => {
  const files = (text: string, paths: string[]) => [...markdownIn(v.parse(CommitFilesSchema, { subject: text, paths }))];
  assert.deepEqual(files("feat: add a rule", ["a.ts", "README.md"]), ["README.md"]);
  assert.deepEqual(files("feat: add a rule", ["a.ts", "docs/Guide.MD", "b.md"]), ["docs/Guide.MD", "b.md"]);
  assert.deepEqual(files("feat: add a rule", ["a.ts"]), []);
  assert.deepEqual(files("docs: explain", ["README.md"]), []);
  assert.deepEqual(files("docs(x)!: explain", ["README.md"]), []);
  assert.deepEqual(files("instruction: steer", ["AGENTS.md"]), []);
  assert.deepEqual(files("Merge pull request #1", ["README.md"]), ["README.md"]);
});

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
