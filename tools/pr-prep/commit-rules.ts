import * as v from "valibot";
import { commitTypeOf, markdownInCodeCommit as markdownIn } from "./commit-rules.core.ts";
import { CommitRulesCommitTypeSchema, CommitRulesPathsSchema, CommitRulesSubjectSchema, parseCommitRules } from "./commit-rules.gen.ts";

export const commitType = (subject: string): string => v.parse(CommitRulesCommitTypeSchema, commitTypeOf(v.parse(CommitRulesSubjectSchema, subject)));

export const markdownInCodeCommit = (subject: string, paths: string[]): string[] => {
  const [text, files] = [v.parse(CommitRulesSubjectSchema, subject), v.parse(CommitRulesPathsSchema, paths)];
  const verdict = parseCommitRules({ subject: text, "commit-type": commitTypeOf(text), paths: files, "markdown-paths": markdownIn(text, files) });
  return [...(verdict["markdown-paths"] ?? [])];
};
