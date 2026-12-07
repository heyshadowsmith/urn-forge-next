import * as v from "valibot";
import { findComments, hasGenMarker } from "./linter.core.ts";
import { LinterFileNameSchema, LinterSourceSchema, parseLinter } from "./linter.gen.ts";

export interface CommentPosition {
  line: number;
  column: number;
}

export const lintComments = (fileName: string, source: string): CommentPosition[] => {
  const generated = hasGenMarker(v.parse(LinterFileNameSchema, fileName));
  const found = generated ? [] : findComments(v.parse(LinterSourceSchema, source));
  const verdict = parseLinter({
    "file-name": fileName,
    source,
    generated,
    status: generated ? "skipped" : found.length > 0 ? "flagged" : "clean",
    findings: found,
    "finding-count": BigInt(found.length),
  });
  return (verdict.findings ?? []).map(({ line, column }) => ({ line: Number(line), column: Number(column) }));
};
