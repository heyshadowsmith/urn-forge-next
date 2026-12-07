import type { DetectFormat } from "./parser.core.gen.ts";

const SUFFIXES = [
  [".domain-contract.yaml", "yaml"],
  [".domain-contract.json", "json"],
] as const;

export const detectFormat: DetectFormat = (fileName) => SUFFIXES.find(([suffix]) => fileName.endsWith(suffix))?.[1] ?? "";
