import ts from "typescript";
import type { FindComments, HasGenMarker } from "./linter.core.gen.ts";

const GEN = /^[^.]+(\.[^.]+)*[._]gen(\.[^.]+)+$/;

export const hasGenMarker: HasGenMarker = (fileName) => GEN.test(fileName.slice(fileName.lastIndexOf("/") + 1));

export const findComments: FindComments = (source) => {
  const file = ts.createSourceFile("source.ts", source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  const starts = new Set<number>();
  const visit = (node: ts.Node): void => {
    for (const range of [...(ts.getLeadingCommentRanges(source, node.getFullStart()) ?? []), ...(ts.getTrailingCommentRanges(source, node.getEnd()) ?? [])]) starts.add(range.pos);
    for (const child of node.getChildren(file)) visit(child);
  };
  visit(file);
  return [...starts]
    .sort((a, b) => a - b)
    .map((position) => {
      const { line, character } = file.getLineAndCharacterOfPosition(position);
      return { line: line + 1, column: character + 1 };
    });
};
