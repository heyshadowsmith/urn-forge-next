import * as v from "valibot";
import { parse } from "yaml";
import * as prisk from "./prisk.generated.ts";

export type Registry = Map<string, boolean>;

const read = (entries: { key: string; json: string }[]): Registry =>
  new Map(prisk.readRegistry(v.parse(prisk.RegistryTextSchema, { entries })).map(({ key, on }) => [key, on]));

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

const pair = (base: Registry, head: Registry) => v.parse(prisk.RegistryPairSchema, { base: flags(base), head: flags(head) });

export const flagFlips = (base: Registry, head: Registry): string[] => [...prisk.flagFlips(pair(base, head))];

export const removedFlags = (base: Registry, head: Registry): string[] => [...prisk.removedFlags(pair(base, head))];

export const onlyValuesChanged = (base: Registry, head: Registry): boolean => prisk.onlyValuesChanged(pair(base, head));
