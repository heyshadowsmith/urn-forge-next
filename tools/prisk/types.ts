import type { Band, Surface } from "./config.ts";
import type { Effect } from "./message.ts";

export type Verdict = "invalid" | "split" | "blocked" | "elevated" | "review" | "auto";
export type Verification = "mechanical" | "test-backed" | "verified" | "unverified" | null;

export interface Unit {
  path: string;
  old_path?: string;
  status: "A" | "M" | "D" | "R";
  surface: Surface;
  tier: number;
  effect: Effect;
  reversible: boolean;
  companion: boolean;
  logic_lines: number;
  complexity_delta: number;
  hotspot_incidents: number;
  diff_coverage: number | null;
  rollout_control: boolean;
  verification: Verification;
  S: number;
  O: number;
  D: number;
  rpn: number;
  band: Band;
  reasons: string[];
  commits: string[];
}

export interface Failure {
  check: string;
  rule: string;
  message: string;
  path?: string;
  commit?: string;
}

export interface SplitGroup {
  step: string;
  effect: Effect;
  risk: number;
  band: Band;
  paths: string[];
  commits: string[];
}

export interface SplitPlan {
  strategy: "cherry-pick" | "file-level";
  groups: SplitGroup[];
  manual: string[];
  commands: string[];
}

export interface Report {
  schema_version: 1;
  rollout: "shadow" | "hygiene" | "bands" | "auto";
  base: string;
  head: string;
  verdict: Verdict;
  risk: number;
  band: Band;
  overrides: string[];
  units: Unit[];
  unmatched: string[];
  invalid: Failure[];
  homogeneity: { failed: string[]; effects: Effect[]; top_band_share?: number };
  atomicity: { failed: string[] };
  rollback_missing: boolean;
  split_plan: SplitPlan | null;
}

export interface SchemaAdapter {
  migrationChecks(input: { path: string; base: string | undefined; head: string | undefined }): boolean;
}

export interface ContractAdapter {
  breakingChanges(input: { path: string; base: string | undefined; head: string | undefined }): number;
}

export interface Adapters {
  schema?: SchemaAdapter;
  contract?: ContractAdapter;
}
