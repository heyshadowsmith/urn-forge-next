import * as checking from "../contracts/contract-checking.generated.ts";
import { CORE_CONTRACT } from "../contracts/core-contract.generated.ts";
import { DomainContractSchema } from "../contracts/contract-checking.generated.ts";
import * as standard from "../contracts/core.generated.ts";
import { parse, type Rule, valueOf } from "../contracts/runtime.ts";
import { checkGeneratedNames } from "./generated-names.ts";
import { isRecord, CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { readYaml } from "./read.ts";
import { checkReferences } from "./references.ts";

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
const CORE: ContractFile = { name: "core.contract.yaml", text: "" };

interface ContractRead {
  problems: ProblemWithoutSeverity[];
  contract?: Record<string, unknown>;
  urn?: string;
  version?: unknown;
}

const problem = (path: string, rule: string, message: string): ProblemWithoutSeverity => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message });

const EXPLAINED: { path: RegExp; message: string; fix: string }[] = [
  {
    path: /^\/operations\/[^/]+\/outputs\/\d+\/[^/]+\/when$/u,
    message: "Must be always, otherwise or the URN of an operation",
    fix: "Move the logic to an operation that takes the same input and gives one boolean, and write the URN of that operation here",
  },
  {
    path: /^\/operations\/[^/]+\/body$/u,
    message: "Must not have a body, because a contract holds no implementation",
    fix: "Remove body, and write the logic of the operation in the implementation",
  },
];

const explained = (found: ProblemWithoutSeverity): ProblemWithoutSeverity => ({ ...found, ...EXPLAINED.find(({ path }) => path.test(found.path)), path: found.path });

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
  const parsed = parse(DomainContractSchema, value);
  const problems: ProblemWithoutSeverity[] = parsed.ok ? [] : parsed.issues.map(({ path, rule, message, fix }) => explained({ path: path.map((key) => `/${String(key)}`).join(""), rule, message, fix }));
  const { urn, version, domain } = identityOf(value);
  const shaped = problems.length === 0;
  if (typeof domain === "string" && domain !== stem) problems.push(problem("/contract/domain", "domain-matches-file", `Must be ${stem}, the name of the file`));
  return { problems, ...(shaped && isRecord(value) ? { contract: value } : {}), ...(urn === undefined ? {} : { urn }), version };
};

const CORE_READ: ContractRead = { problems: [], contract: CORE_CONTRACT, ...identityOf(CORE_CONTRACT) };

const usesOf = (contract: Record<string, unknown>): [string, unknown][] => {
  const uses = valueOf(contract, "uses");
  return isRecord(uses) ? Object.entries(uses) : [];
};

export interface CheckedSet {
  problems: Record<string, Problem[]>;
  contracts: Map<string, { name: string; contract: Record<string, unknown> }>;
}

export const checkContractSet = (files: ContractFile[]): CheckedSet => {
  const reads = [{ file: CORE, name: CORE.name, ...CORE_READ, problems: [] }, ...files.map((file) => ({ file, name: file.name, ...readContract(file) }))];
  const index = new Map<string, ContractRead & { name: string }>();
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
    else if (first !== read.urn) read.problems.push(problem("/contract/domain", "unique-domain", "Must be a domain that no other contract of the set has"));
    if (read.urn !== CORE_READ.urn && RESERVED_DOMAINS.includes(domain)) read.problems.push(problem("/contract/domain", "free-domain-name", `Must not be the name of a file that build ships, such as ${domain}`));
  }
  const reaches = (from: string, to: string, seen = new Set<string>()): boolean => {
    if (from === to) return true;
    if (seen.has(from)) return false;
    seen.add(from);
    const contract = index.get(from)?.contract;
    return contract !== undefined && usesOf(contract).some(([next]) => reaches(next, to, seen));
  };
  const result = new Map<string, Problem[]>();
  for (const read of reads) {
    const { contract, urn = "" } = read;
    if (contract !== undefined) {
      const pins = new Map(usesOf(contract));
      for (const [other, version] of pins) {
        const found = index.get(other);
        if (other === urn) continue;
        if (found === undefined) read.problems.push(problem(`/uses/${other}`, "loaded-contract", `Must give the file of ${other} with the contract`));
        else if (found.version !== version) read.problems.push(problem(`/uses/${other}`, "pinned-version", `Must pin the version of ${other} that is given, ${String(found.version)}`));
        else if (reaches(other, urn)) read.problems.push(problem(`/uses/${other}`, "acyclic-uses", `Must not use ${other}, which uses this contract in turn`));
      }
      const findContract = (other: string): Record<string, unknown> | undefined => (pins.get(other) === index.get(other)?.version ? index.get(other)?.contract : undefined);
      if (read.file !== CORE) read.problems.push(...checkReferences(contract, findContract), ...(urn === CORE_READ.urn ? [] : checkGeneratedNames(contract)));
    }
    const graded = read.problems.map((found): Problem => ({ ...found, severity: WARNINGS.includes(found.rule) ? "warning" : "error", fix: found.fix ?? fixOf(found.rule) }));
    if (read.file !== CORE) result.set(read.name, [...(result.get(read.name) ?? []), ...graded]);
  }
  const contracts = new Map([...index].flatMap(([urn, { name, contract }]) => (contract === undefined ? [] : [[urn, { name, contract }] as const])));
  return { problems: Object.fromEntries(result), contracts };
};

export const checkContractFiles = (files: ContractFile[]): Record<string, Problem[]> => checkContractSet(files).problems;

export const checkContractFile = (fileName: string, text: string): Problem[] => new Map(Object.entries(checkContractFiles([{ name: fileName, text }]))).get(fileName) ?? [];
