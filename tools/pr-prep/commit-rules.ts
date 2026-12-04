import { commitType } from "../pr-summary/summarize.ts";

export const MARKDOWN_TYPES = ["docs", "instruction"];

export const markdownInCodeCommit = (subject: string, paths: string[]): string[] =>
  MARKDOWN_TYPES.includes(commitType(subject))
    ? []
    : paths.filter((path) => path.toLowerCase().endsWith(".md")).sort();
