import ts from "typescript";
import { Parser } from "yaml";
import { lastCall } from "./last-call.ts";
import { cast, Decimal } from "./runtime.ts";
import { type Findings, FindingsSchema, findComments, type NoCommentsCore, languageOf } from "./no-comments.gen.ts";

const typeScriptComments = (source: string): [number, number][] => {
  const file = ts.createSourceFile("source.ts", source, ts.ScriptTarget.Latest);
  const ranges = new Map<number, number>();
  const visit = (node: ts.Node): void => {
    for (const range of [...(ts.getLeadingCommentRanges(source, node.getFullStart()) ?? []), ...(ts.getTrailingCommentRanges(source, node.getEnd()) ?? [])]) ranges.set(range.pos, range.end);
    for (const child of node.getChildren(file)) visit(child);
  };
  visit(file);
  return [...ranges];
};

const yamlComments = (source: string): [number, number][] => {
  const ranges = new Map<number, number>();
  const visit = (node: unknown): void => {
    if (typeof node !== "object" || node === null) return;
    const token = node as { type?: unknown; offset?: unknown; source?: unknown };
    if (token.type === "comment" && typeof token.offset === "number" && typeof token.source === "string") ranges.set(token.offset, token.offset + token.source.length);
    for (const value of Object.values(node)) visit(value);
  };
  for (const token of new Parser().parse(source)) visit(token);
  return [...ranges];
};

const comments = (source: string, language: string): Findings => {
  const lineStarts = [0, ...[...source.matchAll(/\n/g)].map((match) => match.index + 1)];
  const found = (language === "yaml" ? yamlComments(source) : typeScriptComments(source))
    .sort(([a], [b]) => a - b)
    .map(([start, end]) => {
      const line = lineStarts.findLastIndex((lineStart) => lineStart <= start);
      return { line: Decimal.of(String(line + 1)), column: Decimal.of(String(start - lineStarts[line]! + 1)), start: Decimal.of(String(start)), end: Decimal.of(String(end)) };
    });
  return cast(FindingsSchema, found, "urn:urn-smith-tools:no-comments:operation:find-comments");
};

const cached = lastCall(comments);

export const core: NoCommentsCore = {
  findComments: ({ source, language }) => cached(source, language),
  lint: {
    flagged: ({ "file-name": fileName, source }) => findComments({ source, language: languageOf({ "file-name": fileName }) }),
  },
};
