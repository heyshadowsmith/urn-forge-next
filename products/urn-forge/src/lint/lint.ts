import * as v from "valibot";
import { findComments, hasGenMarker, languageOf } from "./linter.core.ts";
import { LinterFileNameSchema, LinterLanguageSchema, LinterSourceSchema, parseLinter } from "./linter.gen.ts";

export interface CommentPosition {
  line: number;
  column: number;
  start: number;
  end: number;
}

export const lintComments = (fileName: string, source: string): CommentPosition[] => {
  const name = v.parse(LinterFileNameSchema, fileName);
  const language = v.parse(LinterLanguageSchema, languageOf(name));
  const generated = hasGenMarker(name);
  const found = generated ? [] : findComments(v.parse(LinterSourceSchema, source), language);
  const verdict = parseLinter({
    "file-name": fileName,
    source,
    language,
    generated,
    status: generated ? "skipped" : found.length > 0 ? "flagged" : "clean",
    findings: found,
    "finding-count": BigInt(found.length),
  });
  return (verdict.findings ?? []).map(({ line, column, start, end }) => ({ line: Number(line), column: Number(column), start: Number(start), end: Number(end) }));
};
