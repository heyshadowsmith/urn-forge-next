import type { CommitRulesPaths, CommitRulesSubject } from "./commit-rules.gen.ts";

/**
 * Returns the word before an optional scope, an optional ! and the colon at the start of the subject, or untyped when the subject does not start that way.
 *
 * @domainIntent Reads the type the same way for the commit rules and the pull request summary.
 * @see urn:domain:urnforge:commit-rules:derivation:commit-type-of
 */
export type CommitTypeOf = (subject: CommitRulesSubject) => string;

/**
 * Returns no paths for a docs or instruction commit, and otherwise the paths that end with .md in any case, sorted.
 *
 * @domainIntent Finds the Markdown that belongs in its own commit.
 * @see urn:domain:urnforge:commit-rules:derivation:markdown-in-code-commit
 */
export type MarkdownInCodeCommit = (subject: CommitRulesSubject, paths: CommitRulesPaths) => readonly unknown[];
