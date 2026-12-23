import * as v from "valibot";
import * as docs from "./docs-check.generated.ts";
import { swapKeys } from "./keys.ts";
import type { Report } from "./run.ts";
import { Decimal } from "./runtime.ts";

export const MARKER = "<!-- docs-check -->";

export const serialize = (report: Report): string => `${JSON.stringify(report, null, 2)}\n`;

export const readReport = (text: string): docs.Report => {
  const { base, ...report } = JSON.parse(text) as { base?: string | null };
  return v.parse(docs.ReportSchema, swapKeys(base === null ? report : { ...report, base }));
};

export const statusOf = (mode: string, problems: number, labels: string[]): docs.PrStatus =>
  docs.prStatus(v.parse(docs.StatusFactsSchema, { mode, problems: Decimal.of(String(problems)), labels }));

export const comment = (report: Report): string =>
  docs.docsComment(
    v.parse(docs.CommentFactsSchema, {
      mode: report.mode,
      failures: report.failures.map((failure) => ({ ...failure, ...(failure.line === undefined ? {} : { line: Decimal.of(String(failure.line)) }) })),
    }),
  );
