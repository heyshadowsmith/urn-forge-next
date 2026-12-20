import * as v from "valibot";
import { Decimal } from "./runtime.ts";
import { SURFACES, type RiskMap, type Surface } from "./config.ts";
import { gitignoreMatcher, type Matcher } from "./globs.ts";
import { followImports } from "./instructions.ts";
import * as prisk from "./prisk.generated.ts";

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
    match: gitignoreMatcher(map.surfaces[surface] ?? []),
  }));
  const instructionRoots = gitignoreMatcher(map.surfaces.instruction ?? []);
  const instructions = new Set(
    map.instruction_imports ? followImports(headPaths, instructionRoots, readHead) : headPaths.filter(instructionRoots),
  );
  const tiers: { tier: number; match: Matcher }[] = Object.entries(map.tiers).map(([tier, globs]) => ({ tier: Number(tier), match: gitignoreMatcher(globs ?? []) }));
  const irreversible = gitignoreMatcher(map.irreversible_paths ?? []);
  const canary = gitignoreMatcher(map.detection.canary_services ?? []);
  return {
    surface(path) {
      const matched = Object.fromEntries(surfaces.map(({ surface, match }) => [surface, surface === "instruction" ? instructions.has(path) || match(path) : match(path)]));
      const pick = prisk.pickSurface(v.parse(prisk.SurfaceHitsSchema, { matched, fallback: map.defaults.surface }));
      return { surface: pick.surface as Surface, matched: pick.matched };
    },
    tier(path) {
      const facts = { tiers: tiers.map(({ tier, match }) => ({ tier: Decimal.of(String(tier)), matched: match(path) })), fallback: Decimal.of(String(map.defaults.tier)) };
      const pick = prisk.pickTier(v.parse(prisk.TierFactsSchema, facts));
      return { tier: Number(pick.tier.toString()), matched: pick.matched };
    },
    irreversiblePath: irreversible,
    canary,
  };
};

export const destructiveSchema = (addedText: string[]): string[] => [...prisk.destructiveSchema(v.parse(prisk.SqlLinesSchema, { lines: addedText }))];

export const additiveSchema = (headText: string): boolean => prisk.additiveSchema(v.parse(prisk.SqlTextSchema, { text: headText }));
