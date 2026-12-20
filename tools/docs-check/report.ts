import * as v from "valibot";
import * as docs from "./docs-check.generated.ts";
import { Decimal } from "./runtime.ts";
import type { Report } from "./run.ts";

export const MARKER = "<!-- docs-check -->";

export const serialize = (report: Report): string => `${JSON.stringify(report, null, 2)}\n`;

export const comment = (report: Report): string =>
  docs.docsComment(
    v.parse(docs.CommentFactsSchema, {
      rollout: report.rollout,
      failures: report.failures.map((failure) => ({ ...failure, ...(failure.line === undefined ? {} : { line: Decimal.of(String(failure.line)) }) })),
    }),
  );
