import * as v from "valibot";
import type { Change, Line } from "./diff.ts";
import * as riskScan from "./risk-scan.generated.ts";
import { Decimal } from "./runtime.ts";
import { codeLines, isScript } from "./ts-analysis.ts";

const safeCodeLines = (path: string, source: string | undefined): number[] | undefined => {
  if (!isScript(path) || source === undefined) return undefined;
  try {
    return [...codeLines(path, source)];
  } catch {
    return undefined;
  }
};

const numbers = (lines: number[]): Decimal[] => lines.map((line) => Decimal.of(String(line)));

const contract = (lines: Line[]) => lines.map(({ number, text }) => ({ number: Decimal.of(String(number)), text }));

const plain = (lines: riskScan.Lines): Line[] => lines.map(({ number, text }) => ({ number: Number(number.toString()), text }));

export interface LogicLines {
  added: Line[];
  deleted: Line[];
  count: number;
}

export const logicLines = (change: Change): LogicLines => {
  const addedCode = safeCodeLines(change.path, change.head);
  const deletedCode = safeCodeLines(change.oldPath, change.base);
  const input = {
    path: change.path,
    "old-path": change.oldPath,
    added: contract(change.added),
    deleted: contract(change.deleted),
    ...(addedCode === undefined ? {} : { "added-code": numbers(addedCode) }),
    ...(deletedCode === undefined ? {} : { "deleted-code": numbers(deletedCode) }),
  };
  const result = riskScan.logicLines(v.parse(riskScan.LogicInputSchema, input));
  return { added: plain(result.added), deleted: plain(result.deleted), count: Number(result.count.toString()) };
};
