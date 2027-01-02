import { CORE_CONTRACT } from "../contracts/core-contract.generated.ts";
import { DomainContractSchema } from "../contracts/contract-checking.generated.ts";
import { parse, valueOf } from "../contracts/runtime.ts";
import { nameOf, partName, REQUIRED } from "../model/parts.ts";
import { reachable } from "../model/reachable.ts";
import { withFacts, type Known, type Section, withoutFollowOns } from "./facts.ts";
import { explained } from "./explain.ts";
import { checkGeneratedNames } from "./generated-names.ts";
import { checkingRule, isRecord, problem, type ProblemWithoutSeverity } from "./problem.ts";
import { readYaml } from "./read.ts";
import { checkReferences } from "./references.ts";
import { taggedContract } from "./tagged.ts";
import { at, entries, keys, list } from "./types.ts";

export type Severity = "error" | "warning";

export interface Problem extends ProblemWithoutSeverity {
  severity: Severity;
  line: number;
}

const WARNINGS = ["deprecated-part", "stated-required-properties"].map(checkingRule);

export const RESERVED_DOMAINS = ["core", "case-folding", "time-zone-data"];

export interface ContractFile {
  name: string;
  text: string;
}

const SUFFIX = ".contract.yaml";
const CORE_FILE = "core.contract.yaml";

type LinedProblem = ProblemWithoutSeverity & { line?: number };

interface ContractRead {
  problems: LinedProblem[];
  value?: unknown;
  lineOf?: (path: readonly string[]) => number | undefined;
  unread?: string;
  contract?: Record<string, unknown>;
  urn?: string | undefined;
  version?: unknown;
}

interface NamedRead extends ContractRead {
  name: string;
}

const identityOf = (value: unknown): { urn?: string; version: unknown; domain: unknown } => {
  const declared = valueOf(value, "contract");
  const header = isRecord(value) && isRecord(declared) ? declared : {};
  const { namespace, domain, version } = header;
  return { ...(typeof namespace === "string" && typeof domain === "string" ? { urn: `urn:${namespace}:${domain}` } : {}), version, domain };
};

const isEmptyAt = (value: unknown, path: string): boolean => Object.keys(Object(at(value, path.split("/").slice(1)))).length === 0;

const onePerPlace = (value: unknown, forms: LinedProblem[], others: LinedProblem[]): LinedProblem[] => {
  const kept = others.filter(({ path }) => !forms.some((form) => form.path === path && isEmptyAt(value, path)));
  return [...forms.filter(({ path }) => !kept.some((other) => other.path === path)), ...kept];
};

const readContract = ({ name, text }: ContractFile): ContractRead => {
  const stem = name.slice(name.lastIndexOf("/") + 1, -SUFFIX.length);
  if (!name.endsWith(SUFFIX) || stem === "") return { problems: [problem("", "contract-file-name", `Must be named <domain>${SUFFIX}`, { found: name })] };
  const { value, problems: unread, readable, lineOf } = readYaml(text);
  if (!readable) return { problems: unread, value, lineOf, unread: stem };
  const tagged = taggedContract(value);
  const parsed = parse(DomainContractSchema, tagged.value);
  const problems: ProblemWithoutSeverity[] = parsed.ok ? [] : parsed.issues.map((issue) => explained(issue, value, tagged));
  const { urn, version, domain } = identityOf(value);
  const misnamed = typeof domain === "string" && domain !== stem;
  const shaped = problems.length === 0 && !misnamed;
  if (misnamed) problems.push(problem("/contract/domain", "domain-matches-file", `Must be ${stem}, the name of the file`));
  return { problems: onePerPlace(value, unread, problems), value, lineOf, ...(shaped ? { contract: Object(value) } : {}), urn, version };
};

const unstatedRequired = (contract: Record<string, unknown>): ProblemWithoutSeverity[] =>
  entries(valueOf(contract, "definitions")).flatMap(([name, definition]) => {
    if (!isRecord(valueOf(definition, "properties")) || list(valueOf(definition, "rules")).some((use) => valueOf(use, REQUIRED) !== undefined)) return [];
    return [problem(`/definitions/${name}`, "stated-required-properties", "Must say which properties are required, because a property is optional until required-properties names it")];
  });

const CORE_READ: ContractRead = { problems: [], contract: CORE_CONTRACT, ...identityOf(CORE_CONTRACT) };

