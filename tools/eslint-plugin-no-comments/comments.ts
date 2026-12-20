import * as v from "valibot";
import { FileSchema, lint } from "./no-comments.generated.ts";

export interface CommentPosition {
  line: number;
  column: number;
  start: number;
  end: number;
}

export const lintComments = (fileName: string, source: string): CommentPosition[] => {
  const verdict = lint(v.parse(FileSchema, { "file-name": fileName, source }));
  if (verdict.output !== "flagged") return [];
  return verdict.value.map(({ line, column, start, end }) => ({ line: Number(line), column: Number(column), start: Number(start), end: Number(end) }));
};
