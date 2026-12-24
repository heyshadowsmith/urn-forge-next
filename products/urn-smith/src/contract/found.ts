import { contractFileNameRule, contractInFolderRule, readablePathRule } from "../contracts/contract-checking.generated.ts";
import type { Rule } from "../contracts/runtime.ts";
import { causeLine } from "../scenarios/cause.ts";
import type { ContractFile } from "./check-set.ts";
import { problemLines } from "./problem-lines.ts";

const SUFFIX = ".contract.yaml";
const DOMAIN = /^contract:[ \t]*$[^]*?^ +domain:[ \t]*["']?([a-z0-9-]+)/mu;

export interface FoundContracts {
  files: ContractFile[];
  errors: string[];
  warnings: string[];
}

const textOf = (parts: Rule["fix"]): string => parts.map((part) => (typeof part === "string" ? part : part.parameter)).join("");

const linesOf = (path: string, { urn, message, fix }: Rule): string[] => problemLines(`${path}#`, { rule: urn, message: textOf(message), fix: textOf(fix) });

export type PathRead = { path: string; file: ContractFile } | { path: string; folder: ContractFile[] } | { path: string; error: unknown };

const isContract = (name: string): boolean => name.endsWith(SUFFIX);

const misnamed = ({ name, text }: ContractFile): string[] => {
  const domain = /^definitions:/mu.test(text) ? DOMAIN.exec(text)?.[1] : undefined;
  if (domain === undefined) return [];
  return problemLines(`${name}#`, { severity: "warning", rule: contractFileNameRule.urn, message: textOf(contractFileNameRule.message), fix: `Rename the file to ${domain}${SUFFIX}, or the command does not check it` });
};

const foundAt = (read: PathRead): FoundContracts => {
  if ("error" in read) return { files: [], errors: [...linesOf(read.path, readablePathRule), causeLine(read.error)], warnings: [] };
  if ("file" in read) return { files: [read.file], errors: [], warnings: [] };
  const files = read.folder.filter(({ name }) => isContract(name));
  return { files, errors: files.length > 0 ? [] : linesOf(read.path, contractInFolderRule), warnings: read.folder.filter(({ name }) => !isContract(name)).flatMap(misnamed) };
};

export const foundContracts = (reads: PathRead[]): FoundContracts => {
  const found = reads.map(foundAt);
  return { files: found.flatMap(({ files }) => files), errors: found.flatMap(({ errors }) => errors), warnings: found.flatMap(({ warnings }) => warnings) };
};
