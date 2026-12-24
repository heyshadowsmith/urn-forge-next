import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { contractFileNameRule, contractInFolderRule, readablePathRule } from "../contracts/contract-checking.generated.ts";
import type { Rule } from "../contracts/runtime.ts";
import { causeLine } from "../scenarios/read.ts";
import { type ContractFile, problemLines } from "./check-set.ts";

const SUFFIX = ".contract.yaml";
const DOMAIN = /^contract:[ \t]*$[^]*?^ +domain:[ \t]*["']?([a-z0-9-]+)/mu;

export interface FoundContracts {
  files: ContractFile[];
  errors: string[];
  warnings: string[];
}

const textOf = (parts: Rule["fix"]): string => parts.map((part) => (typeof part === "string" ? part : part.parameter)).join("");

const linesOf = (path: string, { urn, message, fix }: Rule): string[] => problemLines(`${path}#`, { rule: urn, message: textOf(message), fix: textOf(fix) });

const readFile = (name: string): ContractFile => ({ name, text: readFileSync(name, "utf8") });

const isContract = (name: string): boolean => name.endsWith(SUFFIX);

const yamlFiles = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => (entry.isDirectory() ? yamlFiles(join(folder, entry.name)) : /\.ya?ml$/u.test(entry.name) ? [join(folder, entry.name)] : []));

const misnamed = ({ name, text }: ContractFile): string[] => {
  const domain = /^definitions:/mu.test(text) ? DOMAIN.exec(text)?.[1] : undefined;
  if (domain === undefined) return [];
  return problemLines(`${name}#`, { severity: "warning", rule: contractFileNameRule.urn, message: textOf(contractFileNameRule.message), fix: `Rename the file to ${domain}${SUFFIX}, or the command does not check it` });
};

const contractsAt = (path: string): FoundContracts => {
  try {
    if (!statSync(path).isDirectory()) return { files: [readFile(path)], errors: [], warnings: [] };
    const names = yamlFiles(path);
    const files = names.filter(isContract).map(readFile);
    return { files, errors: files.length > 0 ? [] : linesOf(path, contractInFolderRule), warnings: names.filter((name) => !isContract(name)).flatMap((name) => misnamed(readFile(name))) };
  } catch (error) {
    return { files: [], errors: [...linesOf(path, readablePathRule), causeLine(error)], warnings: [] };
  }
};

export const contractsIn = (paths: string[]): FoundContracts => {
  const found = paths.map(contractsAt);
  return { files: found.flatMap(({ files }) => files), errors: found.flatMap(({ errors }) => errors), warnings: found.flatMap(({ warnings }) => warnings) };
};
