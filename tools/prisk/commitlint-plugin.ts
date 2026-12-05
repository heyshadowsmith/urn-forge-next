import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin, Rule } from "@commitlint/types";
import { parseDocsMap } from "../docs-check/config.ts";
import { lintBody, lintFooter, lintTrailers, parseMessage, trailerValues, type Problem } from "./message.ts";

const rule = (check: (raw: string) => Problem[], only?: string): Rule => (parsed, when = "always") => {
  if (when === "never") return [true];
  const problems = check(parsed.raw ?? "").filter((p) => only === undefined || p.rule === only);
  return [problems.length === 0, problems.map((p) => p.message).join("; ")];
};

export const missingDecisions = (raw: string, cwd: string): Problem[] => {
  const numbers = trailerValues(parseMessage(raw), "Decision").filter((value) => /^\d{4}$/.test(value));
  if (numbers.length === 0) return [];
  const mapPath = join(cwd, "docs-map.yml");
  if (!existsSync(mapPath)) return [{ rule: "trailer-decision-exists", message: "Decision: needs docs-map.yml to find the decision records" }];
  const relative = parseDocsMap(readFileSync(mapPath, "utf8")).decisions.dir;
  const dir = join(cwd, relative);
  const records = existsSync(dir) ? readdirSync(dir) : [];
  return numbers
    .filter((number) => !records.some((name) => name.startsWith(`${number}-`) && name.endsWith(".md")))
    .map((number) => ({ rule: "trailer-decision-exists", message: `Decision: ${number} names no record in ${relative}` }));
};

const plugin: Plugin = {
  rules: {
    "trailer-effect-required": rule(lintTrailers, "trailer-effect-required"),
    "trailer-effect-type-compat": rule(lintTrailers, "trailer-effect-type-compat"),
    "trailer-flag-format": rule(lintTrailers, "trailer-flag-format"),
    "trailer-reversible-enum": rule(lintTrailers, "trailer-reversible-enum"),
    "trailer-docs-enum": rule(lintTrailers, "trailer-docs-enum"),
    "trailer-decision-format": rule(lintTrailers, "trailer-decision-format"),
    "trailer-decision-exists": rule((raw) => missingDecisions(raw, process.cwd())),
    "trailer-known": rule(lintFooter),
    "body-required": rule(lintBody),
  },
};

export default plugin;
