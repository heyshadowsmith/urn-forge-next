import { Ajv } from "ajv";
import { parse } from "yaml";
import schema from "./schema.json" with { type: "json" };

export const SURFACES = ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"] as const;
export type Surface = (typeof SURFACES)[number];
export const BANDS = ["auto", "review", "elevated", "blocked"] as const;
export type Band = (typeof BANDS)[number];
export type Rollout = "shadow" | "hygiene" | "bands" | "auto";

export interface RiskMap {
  version: 1;
  rollout?: Rollout;
  defaults: { surface: Surface; tier: number };
  surfaces: Partial<Record<Surface, string[]>>;
  instruction_imports?: boolean;
  tiers: Partial<Record<string, string[]>>;
  irreversible_paths?: string[];
  occurrence: {
    logic_lines: { o3_max: number; o4_max: number };
    complexity_delta: { o3_max: number; o4_max: number };
    hotspot: { lookback_days: number; o4_incidents: number; o5_incidents: number };
    concurrency_patterns: string[];
  };
  detection: {
    coverage_report: string;
    d2_min_coverage: number;
    d3_min_coverage: number;
    flags?: { registry: string };
    canary_services?: string[];
  };
  bands: Record<Band, [number, number]>;
  split: { dilution_share: number; dilution_min_lines: number };
}

export class ConfigError extends Error {}

const validate = new Ajv({ allErrors: true }).compile(schema);

export const parseRiskMap = (text: string): RiskMap => {
  let data: unknown;
  try {
    data = parse(text);
  } catch (error) {
    throw new ConfigError(`risk-map.yml is not valid YAML: ${(error as Error).message}`);
  }
  if (!validate(data)) {
    const problems = (validate.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message}`).join("; ");
    throw new ConfigError(`risk-map.yml fails its schema: ${problems}`);
  }
  const map = data as RiskMap;
  for (const pattern of map.occurrence.concurrency_patterns) {
    try {
      new RegExp(pattern);
    } catch {
      throw new ConfigError(`risk-map.yml has an invalid concurrency pattern: ${pattern}`);
    }
  }
  return map;
};

export const rollout = (map: RiskMap): Rollout => map.rollout ?? "shadow";
