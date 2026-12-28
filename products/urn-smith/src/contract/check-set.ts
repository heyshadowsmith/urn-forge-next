import * as checking from "../contracts/contract-checking.generated.ts";
import { CORE_CONTRACT } from "../contracts/core-contract.generated.ts";
import { DomainContractSchema } from "../contracts/contract-checking.generated.ts";
import * as standard from "../contracts/core.generated.ts";
import { parse, valueOf } from "../contracts/runtime.ts";
import { advised, type Known, type Section, withoutFollowOns } from "./advice.ts";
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
  line: number;
}

const FIXES = new Map(
  [...Object.values<unknown>(checking), ...Object.values<unknown>(standard)].flatMap((rule): [string, string][] => {
    const fix = valueOf(rule, "fix");
    return Array.isArray(fix) ? [[String(valueOf(rule, "urn")), fix.flatMap((part) => Object.values<unknown>(Object(part))).join("")]] : [];
  }),
);

export const fixOf = (rule: string): string => FIXES.get(rule) ?? "";

const WARNINGS = [`${CONTRACT_CHECKING_URN}:rule:deprecated-part`, `${CONTRACT_CHECKING_URN}:rule:stated-required-properties`];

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

const problem = (path: string, rule: string, message: string): ProblemWithoutSeverity => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message });

const identityOf = (value: unknown): { urn?: string; version: unknown; domain: unknown } => {
  const declared = valueOf(value, "contract");
  const header = isRecord(value) && isRecord(declared) ? declared : {};
  const { namespace, domain, version } = header;
  return { ...(typeof namespace === "string" && typeof domain === "string" ? { urn: `urn:${namespace}:${domain}` } : {}), version, domain };
};

const isEmptyAt = (value: unknown, path: string): boolean => {
  const found = path.split("/").slice(1).reduce((held, name) => (Array.isArray(held) ? held[Number(name)] : valueOf(held, name)), value);
  return Object.keys(Object(found)).length === 0;
};

const onePerPlace = (value: unknown, forms: LinedProblem[], others: LinedProblem[]): LinedProblem[] => {
  const kept = others.filter(({ path }) => !forms.some((form) => form.path === path && isEmptyAt(value, path)));
  return [...forms.filter(({ path }) => !kept.some((other) => other.path === path)), ...kept];
};

const readContract = ({ name, text }: ContractFile): ContractRead => {
  const stem = name.slice(name.lastIndexOf("/") + 1, -SUFFIX.length);
  if (!name.endsWith(SUFFIX) || stem === "") return { problems: [{ ...problem("", "contract-file-name", `Must be named <domain>${SUFFIX}`), found: name, fix: `Rename the file to ${String(identityOf(readYaml(text).value).domain ?? "<domain>")}${SUFFIX}` }] };
  const { value, problems: unread, readable, lineOf } = readYaml(text);
  if (!readable) return { problems: unread, value, lineOf, unread: stem };
  const tagged = taggedContract(value);
  const parsed = parse(DomainContractSchema, tagged.value);
  const problems: ProblemWithoutSeverity[] = parsed.ok ? [] : parsed.issues.map((issue) => explained(issue, value, tagged));
  const { urn, version, domain } = identityOf(value);
  const misnamed = typeof domain === "string" && domain !== stem;
  const shaped = problems.length === 0 && !misnamed;
  if (misnamed) problems.push({ ...problem("/contract/domain", "domain-matches-file", `Must be ${stem}, the name of the file`), fix: `Write ${stem} in place of ${domain}, or rename the file to ${domain}${SUFFIX}` });
  return { problems: onePerPlace(value, unread, problems), value, lineOf, ...(shaped ? { contract: Object(value) } : {}), urn, version };
};

const REQUIRED = "urn:urn-smith:core:rule:required-properties";
const REQUIRED_SHOWN = 3;

const unstatedRequired = (contract: Record<string, unknown>): ProblemWithoutSeverity[] =>
  Object.entries(Object(valueOf(contract, "definitions"))).flatMap(([name, definition]) => {
    const [properties, rules] = [valueOf(definition, "properties"), valueOf(definition, "rules")];
    if (!isRecord(properties) || (Array.isArray(rules) && rules.some((use) => valueOf(use, REQUIRED) !== undefined))) return [];
    const names = Object.keys(properties).slice(0, REQUIRED_SHOWN);
    return [
      {
        ...problem(`/definitions/${name}`, "stated-required-properties", "Must say which properties are required, because a property is optional until required-properties names it"),
        fix: `Add required-properties with each property that ${name} always has, or with none when each one can be missing`,
        example: ["rules:", `  - ${REQUIRED}:`, "      properties:", ...names.map((each) => `        - ${each}`)].join("\n"),
      },
    ];
  });

const CORE_READ: ContractRead = { problems: [], contract: CORE_CONTRACT, ...identityOf(CORE_CONTRACT) };

