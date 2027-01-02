import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { ContractFile } from "../contract/check-set.ts";
import { type FoundContracts, foundContracts, type PathRead } from "../contract/found.ts";

const readFile = (name: string): ContractFile => ({ name, text: readFileSync(name, "utf8") });

export const filesIn = (folder: string, pattern: RegExp): string[] =>
  readdirSync(folder, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((entry) => (entry.isDirectory() ? filesIn(join(folder, entry.name), pattern) : pattern.test(entry.name) ? [join(folder, entry.name)] : []));

export const filesEnding = (folder: string, ending: string): string[] =>
  readdirSync(folder)
    .filter((file) => file.endsWith(ending))
    .sort()
    .map((file) => join(folder, file));

export const contractsBeside = (folder: string): ContractFile[] => filesEnding(folder, ".contract.yaml").map(readFile);

const readPath = (path: string): PathRead => {
  try {
    return statSync(path).isDirectory() ? { path, folder: filesIn(path, /\.ya?ml$/u).map(readFile) } : { path, file: readFile(path) };
  } catch (error) {
    return { path, error };
  }
};

export const contractsIn = (paths: readonly string[]): FoundContracts => foundContracts(paths.map(readPath));
