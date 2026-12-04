import { parse } from "yaml";

export type Registry = Map<string, boolean>;

export const parseRegistry = (text: string | undefined): Registry => {
  const registry: Registry = new Map();
  if (text === undefined) return registry;
  let data: unknown;
  try {
    data = parse(text);
  } catch {
    return registry;
  }
  if (data === null || typeof data !== "object") return registry;
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    const fallback = value !== null && typeof value === "object" ? (value as Record<string, unknown>).default : value;
    registry.set(key, fallback === true || fallback === "on" || fallback === "true");
  }
  return registry;
};

export const flagFlips = (base: Registry, head: Registry): string[] =>
  [...head.entries()].filter(([key, on]) => on && base.get(key) === false).map(([key]) => key).sort();

export const removedFlags = (base: Registry, head: Registry): string[] =>
  [...base.keys()].filter((key) => !head.has(key)).sort();

export const onlyValuesChanged = (base: Registry, head: Registry): boolean =>
  base.size === head.size && [...base.keys()].every((key) => head.has(key));