const usesOf = (contract: unknown): [string, unknown][] => {
  const uses = valueOf(contract, "uses");
  return isRecord(uses) ? Object.entries(uses) : [];
};

const knownOf = ({ value: file }: ContractRead, index: Map<string, NamedRead>): Known => {
  const { urn: own = "" } = identityOf(file);
  const fileOf = (contract: string): unknown => (contract === own ? file : index.get(contract)?.contract);
  const partsOf = (section: Section): string[] =>
    [own, CORE_READ.urn!, ...usesOf(file).map(([other]) => other)].filter((contract, place, all) => all.indexOf(contract) === place).flatMap((contract) => {
      const parts = valueOf(fileOf(contract), `${section}s`);
      return isRecord(parts) ? Object.keys(parts).flatMap((name) => `${contract}:${section}:${name}`) : [];
    });
  const partOf = (urn: string): unknown => {
    const [, namespace = "", domain = "", section = "", name = ""] = urn.split(":");
    return valueOf(valueOf(fileOf(`urn:${namespace}:${domain}`), `${section}s`), name);
  };
  return { file, own, contracts: [...index.keys()], partsOf, partOf, versionOf: (contract) => index.get(contract)?.version };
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
    if (index.has(read.urn)) read.problems.push({ ...problem("/contract", "one-file-per-contract", `Must be the only file of ${read.urn} in the set`), found: `${read.name} and ${index.get(read.urn)!.name}`, fix: `Remove one of the two files, or change the domain of one of them` });
    else index.set(read.urn, read);
  }
  const domains = new Map<string, string>();
  for (const read of reads) {
    if (read.urn === undefined) continue;
    const domain = read.urn.slice(read.urn.lastIndexOf(":") + 1);
    const first = domains.get(domain);
    if (first === undefined) domains.set(domain, read.urn);
    else if (first !== read.urn) read.problems.push({ ...problem("/contract/domain", "unique-domain", `Must be a domain that no other contract of the set has, because the domain names the generated files, and ${first} has this one`), fix: first === CORE_READ.urn ? "Rename the domain of this contract" : `Rename the domain of this contract or of ${first}` });
    if (read.urn !== CORE_READ.urn && RESERVED_DOMAINS.includes(domain)) read.problems.push(problem("/contract/domain", "free-domain-name", `Must not be the name of a file that URN Smith ships, such as ${domain}`));
  }
  const reaches = (from: string, to: string, seen = new Set<string>()): boolean => {
    if (from === to) return true;
    if (seen.has(from)) return false;
    seen.add(from);
    return usesOf(index.get(from)?.contract).some(([next]) => reaches(next, to, seen));
  };
  const unread = new Set(given.map((read) => read.unread));
  const result = new Map<string, Problem[]>();
  for (const read of given) {
    const { contract = {}, urn = "" } = read;
    const pins = new Map(usesOf(contract));
    for (const [other, version] of pins) {
      const found = index.get(other);
      if (other === urn) continue;
      if (unread.has(other.split(":").at(-1))) continue;
      if (found === undefined) read.problems.push(problem(`/uses/${other}`, "loaded-contract", `Must give the file of ${other} with the contract`));
      else if (found.version !== version) read.problems.push(problem(`/uses/${other}`, "pinned-version", `Must pin the version of ${other} that is given, ${String(found.version)}`));
      else if (reaches(other, urn)) read.problems.push(problem(`/uses/${other}`, "acyclic-uses", `Must not use ${other}, which uses this contract in turn`));
    }
    const findContract = (other: string): Record<string, unknown> | undefined => (pins.get(other) === index.get(other)?.version ? index.get(other)?.contract : undefined);
    read.problems.push(...checkReferences(contract, findContract), ...checkGeneratedNames(contract), ...unstatedRequired(contract));
    const known = knownOf(read, index);
    const located = read.problems.map((found) => {
      const told = advised(found, known);
      return { ...told, fix: told.fix ?? fixOf(told.rule), line: found.line ?? read.lineOf?.(found.path.split("/").slice(1)) ?? 1 };
    });
    const errors = located.filter(({ rule }) => !WARNINGS.includes(rule));
    const warnings = located.filter(({ rule }) => WARNINGS.includes(rule));
    const graded = [
      ...withoutFollowOns(errors, ({ path }) => `/rules/${path.split(":").at(-1)!}/check`).map((found): Problem => ({ ...found, severity: "error" })),
      ...warnings.map((found): Problem => ({ ...found, severity: "warning" })),
    ];
    result.set(read.name, [...(result.get(read.name) ?? []), ...graded]);
  }
  return { problems: Object.fromEntries(result), contracts: index };
};

export const checkContractFiles = (files: ContractFile[]): Record<string, Problem[]> => checkContractSet(files).problems;

export const checkContractFile = (fileName: string, text: string): Problem[] => new Map(Object.entries(checkContractFiles([{ name: fileName, text }]))).get(fileName) ?? [];
