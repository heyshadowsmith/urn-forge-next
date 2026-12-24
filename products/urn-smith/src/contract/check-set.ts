import * as checking from "../contracts/contract-checking.generated.ts";
import { CORE_CONTRACT } from "../contracts/core-contract.generated.ts";
import { DomainContractSchema } from "../contracts/contract-checking.generated.ts";
import * as standard from "../contracts/core.generated.ts";
import { parse, type Rule, valueOf } from "../contracts/runtime.ts";
import { explained } from "./explain.ts";
import { checkGeneratedNames } from "./generated-names.ts";
import { isRecord, CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { readYaml } from "./read.ts";
import { checkReferences } from "./references.ts";
import { taggedContract } from "./tagged.ts";

export type Severity = "error" | "warning";

export interface Problem extends ProblemWithoutSeverity {
  severity: Severity;
  fix: string;
}

export const problemLines = (place: string, { severity = "error", rule, message, fix }: { severity?: Severity; rule: string; message: string; fix: string }): string[] => [
  `${place} ${severity}: breaks ${rule}`,
  `  ${message}`,
  `  fix: ${fix}`,
];

const isRule = (value: unknown): value is Rule => isRecord(value) && typeof valueOf(value, "urn") === "string" && Array.isArray(valueOf(value, "fix"));
const FIXES = new Map(
  [...Object.values(checking), ...Object.values(standard)].filter(isRule).map((rule) => [rule.urn, rule.fix.map((part) => (typeof part === "string" ? part : part.parameter)).join("")]),
);

export const fixOf = (rule: string): string => FIXES.get(rule) ?? "";

const WARNINGS = [`${CONTRACT_CHECKING_URN}:rule:deprecated-part`];

export const RESERVED_DOMAINS = ["core", "case-folding", "time-zone-data"];

export interface ContractFile {
  name: string;
  text: string;
}

const SUFFIX = ".contract.yaml";
const CORE_FILE = "core.contract.yaml";

interface ContractRead {
  problems: ProblemWithoutSeverity[];
  contract?: Record<string, unknown>;
  urn?: string | undefined;
  version?: unknown;
}

interface NamedRead extends ContractRead {
  name: string;
}

const problem = (path: string, rule: string, message: string): ProblemWithoutSeverity => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message });

const identityOf = (value: unknown): { urn?: string; version: unknown; domain: unknown } => {
  const declared = valueOf(value, "contract");
  const header = isRecord(value) && isRecord(declared) ? declared : {};
  const { namespace, domain, version } = header;
  return { ...(typeof namespace === "string" && typeof domain === "string" ? { urn: `urn:${namespace}:${domain}` } : {}), version, domain };
};

const readContract = ({ name, text }: ContractFile): ContractRead => {
  const stem = name.slice(name.lastIndexOf("/") + 1, -SUFFIX.length);
  if (!name.endsWith(SUFFIX) || stem === "") return { problems: [problem("", "contract-file-name", `Must be named <domain>${SUFFIX}`)] };
  const { value, problems: unread } = readYaml(text);
  if (unread.length > 0) return { problems: unread };
  const tagged = taggedContract(value);
  const parsed = parse(DomainContractSchema, tagged.value);
  const problems: ProblemWithoutSeverity[] = parsed.ok ? [] : parsed.issues.map((issue) => explained(issue, value, tagged));
  const { urn, version, domain } = identityOf(value);
  const shaped = problems.length === 0;
  if (typeof domain === "string" && domain !== stem) problems.push(problem("/contract/domain", "domain-matches-file", `Must be ${stem}, the name of the file`));
  return { problems, ...(shaped ? { contract: value as Record<string, unknown> } : {}), urn, version };
};

const CORE_READ: ContractRead = { problems: [], contract: CORE_CONTRACT, ...identityOf(CORE_CONTRACT) };

const usesOf = (contract: unknown): [string, unknown][] => {
  const uses = valueOf(contract, "uses");
  return isRecord(uses) ? Object.entries(uses) : [];
};

export interface CheckedSet {
  problems: Record<string, Problem[]>;
  contracts: Map<string, { name: string; contract?: Record<string, unknown> }>;
}

export const checkContractSet = (files: ContractFile[]): CheckedSet => {
  const given = files.map((file): NamedRead => ({ name: file.name, ...readContract(file) }));
  const reads: NamedRead[] = [{ name: CORE_FILE, ...CORE_READ, problems: [] }, ...given];
  const index = new Map<string, NamedRead>();
  for (const read of reads) {
    if (read.urn === undefined) continue;
    if (index.has(read.urn)) read.problems.push(problem("/contract", "one-file-per-contract", `Must be the only file of ${read.urn} in the set`));
    else index.set(read.urn, read);
  }
  const domains = new Map<string, string>();
  for (const read of reads) {
    if (read.urn === undefined) continue;
    const domain = read.urn.slice(read.urn.lastIndexOf(":") + 1);
    const first = domains.get(domain);
    if (first === undefined) domains.set(domain, read.urn);
    else if (first !== read.urn) read.problems.push({ ...problem("/contract/domain", "unique-domain", `Must be a domain that no other contract of the set has, because the domain names the generated files, and ${first} has this one`), fix: first === CORE_READ.urn ? "Rename the domain of this contract" : `Rename the domain of this contract or of ${first}` });
    if (read.urn !== CORE_READ.urn && RESERVED_DOMAINS.includes(domain)) read.problems.push(problem("/contract/domain", "free-domain-name", `Must not be the name of a file that build ships, such as ${domain}`));
  }
  const reaches = (from: string, to: string, seen = new Set<string>()): boolean => {
    if (from === to) return true;
    if (seen.has(from)) return false;
    seen.add(from);
    return usesOf(index.get(from)?.contract).some(([next]) => reaches(next, to, seen));
  };
  const result = new Map<string, Problem[]>();
  for (const read of given) {
    const { contract = {}, urn = "" } = read;
    const pins = new Map(usesOf(contract));
    for (const [other, version] of pins) {
      const found = index.get(other);
      if (other === urn) continue;
      if (found === undefined) read.problems.push(problem(`/uses/${other}`, "loaded-contract", `Must give the file of ${other} with the contract`));
      else if (found.version !== version) read.problems.push(problem(`/uses/${other}`, "pinned-version", `Must pin the version of ${other} that is given, ${String(found.version)}`));
      else if (reaches(other, urn)) read.problems.push(problem(`/uses/${other}`, "acyclic-uses", `Must not use ${other}, which uses this contract in turn`));
    }
    const findContract = (other: string): Record<string, unknown> | undefined => (pins.get(other) === index.get(other)?.version ? index.get(other)?.contract : undefined);
    read.problems.push(...checkReferences(contract, findContract), ...checkGeneratedNames(contract));
    const graded = read.problems.map((found): Problem => ({ ...found, severity: WARNINGS.includes(found.rule) ? "warning" : "error", fix: found.fix ?? fixOf(found.rule) }));
    result.set(read.name, [...(result.get(read.name) ?? []), ...graded]);
  }
  return { problems: Object.fromEntries(result), contracts: index };
};

export const checkContractFiles = (files: ContractFile[]): Record<string, Problem[]> => checkContractSet(files).problems;

export const checkContractFile = (fileName: string, text: string): Problem[] => new Map(Object.entries(checkContractFiles([{ name: fileName, text }]))).get(fileName) ?? [];
