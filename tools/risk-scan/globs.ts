import picomatch from "picomatch";
import * as v from "valibot";
import * as riskScan from "./risk-scan.generated.ts";

export type Matcher = (path: string) => boolean;

export const gitignoreMatcher = (patterns: readonly string[]): Matcher => {
  const rules = patterns.map((pattern) => {
    const { negated, glob } = riskScan.globRule(v.parse(riskScan.PatternTextSchema, { pattern }));
    const exact = picomatch(glob, { dot: true });
    const inside = picomatch(`${glob}/**`, { dot: true });
    return { negated, test: (path: string) => exact(path) || inside(path) };
  });
  return (path: string) => riskScan.globsMatch(v.parse(riskScan.HitsInputSchema, { hits: rules.map(({ negated, test }) => ({ negated, hit: test(path) })) }));
};
