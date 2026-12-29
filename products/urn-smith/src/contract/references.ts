import { valueOf } from "../contracts/runtime.ts";
import { NONE, isRecord, CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { checkConditions, checkRuleAnswers } from "./conditions.ts";
import { checkCycles } from "./cycles.ts";
import { listed } from "./explain.ts";
import { checkIdentity } from "./identity.ts";
import { checkLifecycles } from "./lifecycles.ts";
import { checkMessageParameters, checkRuleArguments } from "./rule-arguments.ts";
import { checkSatisfiable } from "./satisfiable.ts";
import { checkTypeLoops } from "./type-loops.ts";
import { createTypes, type FindPart, type Scope, scopeOf } from "./types.ts";

const KINDS = ["boolean", "decimal", "string", "object", "array", "map", "union"];
const STRUCTURED = ["object", "array", "map", "union"];
const TYPE_FIELDS = ["type", "items", "keys", "values"];
const TYPE_MAPS = ["properties", "variants"];
const SECTIONS = new Map([
  ["definition", "definitions"],
  ["rule", "rules"],
  ["operation", "operations"],
]);
const HOLD_UNCHECKED_RULES = ["urn:urn-smith:core", "urn:urn-smith:scenario-checking"];

const URN = /^urn:[a-z0-9-]+:[a-z0-9-]+:(definition|rule|operation):[a-z0-9-]+$/u;

const problem = (path: string, rule: string, message: string, more: Partial<ProblemWithoutSeverity> = {}): ProblemWithoutSeverity => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message, ...more });
const knownPart = (path: string): ProblemWithoutSeverity => problem(path, "known-part", "Must name a kind, a type parameter of this part, or a part of this contract that exists");

const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
const keys = (value: unknown): string[] => (value === NONE ? [] : Object.keys(isRecord(value) ? value : {}));
const sameKeys = (given: string[], wanted: string[]): boolean => given.length === wanted.length && wanted.every((key) => given.includes(key));

const argumentsMatch = (path: string, name: string, given: string[], wanted: string[]): ProblemWithoutSeverity => {
  const missing = listed(wanted.filter((key) => !given.includes(key)));
  const extra = listed(given.filter((key) => !wanted.includes(key)));
  const add = missing === "" ? [] : [`give a type for ${missing}`];
  const drop = extra === "" ? [] : [`not give ${extra}`];
  const takes = wanted.length === 0 ? "no type parameters" : `only ${listed(wanted)}`;
  const fixes = [...(missing === "" ? [] : [`give a type for ${missing}`]), ...(extra === "" ? [] : [`remove ${extra}`])].join(", and ");
  return { ...problem(path, "type-arguments-match", `Must ${[...add, ...drop].join(" and ")}, because ${name} takes ${extra === "" ? listed(wanted) : takes}`), fix: `${fixes.charAt(0).toUpperCase()}${fixes.slice(1)}` };
};

interface Contract {
  own: string;
  uses: string[];
  parts: Map<string, Record<string, unknown>>;
  findContract: FindContract;
  find: FindPart;
}

export type FindContract = (urn: string) => Record<string, unknown> | undefined;

const partsOf = (file: Record<string, unknown>): Map<string, Record<string, unknown>> =>
  new Map(
    ["definitions", "rules", "operations"].map((name) => {
      const section = valueOf(file, name);
      return [name, isRecord(section) ? section : {}];
    }),
  );

const split = (urn: string): { contract: string; section: string; name: string } => {
  const [, namespace = "", domain = "", section = "", name = ""] = urn.split(":");
  return { contract: `urn:${namespace}:${domain}`, section, name };
};

const resolvePart = (contract: Contract, urn: string, section: string, path: string): { problems: ProblemWithoutSeverity[]; part?: unknown } => {
  const found = split(urn);
  if (found.section !== section) return { problems: [problem(path, "right-section", `Must be the URN of a part under ${section}s`)] };
  let parts = contract.parts;
  if (found.contract !== contract.own) {
    if (!contract.uses.includes(found.contract)) return { problems: [problem(path, "listed-contract", `Must list ${found.contract} in uses with its version`, { found: urn, fix: `Add ${found.contract} with its version to uses` })] };
    const other = contract.findContract(found.contract);
    if (other === undefined) return { problems: [] };
    parts = partsOf(other);
  }
  const part = valueOf(parts.get(String(SECTIONS.get(section))), found.name);
  if (part === undefined) return { problems: [knownPart(path)] };
  const deprecated = found.contract !== contract.own && valueOf(part, "deprecated") === true;
  return { problems: deprecated ? [problem(path, "deprecated-part", `Must not name ${urn}, which its contract marks deprecated`)] : [], part };
};

const kindProblems = (contract: Contract, scope: Scope, part: unknown, given: unknown, path: string): ProblemWithoutSeverity[] =>
  entries(given).flatMap(([name, argument]) => {
    const wanted = valueOf(valueOf(part, "type-parameters"), name);
    const { kinds } = createTypes(contract.find).typeOf(argument, scope);
    if (!Array.isArray(wanted) || kinds.every((kind) => wanted.includes(kind))) return [];
    return [problem(`${path}/${name}`, "type-arguments-match", `Must be ${wanted.join(" or ")}, the kinds that the type parameter ${name} takes`)];
  });

