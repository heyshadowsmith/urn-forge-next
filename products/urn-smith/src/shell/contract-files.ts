import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { ContractFile } from "../contract/check-set.ts";
import { type FoundContracts, foundContracts, type PathRead } from "../contract/found.ts";

const readFile = (name: string): ContractFile => ({ name, text: readFileSync(name, "utf8") });

const yamlFiles = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => (entry.isDirectory() ? yamlFiles(join(folder, entry.name)) : /\.ya?ml$/u.test(entry.name) ? [join(folder, entry.name)] : []));

const readPath = (path: string): PathRead => {
  try {
    return statSync(path).isDirectory() ? { path, folder: yamlFiles(path).map(readFile) } : { path, file: readFile(path) };
  } catch (error) {
    return { path, error };
  }
};

export const contractsIn = (paths: string[]): FoundContracts => foundContracts(paths.map(readPath));
