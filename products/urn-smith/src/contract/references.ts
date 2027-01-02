import { valueOf } from "../contracts/runtime.ts";
import { KINDS } from "../model/model.ts";
import { PART_URN as URN, partName } from "../model/parts.ts";
import { NONE, problem, type ProblemWithoutSeverity } from "./problem.ts";
import { checkConditions, checkRuleAnswers } from "./conditions.ts";
import { checkCycles } from "./cycles.ts";
import { listed } from "./explain.ts";
import { checkIdentity } from "./identity.ts";
import { checkLifecycles } from "./lifecycles.ts";
import { checkMessageParameters, checkRuleArguments } from "./rule-arguments.ts";
import { checkSatisfiable } from "./satisfiable.ts";
import { checkTypeLoops } from "./type-loops.ts";
import { createTypes, entries, type FindPart, keys, outputsOf, type Resolve, type Scope, scopeOf, usesIn } from "./types.ts";
import { DEFINED_KINDS } from "./vocabulary.ts";

const TYPE_FIELDS = ["type", "items", "keys", "values"];
const TYPE_MAPS = ["properties", "variants"];
const HOLD_UNCHECKED_RULES = ["urn:urn-smith:core", "urn:urn-smith:scenario-checking"];

const knownPart = (path: string): ProblemWithoutSeverity => problem(path, "known-part", "Must name a kind, a type parameter of this part, or a part of this contract that exists");

const sameKeys = (given: string[], wanted: string[]): boolean => given.length === wanted.length && wanted.every((key) => given.includes(key));

const argumentsMatch = (path: string, name: string, given: string[], wanted: string[]): ProblemWithoutSeverity => {
  const missing = listed(wanted.filter((key) => !given.includes(key)));
  const extra = listed(given.filter((key) => !wanted.includes(key)));
  const add = missing === "" ? [] : [`give a type for ${missing}`];
  const drop = extra === "" ? [] : [`not give ${extra}`];
  const takes = wanted.length === 0 ? "no type parameters" : `only ${listed(wanted)}`;
  return problem(path, "type-arguments-match", `Must ${[...add, ...drop].join(" and ")}, because ${name} takes ${extra === "" ? listed(wanted) : takes}`);
};

interface Contract {
  own: string;
  uses: string[];
  contractOf: FindContract;
  find: FindPart;
}

export type FindContract = (urn: string) => Record<string, unknown> | undefined;

const resolvePart = ({ own, uses, contractOf, find }: Contract, urn: string, section: string, path: string): ReturnType<Resolve> => {
  const found = partName(urn);
  if (found.section !== section) return { problems: [problem(path, "right-section", `Must be the URN of a part under ${section}s`)] };
  const isOwn = found.contract === own;
  if (!isOwn && !uses.includes(found.contract)) return { problems: [problem(path, "listed-contract", `Must list ${found.contract} in uses with its version`, { found: urn })] };
  if (contractOf(found.contract) === undefined) return { problems: [] };
  const part = find(urn);
  if (part === undefined) return { problems: [knownPart(path)] };
  return { problems: !isOwn && valueOf(part, "deprecated") === true ? [problem(path, "deprecated-part", `Must not name ${urn}, which its contract marks deprecated`)] : [], part };
};

const kindProblems = (contract: Contract, scope: Scope, part: unknown, given: unknown, path: string): ProblemWithoutSeverity[] =>
  entries(given).flatMap(([name, argument]) => {
    const wanted = valueOf(valueOf(part, "type-parameters"), name);
    const { kinds } = createTypes(contract.find).typeOf(argument, scope);
    if (!Array.isArray(wanted) || kinds.every((kind) => wanted.includes(kind))) return [];
    return [problem(`${path}/${name}`, "type-arguments-match", `Must be ${wanted.join(" or ")}, the kinds that the type parameter ${name} takes`)];
  });

