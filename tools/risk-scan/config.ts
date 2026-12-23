import * as v from "valibot";
import { parse } from "yaml";
import { listProblems, swapKeys } from "../docs-check/keys.ts";
import * as riskScan from "./risk-scan.generated.ts";
import { parse as parseSettings } from "./runtime.ts";

export const SURFACES = ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"] as const;
export type Surface = (typeof SURFACES)[number];
export type Band = "auto" | "review" | "elevated" | "blocked";
export type Rollout = "shadow" | "hygiene" | "bands" | "auto";
export type RiskMap = riskScan.RiskMap;

export class ConfigError extends Error {}

export const parseRiskMap = (text: string): RiskMap => {
  let data: unknown;
  try {
    data = parse(text);
  } catch (error) {
    throw new ConfigError(`risk-map.yml is not valid YAML: ${(error as Error).message}`);
  }
  const read = parseSettings(riskScan.RiskMapSchema, swapKeys(data));
  if (!read.ok) throw new ConfigError(`risk-map.yml fails its schema: ${listProblems(read.issues)}`);
  const [unreadable] = riskScan.unreadablePatterns(v.parse(riskScan.PatternListSchema, { patterns: read.value.occurrence["concurrency-patterns"] }));
  if (unreadable !== undefined) throw new ConfigError(`risk-map.yml has an invalid concurrency pattern: ${unreadable}`);
  return read.value;
};

export const rollout = (map: RiskMap): Rollout => (map.rollout ?? "shadow") as Rollout;
