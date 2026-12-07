import type { CommitTypeOf, MarkdownInCodeCommit } from "./commit-rules.core.gen.ts";

const MARKDOWN_TYPES = ["docs", "instruction"];

export const commitTypeOf: CommitTypeOf = (subject) => /^(\w+)(\([^)]*\))?!?:/.exec(subject)?.[1] ?? "untyped";

export const markdownInCodeCommit: MarkdownInCodeCommit = (subject, paths) =>
  MARKDOWN_TYPES.includes(commitTypeOf(subject)) ? [] : paths.filter((path) => path.toLowerCase().endsWith(".md")).sort();
