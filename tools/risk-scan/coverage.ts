import * as v from "valibot";
import * as riskScan from "./risk-scan.generated.ts";
import { Decimal } from "./runtime.ts";

export type Coverage = Map<string, Map<number, number>>;

const number = (value: Decimal): number => Number(value.toString());

export const parseLcov = (text: string, root: string): Coverage =>
  new Map(riskScan.parseLcov(v.parse(riskScan.LcovTextSchema, { text, root })).map(({ path, lines }) => [path, new Map(lines.map(({ line, hits }) => [number(line), number(hits)]))]));

const decimal = (value: number): Decimal => Decimal.of(String(value));

export const diffCoverage = (coverage: Coverage, path: string, addedLines: number[]): number | undefined => {
  const files = [...coverage.entries()].map(([file, lines]) => ({ path: file, lines: [...lines.entries()].map(([line, hits]) => ({ line: decimal(line), hits: decimal(hits) })) }));
  const { measured, percent } = riskScan.diffCoverage(v.parse(riskScan.CoverageQuerySchema, { coverage: files, path, added: addedLines.map(decimal) }));
  return measured ? number(percent) : undefined;
};
