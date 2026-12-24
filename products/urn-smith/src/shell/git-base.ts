import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { changedSince as changedBetween, type ChangedScope, changedStatementLines, generatedBeside, importsOf } from "../scenarios/changed.ts";
import type { ContractWithFeatures } from "../scenarios/domains.ts";
import { featuresFolder } from "../scenarios/facts.ts";
import type { Sources } from "../scenarios/purity.ts";

const atBase = (base: string, path: string): string | undefined => {
  const result = spawnSync("git", ["show", `${base}:./${basename(path)}`], { cwd: dirname(path), encoding: "utf8" });
  return result.status === 0 ? result.stdout : undefined;
};

const featuresAtBase = (base: string, contract: string): string[] => {
  const folder = featuresFolder(contract);
  const listed = spawnSync("git", ["ls-tree", "--full-tree", "--name-only", `${base}:./${basename(folder)}`], { cwd: dirname(folder), encoding: "utf8" });
  if (listed.status !== 0) return [];
  return listed.stdout
    .split("\n")
    .filter((name) => name.endsWith(".feature"))
    .flatMap((name) => atBase(base, join(folder, name)) ?? []);
};

export const changedLines = (path: string, text: string, base: string): Set<number> => changedStatementLines(text, atBase(base, path) ?? "");

export const changedSince = (domain: ContractWithFeatures, implementation: string, sources: Sources, base: string): ChangedScope => {
  const start = resolve(implementation);
  const imports = importsOf(start, sources, resolve(generatedBeside(implementation, domain)));
  const now = {
    implementation: sources.get(start) ?? "",
    contract: readFileSync(domain.contract, "utf8"),
    features: domain.features.map(({ path }) => readFileSync(path, "utf8")),
    imports: new Map(imports.map((path) => [path, sources.get(path)])),
  };
  const [before, contract] = [atBase(base, implementation), atBase(base, domain.contract)];
  if (before === undefined || contract === undefined) return changedBetween(domain, now, undefined);
  return changedBetween(domain, now, { implementation: before, contract, features: featuresAtBase(base, domain.contract), imports: new Map(imports.map((path) => [path, atBase(base, path)])) });
};
