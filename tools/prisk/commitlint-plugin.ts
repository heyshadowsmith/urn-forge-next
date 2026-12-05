import type { Plugin, Rule } from "@commitlint/types";
import { lintBody, lintFooter, lintTrailers, type Problem } from "./message.ts";

const rule = (check: (raw: string) => Problem[], only?: string): Rule => (parsed, when = "always") => {
  if (when === "never") return [true];
  const problems = check(parsed.raw ?? "").filter((p) => only === undefined || p.rule === only);
  return [problems.length === 0, problems.map((p) => p.message).join("; ")];
};

const plugin: Plugin = {
  rules: {
    "trailer-effect-required": rule(lintTrailers, "trailer-effect-required"),
    "trailer-effect-type-compat": rule(lintTrailers, "trailer-effect-type-compat"),
    "trailer-flag-format": rule(lintTrailers, "trailer-flag-format"),
    "trailer-reversible-enum": rule(lintTrailers, "trailer-reversible-enum"),
    "trailer-docs-enum": rule(lintTrailers, "trailer-docs-enum"),
    "trailer-known": rule(lintFooter),
    "body-required": rule(lintBody),
  },
};

export default plugin;
