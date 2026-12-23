import { parse } from "yaml";
import { type DocsMap, DocsMapSchema } from "./docs-check.generated.ts";
import { listProblems, swapKeys } from "./keys.ts";
import { parse as parseSettings } from "./runtime.ts";

export type { DocsMap } from "./docs-check.generated.ts";

export class ConfigError extends Error {}

const withMode = (data: unknown): unknown => {
  if (typeof data !== "object" || data === null || !("rollout" in data) || "mode" in data) return data;
  const { rollout, ...rest } = data;
  return { ...rest, mode: rollout };
};

export const parseDocsMap = (text: string): DocsMap => {
  let data: unknown;
  try {
    data = parse(text);
  } catch (error) {
    throw new ConfigError(`docs-map.yml is not valid YAML: ${(error as Error).message}`);
  }
  const read = parseSettings(DocsMapSchema, swapKeys(withMode(data)));
  if (read.ok) return read.value;
  throw new ConfigError(`docs-map.yml fails its schema: ${listProblems(read.issues)}`);
};
