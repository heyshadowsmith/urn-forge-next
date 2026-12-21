import { Ajv } from "ajv";
import { parse } from "yaml";
import schema from "./schema.json" with { type: "json" };

export interface DocsMap {
  version: 1;
  mode: "shadow" | "enforce";
  repo_url?: string;
  sites: string[];
  decisions: { dir: string; dirs?: string[]; triggers: string[] };
  readme_optional: string[];
  unlisted: string[];
  vendored?: string[];
  vendored_dropped?: string[];
  drift: { paths: string[]; docs?: string[] }[];
  duplicates: { min_words: number; exempt: string[] };
}

export class ConfigError extends Error {}

const validate = new Ajv({ allErrors: true }).compile<DocsMap>(schema);

export const parseDocsMap = (text: string): DocsMap => {
  let data: unknown;
  try {
    data = parse(text);
  } catch (error) {
    throw new ConfigError(`docs-map.yml is not valid YAML: ${(error as Error).message}`);
  }
  if (typeof data === "object" && data !== null && "rollout" in data && !("mode" in data)) {
    const { rollout, ...rest } = data as Record<string, unknown>;
    data = { ...rest, mode: rollout };
  }
  if (!validate(data)) {
    const problems = (validate.errors ?? []).map((e) => `${e.instancePath || "/"} ${e.message}`).join("; ");
    throw new ConfigError(`docs-map.yml fails its schema: ${problems}`);
  }
  return data;
};
