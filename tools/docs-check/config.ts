import * as v from "valibot";
import { parse } from "yaml";
import { type DocsMap, DocsMapSchema } from "./docs-check.generated.ts";
import { swapKey, swapKeys } from "./keys.ts";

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
  const read = v.safeParse(DocsMapSchema, swapKeys(withMode(data)));
  if (read.success) return read.output;
  const problems = read.issues.map((issue) => `/${(issue.path ?? []).map(({ key }) => swapKey(String(key))).join("/")} ${issue.message}`).join("; ");
  throw new ConfigError(`docs-map.yml fails its schema: ${problems}`);
};
