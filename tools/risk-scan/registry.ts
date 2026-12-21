import * as v from "valibot";
import { parse } from "yaml";
import * as riskScan from "./risk-scan.generated.ts";

export type Registry = Map<string, boolean>;

const read = (entries: { key: string; json: string }[]): Registry =>
  new Map(riskScan.readRegistry(v.parse(riskScan.RegistryTextSchema, { entries })).map(({ key, on }) => [key, on]));

export const parseRegistry = (text: string | undefined): Registry => {
  if (text === undefined) return new Map();
  let data: unknown;
  try {
    data = parse(text);
  } catch {
    return new Map();
  }
  if (data === null || typeof data !== "object") return new Map();
  return read(Object.entries(data as Record<string, unknown>).map(([key, value]) => ({ key, json: JSON.stringify(value ?? null) })));
};

const flags = (registry: Registry) => [...registry.entries()].map(([key, on]) => ({ key, on }));

const pair = (base: Registry, head: Registry) => v.parse(riskScan.RegistryPairSchema, { base: flags(base), head: flags(head) });

export const flagFlips = (base: Registry, head: Registry): string[] => [...riskScan.flagFlips(pair(base, head))];

export const removedFlags = (base: Registry, head: Registry): string[] => [...riskScan.removedFlags(pair(base, head))];

export const onlyValuesChanged = (base: Registry, head: Registry): boolean => riskScan.onlyValuesChanged(pair(base, head));
