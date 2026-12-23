import * as v from "valibot";
import { Decimal } from "./runtime.ts";
import { SURFACES, type RiskMap, type Surface } from "./config.ts";
import { gitignoreMatcher, type Matcher } from "./globs.ts";
import { followImports } from "./instructions.ts";
import * as riskScan from "./risk-scan.generated.ts";

export interface Classifier {
  surface(path: string): { surface: Surface; matched: boolean };
  tier(path: string): { tier: number; matched: boolean };
  irreversiblePath(path: string): boolean;
  canary(path: string): boolean;
}

export const classifier = (
  map: RiskMap,
  headPaths: string[],
  readHead: (path: string) => string | undefined,
): Classifier => {
  const surfaces = SURFACES.map((surface) => ({
    surface,
    match: gitignoreMatcher([...(map.surfaces[surface] ?? [])]),
  }));
  const instructionRoots = gitignoreMatcher([...(map.surfaces.instruction ?? [])]);
  const instructions = new Set(
    map["instruction-imports"] ? followImports(headPaths, instructionRoots, readHead) : headPaths.filter(instructionRoots),
  );
  const tiers: { tier: number; match: Matcher }[] = Object.entries(map.tiers).map(([tier, globs]) => ({ tier: Number(tier), match: gitignoreMatcher([...globs]) }));
  const irreversible = gitignoreMatcher([...(map["irreversible-paths"] ?? [])]);
  const canary = gitignoreMatcher([...(map.detection["canary-services"] ?? [])]);
  return {
    surface(path) {
      const matched = Object.fromEntries(surfaces.map(({ surface, match }) => [surface, surface === "instruction" ? instructions.has(path) || match(path) : match(path)]));
      const pick = riskScan.pickSurface(v.parse(riskScan.SurfaceHitsSchema, { matched, fallback: map.defaults.surface }));
      return { surface: pick.surface as Surface, matched: pick.matched };
    },
    tier(path) {
      const facts = { tiers: tiers.map(({ tier, match }) => ({ tier: Decimal.of(String(tier)), matched: match(path) })), fallback: map.defaults.tier };
      const pick = riskScan.pickTier(v.parse(riskScan.TierFactsSchema, facts));
      return { tier: Number(pick.tier.toString()), matched: pick.matched };
    },
    irreversiblePath: irreversible,
    canary,
  };
};

export const destructiveSchema = (addedText: string[]): string[] => [...riskScan.destructiveSchema(v.parse(riskScan.SqlLinesSchema, { lines: addedText }))];

export const additiveSchema = (headText: string): boolean => riskScan.additiveSchema(v.parse(riskScan.SqlTextSchema, { text: headText }));