const resolveType = (contract: Contract, parameters: Scope, name: string, given: unknown, path: string): ProblemWithoutSeverity[] => {
  if (STRUCTURED.includes(name) && !/^\/definitions\/[^/]+\/type$/u.test(path)) return [problem(path, "type-with-structure", `Must not be ${name} alone, because only a definition says what is in it`)];
  const local = KINDS.includes(name) || parameters.has(name);
  if (!local && !URN.test(name)) return [knownPart(path)];
  const { problems, part } = local ? { problems: [], part: {} } : resolvePart(contract, name, "definition", path);
  const wanted = keys(valueOf(part, "type-parameters"));
  const filled = part === undefined || sameKeys(keys(given), wanted);
  return [...problems, ...(filled ? kindProblems(contract, parameters, part, given, path) : [argumentsMatch(path, name, keys(given), wanted)]), ...entries(given).flatMap(([key, argument]) => resolveArgument(contract, parameters, argument, `${path}/${key}`))];
};

const resolveArgument = (contract: Contract, parameters: Scope, argument: unknown, path: string): ProblemWithoutSeverity[] => {
  if (typeof argument === "string") return resolveType(contract, parameters, argument, undefined, path);
  return entries(argument).flatMap(([name, given]) => resolveType(contract, parameters, name, given, `${path}/${name}`));
};

const resolveRuleUses = (contract: Contract, uses: unknown, path: string): ProblemWithoutSeverity[] =>
  (Array.isArray(uses) ? uses : []).flatMap((use, index) => entries(use).flatMap(([urn]) => resolvePart(contract, urn, "rule", `${path}/${index}/${urn}`).problems));

const urnsIn = (value: unknown): string[] => {
  if (typeof value === "string") return URN.test(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(urnsIn);
  return entries(value).flatMap(([key, item]) => [...(URN.test(key) ? [key] : []), ...urnsIn(item)]);
};

export const checkReferences = (file: Record<string, unknown>, findContract: FindContract): ProblemWithoutSeverity[] => {
  const header = valueOf(file, "contract");
  const own = `urn:${String(valueOf(header, "namespace"))}:${String(valueOf(header, "domain"))}`;
    const identified = entries(valueOf(file, "definitions")).map(([, definition]) => valueOf(definition, "identifies"));
  const named = new Set([...urnsIn([valueOf(file, "definitions"), valueOf(file, "rules"), valueOf(file, "operations"), valueOf(file, "lifecycles")]).map((urn) => split(urn).contract), ...identified]);
  const contractOf = (urn: string): Record<string, unknown> | undefined => (urn === own ? file : findContract(urn));
  const find = (urn: string): unknown => {
    const found = split(urn);
    return valueOf(valueOf(contractOf(found.contract), `${found.section}s`), found.name);
  };
  const contract: Contract = { own, uses: keys(valueOf(file, "uses")), parts: partsOf(file), findContract, find };
  return [
    ...contract.uses
      .filter((urn) => urn === own || !named.has(urn))
      .map((urn) => problem(`/uses/${urn}`, "named-contract", "Must be another contract whose parts this contract names", { found: urn, fix: `Remove ${urn} from uses` })),
    ...entries(contract.parts.get("definitions")).flatMap(([name, definition]) => {
      const path = `/definitions/${name}`;
      const parameters = scopeOf(definition, "parameter");
      return [
        ...TYPE_FIELDS.flatMap((field) => resolveArgument(contract, parameters, valueOf(definition, field), `${path}/${field}`)),
        ...TYPE_MAPS.flatMap((field) => entries(valueOf(definition, field)).flatMap(([key, type]) => resolveArgument(contract, parameters, type, `${path}/${field}/${key}`))),
        ...resolveRuleUses(contract, valueOf(definition, "rules"), `${path}/rules`),
      ];
    }),
    ...entries(contract.parts.get("rules")).flatMap(([name, rule]) => {
      const check = valueOf(rule, "check");
      if (check !== NONE && valueOf(rule, "applies-to") !== NONE) return resolvePart(contract, String(check), "operation", `/rules/${name}/check`).problems;
      return HOLD_UNCHECKED_RULES.includes(own) ? [] : [problem(`/rules/${name}`, "parse-rule-in-core", "Must have a check and places, since only the core holds rules that the parse enforces")];
    }),
    ...entries(contract.parts.get("operations")).flatMap(([name, operation]) => {
      const path = `/operations/${name}`;
      const parameters = scopeOf(operation, "parameter");
      return [
        ...resolveArgument(contract, parameters, valueOf(operation, "input"), `${path}/input`),
        ...Object.values<unknown>(Object(valueOf(operation, "outputs"))).flatMap((output, index) =>
          entries(output).flatMap(([outputName, fields]) => {
            const at = `${path}/outputs/${index}/${outputName}`;
            const type = valueOf(fields, "value");
            return [...(type === NONE ? [] : resolveArgument(contract, parameters, type, `${at}/value`)), ...resolveRuleUses(contract, valueOf(fields, "rules"), `${at}/rules`)];
          }),
        ),
        ...resolveRuleUses(contract, valueOf(operation, "rules"), `${path}/rules`),
      ];
    }),
    ...checkRuleArguments(own, file, find),
    ...checkCycles(own, file, find),
    ...checkSatisfiable(own, file, find),
    ...checkTypeLoops(own, file, find),
    ...checkRuleAnswers(own, valueOf(file, "operations"), valueOf(file, "rules"), find),
    ...checkMessageParameters(file, find),
    ...checkIdentity(file, find, contractOf),
    ...checkLifecycles(own, file, find, (urn, section, path) => resolvePart(contract, urn, section, path)),
    ...checkConditions(own, valueOf(file, "operations"), find, (urn, section, path) => resolvePart(contract, urn, section, path)),
  ];
};
