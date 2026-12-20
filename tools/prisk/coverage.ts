import * as v from "valibot";
import * as prisk from "./prisk.generated.ts";
import { Decimal } from "./runtime.ts";

export type Coverage = Map<string, Map<number, number>>;

const number = (value: Decimal): number => Number(value.toString());

export const parseLcov = (text: string, root: string): Coverage =>
  new Map(prisk.parseLcov(v.parse(prisk.LcovTextSchema, { text, root })).map(({ path, lines }) => [path, new Map(lines.map(({ line, hits }) => [number(line), number(hits)]))]));

const decimal = (value: number): Decimal => Decimal.of(String(value));

export const diffCoverage = (coverage: Coverage, path: string, addedLines: number[]): number | undefined => {
  const files = [...coverage.entries()].map(([file, lines]) => ({ path: file, lines: [...lines.entries()].map(([line, hits]) => ({ line: decimal(line), hits: decimal(hits) })) }));
  const { measured, percent } = prisk.diffCoverage(v.parse(prisk.CoverageQuerySchema, { coverage: files, path, added: addedLines.map(decimal) }));
  return measured ? number(percent) : undefined;
};
