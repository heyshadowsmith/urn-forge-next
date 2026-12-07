import ts from "typescript";
import { Parser } from "yaml";
import type { FindComments, HasGenMarker, LanguageOf } from "./linter.core.gen.ts";

const GEN = /^[^.]+(\.[^.]+)*[._]gen(\.[^.]+)+$/;

export const languageOf: LanguageOf = (fileName) => (/\.ya?ml$/.test(fileName) ? "yaml" : "typescript");

export const hasGenMarker: HasGenMarker = (fileName) => GEN.test(fileName.slice(fileName.lastIndexOf("/") + 1));

const typeScriptComments = (source: string): [number, number][] => {
  const file = ts.createSourceFile("source.ts", source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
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
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }
    if (typeof node !== "object" || node === null) return;
    const token = node as { type?: unknown; offset?: unknown; source?: unknown };
    if (token.type === "comment" && typeof token.offset === "number" && typeof token.source === "string") ranges.set(token.offset, token.offset + token.source.length);
    for (const value of Object.values(node)) visit(value);
  };
  for (const token of new Parser().parse(source)) visit(token);
  return [...ranges];
};

export const findComments: FindComments = (source, language) => {
  const lineStarts = [0, ...[...source.matchAll(/\n/g)].map((match) => match.index + 1)];
  return (language === "yaml" ? yamlComments(source) : typeScriptComments(source))
    .sort(([a], [b]) => a - b)
    .map(([start, end]) => {
      const line = lineStarts.findLastIndex((lineStart) => lineStart <= start);
      return { line: line + 1, column: start - (lineStarts[line] ?? 0) + 1, start, end };
    });
};