const knownOf = ({ value: file }: ContractRead, index: Map<string, NamedRead>): Known => {
  const { urn: own = "" } = identityOf(file);
  const fileOf = (contract: string): unknown => (contract === own ? file : index.get(contract)?.contract);
  const partsOf = (section: Section): string[] =>
    [own, CORE_READ.urn!, ...keys(valueOf(file, "uses"))].filter((contract, place, all) => all.indexOf(contract) === place).flatMap((contract) => keys(valueOf(fileOf(contract), `${section}s`)).map((name) => `${contract}:${section}:${name}`));
  const partOf = (urn: string): unknown => {
    const { contract, section, name } = partName(urn);
    return valueOf(valueOf(fileOf(contract), `${section}s`), name);
  };
  return { file, own, contracts: [...index.keys()], partsOf, partOf, versionOf: (contract) => index.get(contract)?.version };
};

export interface CheckedSet {
  problems: Record<string, Problem[]>;
  contracts: Map<string, { name: string; contract?: Record<string, unknown> }>;
}

const indexed = (reads: NamedRead[]): Map<string, NamedRead> => {
  const index = new Map<string, NamedRead>();
  const domains = new Map<string, string>();
  for (const read of reads) {
    const { urn, name, problems } = read;
    if (urn === undefined) continue;
    const domain = nameOf(urn);
    const [same, first] = [index.get(urn), domains.get(domain) ?? urn];
    domains.set(domain, first);
    if (same === undefined) index.set(urn, read);
    else problems.push(problem("/contract", "one-file-per-contract", `Must be the only file of ${urn} in the set`, { found: `${name} and ${same.name}` }));
    if (first !== urn) problems.push(problem("/contract/domain", "unique-domain", `Must be a domain that no other contract of the set has, because the domain names the generated files, and ${first} has this one`));
    if (urn !== CORE_READ.urn && RESERVED_DOMAINS.includes(domain)) problems.push(problem("/contract/domain", "free-domain-name", `Must not be the name of a file that URN Smith ships, such as ${domain}`));
  }
  return index;
};

const pinProblems = (pins: [string, unknown][], urn: string, index: Map<string, NamedRead>, unread: Set<string | undefined>): ProblemWithoutSeverity[] =>
  pins.flatMap(([other, version]) => {
    const [path, found] = [`/uses/${other}`, index.get(other)];
    if (other === urn || unread.has(nameOf(other))) return [];
    if (found === undefined) return [problem(path, "loaded-contract", `Must give the file of ${other} with the contract`)];
    if (found.version !== version) return [problem(path, "pinned-version", `Must pin the version of ${other} that is given, ${String(found.version)}`)];
    const used = reachable([other], (each) => keys(valueOf(index.get(each)?.contract, "uses")));
    return used.has(urn) ? [problem(path, "acyclic-uses", `Must not use ${other}, which uses this contract in turn`)] : [];
  });

const isWarning = ({ rule }: LinedProblem): boolean => WARNINGS.includes(rule);

const graded = (read: NamedRead, index: Map<string, NamedRead>): Problem[] => {
  const known = knownOf(read, index);
  const located = read.problems.map((found) => ({ ...withFacts(found, known), line: found.line ?? read.lineOf?.(found.path.split("/").slice(1)) ?? 1 }));
  const errors = withoutFollowOns(located.filter((found) => !isWarning(found)), ({ path }) => `/rules/${nameOf(path)}/check`);
  return [...errors.map((found): Problem => ({ ...found, severity: "error" })), ...located.filter(isWarning).map((found): Problem => ({ ...found, severity: "warning" }))];
};

export const checkContractSet = (files: ContractFile[]): CheckedSet => {
  const given = files.map((file): NamedRead => ({ name: file.name, ...readContract(file) }));
  const index = indexed([{ name: CORE_FILE, ...CORE_READ, problems: [] }, ...given]);
  const unread = new Set(given.map((read) => read.unread));
  const result = new Map<string, Problem[]>();
  for (const read of given) {
    const { contract = {}, urn = "" } = read;
    const pins = new Map(entries(valueOf(contract, "uses")));
    const findContract = (other: string): Record<string, unknown> | undefined => (pins.get(other) === index.get(other)?.version ? index.get(other)?.contract : undefined);
    read.problems.push(...pinProblems([...pins], urn, index, unread), ...checkReferences(contract, findContract), ...checkGeneratedNames(contract), ...unstatedRequired(contract));
    result.set(read.name, [...(result.get(read.name) ?? []), ...graded(read, index)]);
  }
  return { problems: Object.fromEntries(result), contracts: index };
};

export const checkContractFiles = (files: ContractFile[]): Record<string, Problem[]> => checkContractSet(files).problems;

export const checkContractFile = (fileName: string, text: string): Problem[] => Object.values(checkContractFiles([{ name: fileName, text }])).flat();
