import { builtFilesLoadRule, builtFilesPresentRule, implementationPresentRule, implementationReturnsRule } from "../contracts/scenario-checking.generated.ts";
import { camel, partName } from "../emit/typescript/part-name.ts";
import { causeLine } from "./cause.ts";
import { type Found, foundAt } from "./verdict.ts";

export interface BuiltSeen {
  path: string;
  present: boolean;
}

export interface LoadSeen extends BuiltSeen {
  written: boolean;
  cause?: string;
}

export const missingProblems = (folder: string, contract: string, built: readonly BuiltSeen[]): Found[] => {
  const missing = built.find(({ present }) => !present);
  return missing === undefined ? [] : [foundAt(missing.path, builtFilesPresentRule, [], { fix: `Run urn-smith build --out ${folder} ${contract}` })];
};

export const loadProblems = (loads: Iterable<LoadSeen>): Found[] => {
  for (const { path, present, written, cause } of loads) {
    if (cause === undefined) continue;
    if (!written) return [foundAt(path, builtFilesLoadRule, [causeLine(cause)])];
    return [foundAt(path, present ? implementationReturnsRule : implementationPresentRule, [causeLine(cause)])];
  }
  return [];
};

export const unwrittenProblem = (path: string, urns: readonly string[]): Found =>
  foundAt(path, implementationPresentRule, [], { found: `not written: ${urns.join(", ")}`, fix: `Write ${urns.map((urn) => camel(partName(urn).name)).join(", ")} in the implementation` });
