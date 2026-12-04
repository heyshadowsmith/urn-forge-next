import { SURFACES, type RiskMap, type Surface } from "./config.ts";
import { gitignoreMatcher, type Matcher } from "./globs.ts";
import { followImports } from "./instructions.ts";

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
  const tiers: { tier: number; match: Matcher }[] = Object.entries(map.tiers)
    .map(([tier, globs]) => ({ tier: Number(tier), match: gitignoreMatcher(globs ?? []) }))
    .sort((a, b) => b.tier - a.tier);
  const irreversible = gitignoreMatcher(map.irreversible_paths ?? []);
  const canary = gitignoreMatcher(map.detection.canary_services ?? []);
  return {
    surface(path) {
      for (const { surface, match } of surfaces) {
        if (surface === "instruction" ? instructions.has(path) || match(path) : match(path)) return { surface, matched: true };
      }
      return { surface: map.defaults.surface, matched: false };
    },
    tier(path) {
      const hit = tiers.find((t) => t.match(path));
      return hit ? { tier: hit.tier, matched: true } : { tier: map.defaults.tier, matched: false };
    },
    irreversiblePath: irreversible,
    canary,
  };
};

const DESTRUCTIVE = [
  /\bDROP\b/i,
  /\bRENAME\b/i,
  /\bALTER\s+(?:TABLE\s+\S+\s+)?(?:ALTER\s+)?COLUMN\s+\S+\s+(?:SET\s+DATA\s+)?TYPE\b/i,
  /\bUPDATE\b/i,
  /\bDELETE\b/i,
];

export const destructiveSchema = (addedText: string[]): string[] => {
  const found: string[] = [];
  for (const line of addedText) {
    if (DESTRUCTIVE.some((pattern) => pattern.test(line))) found.push(line.trim());
    else if (/\bNOT\s+NULL\b/i.test(line) && !/\bDEFAULT\b/i.test(line) && /\b(?:ADD|ALTER)\b/i.test(line)) found.push(line.trim());
  }
  return found;
};

const ADDITIVE_SCHEMA = [
  /^\s*CREATE\s+TABLE\b/i,
  /^\s*ALTER\s+TABLE\s+\S+\s+ADD\s+(?:COLUMN\s+)?(?!.*\bNOT\s+NULL\b(?!.*\bDEFAULT\b))/i,
  /^\s*CREATE\s+(?:UNIQUE\s+)?INDEX\s+CONCURRENTLY\b/i,
];

export const additiveSchema = (headText: string): boolean => {
  const statements = headText
    .replace(/--.*$/gm, "")
    .split(";")
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return statements.every((statement) => ADDITIVE_SCHEMA.some((pattern) => pattern.test(statement)));
};