const resolveType = (contract: Contract, parameters: Scope, name: string, given: unknown, path: string): ProblemWithoutSeverity[] => {
  if (DEFINED_KINDS.includes(name) && !/^\/definitions\/[^/]+\/type$/u.test(path)) return [problem(path, "type-with-structure", `Must not be ${name} alone, because only a definition says what is in it`)];
  const local = KINDS.some((kind) => kind === name) || parameters.has(name);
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

const resolveRuleUses = (contract: Contract, part: unknown, at: string): ProblemWithoutSeverity[] => usesIn(part).flatMap(({ urn, path }) => resolvePart(contract, urn, "rule", `${at}/${path}`).problems);

const urnsIn = (value: unknown): string[] => {
  if (typeof value === "string") return URN.test(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(urnsIn);
  return entries(value).flatMap(([key, item]) => [...(URN.test(key) ? [key] : []), ...urnsIn(item)]);
};

export const checkReferences = (file: Record<string, unknown>, findContract: FindContract): ProblemWithoutSeverity[] => {
  const header = valueOf(file, "contract");
  const own = `urn:${String(valueOf(header, "namespace"))}:${String(valueOf(header, "domain"))}`;
  const identified = entries(valueOf(file, "definitions")).map(([, definition]) => valueOf(definition, "identifies"));
  const named = new Set([...urnsIn(["definitions", "rules", "operations", "lifecycles"].map((section) => valueOf(file, section))).map((urn) => partName(urn).contract), ...identified]);
  const contractOf = (urn: string): Record<string, unknown> | undefined => (urn === own ? file : findContract(urn));
  const find = (urn: string): unknown => {
    const found = partName(urn);
    return valueOf(valueOf(contractOf(found.contract), `${found.section}s`), found.name);
  };
  const contract: Contract = { own, uses: keys(valueOf(file, "uses")), contractOf, find };
  const resolve: Resolve = (urn, section, path) => resolvePart(contract, urn, section, path);
  return [
    ...contract.uses
      .filter((urn) => urn === own || !named.has(urn))
      .map((urn) => problem(`/uses/${urn}`, "named-contract", "Must be another contract whose parts this contract names", { found: urn })),
    ...entries(valueOf(file, "definitions")).flatMap(([name, definition]) => {
      const path = `/definitions/${name}`;
      const parameters = scopeOf(definition, "parameter");
      return [
        ...TYPE_FIELDS.flatMap((field) => resolveArgument(contract, parameters, valueOf(definition, field), `${path}/${field}`)),
        ...TYPE_MAPS.flatMap((field) => entries(valueOf(definition, field)).flatMap(([key, type]) => resolveArgument(contract, parameters, type, `${path}/${field}/${key}`))),
        ...resolveRuleUses(contract, definition, path),
      ];
    }),
    ...entries(valueOf(file, "rules")).flatMap(([name, rule]) => {
      const check = valueOf(rule, "check");
      if (check !== NONE && valueOf(rule, "applies-to") !== NONE) return resolvePart(contract, String(check), "operation", `/rules/${name}/check`).problems;
      return HOLD_UNCHECKED_RULES.includes(own) ? [] : [problem(`/rules/${name}`, "parse-rule-in-core", "Must have a check and places, since only the core holds rules that the parse enforces")];
    }),
    ...entries(valueOf(file, "operations")).flatMap(([name, operation]) => {
      const path = `/operations/${name}`;
      const parameters = scopeOf(operation, "parameter");
      return [
        ...resolveArgument(contract, parameters, valueOf(operation, "input"), `${path}/input`),
        ...outputsOf(operation).flatMap(({ fields, path: output }) => {
          const at = `${path}/${output}`;
          const type = valueOf(fields, "value");
          return [...(type === NONE ? [] : resolveArgument(contract, parameters, type, `${at}/value`)), ...resolveRuleUses(contract, fields, at)];
        }),
        ...resolveRuleUses(contract, operation, path),
      ];
    }),
    ...[checkRuleArguments, checkCycles, checkSatisfiable, checkTypeLoops, checkRuleAnswers].flatMap((check) => check(own, file, find)),
    ...checkMessageParameters(file, find),
    ...checkIdentity(file, find, contractOf),
    ...checkLifecycles(own, file, find, resolve),
    ...checkConditions(own, file, find, resolve),
  ];
};
