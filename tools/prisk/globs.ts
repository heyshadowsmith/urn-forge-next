import picomatch from "picomatch";
import * as v from "valibot";
import * as prisk from "./prisk.generated.ts";

export type Matcher = (path: string) => boolean;

export const gitignoreMatcher = (patterns: string[]): Matcher => {
  const rules = patterns.map((pattern) => {
    const { negated, glob } = prisk.globRule(v.parse(prisk.PatternTextSchema, { pattern }));
    const exact = picomatch(glob, { dot: true });
    const inside = picomatch(`${glob}/**`, { dot: true });
    return { negated, test: (path: string) => exact(path) || inside(path) };
  });
  return (path: string) => prisk.globsMatch(v.parse(prisk.HitsInputSchema, { hits: rules.map(({ negated, test }) => ({ negated, hit: test(path) })) }));
};
