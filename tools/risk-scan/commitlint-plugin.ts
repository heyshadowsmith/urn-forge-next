import "../full-checks.ts";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin, Rule } from "@commitlint/types";
import { parseDocsMap } from "../docs-check/config.ts";
import { decisionProblems, lintBody, lintFooter, lintTrailers, parseMessage, trailerValues, type Problem } from "./message.ts";

const rule = (check: (raw: string) => Problem[], only?: string): Rule => (parsed, when = "always") => {
  if (when === "never") return [true];
  const problems = check(parsed.raw ?? "").filter((p) => only === undefined || p.rule === only);
  return [problems.length === 0, problems.map((p) => p.message).join("; ")];
};

export const missingDecisions = (raw: string, cwd: string): Problem[] => {
  const mapPath = join(cwd, "docs-map.yml");
  const folder = existsSync(mapPath) && trailerValues(parseMessage(raw), "Decision").length > 0 ? parseDocsMap(readFileSync(mapPath, "utf8")).decisions.dir : undefined;
  const dir = folder === undefined ? undefined : join(cwd, folder);
  const names = dir !== undefined && existsSync(dir) ? readdirSync(dir) : [];
  return decisionProblems(raw, folder, names.flatMap((name) => /^(\d{4})-.*\.md$/.exec(name)?.[1] ?? []));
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
