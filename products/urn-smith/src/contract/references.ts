import { valueOf } from "../contracts/runtime.ts";
import { checkBodies } from "./bodies.ts";
import { NONE, isRecord, CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { checkConditions } from "./conditions.ts";
import { checkCycles } from "./cycles.ts";
import { checkIdentity } from "./identity.ts";
import { checkMessageParameters, checkRuleArguments } from "./rule-arguments.ts";

const KINDS = ["boolean", "decimal", "string", "object", "array", "map", "union"];
const TYPE_FIELDS = ["type", "items", "keys", "values"];
const TYPE_MAPS = ["properties", "variants"];
const SECTIONS = new Map([
  ["definition", "definitions"],
  ["rule", "rules"],
  ["operation", "operations"],
]);
const CORE_CONTRACT = "urn:urn-smith:core";

const URN = /^urn:[a-z0-9-]+:[a-z0-9-]+:(definition|rule|operation):[a-z0-9-]+$/u;

const problem = (path: string, rule: string, message: string): ProblemWithoutSeverity => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message });
const knownPart = (path: string): ProblemWithoutSeverity => problem(path, "known-part", "Must name a kind, a type parameter of this part, or a part of this contract that exists");
const argumentsMatch = (path: string): ProblemWithoutSeverity => problem(path, "type-arguments-match", "Must give each type parameter of the definition once, and no other");

const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
const keys = (value: unknown): string[] => (value === NONE ? [] : Object.keys(isRecord(value) ? value : {}));
const sameKeys = (given: string[], wanted: string[]): boolean => given.length === wanted.length && wanted.every((key) => given.includes(key));

interface Contract {
  own: string;
  uses: string[];
  parts: Map<string, Record<string, unknown>>;
  findContract: FindContract;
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
  if (found.section !== section) return { problems: [problem(path, "right-section", `Must name ${section === "operation" ? "an" : "a"} ${section}`)] };
  let parts = contract.parts;
  if (found.contract !== contract.own) {
    if (!contract.uses.includes(found.contract)) return { problems: [problem(path, "listed-contract", `Must list ${found.contract} in uses with its version`)] };
    const other = contract.findContract(found.contract);
    if (other === undefined) return { problems: [] };
    parts = partsOf(other);
  }
  const part = valueOf(parts.get(SECTIONS.get(section) ?? ""), found.name);
  if (part === undefined) return { problems: [knownPart(path)] };
  const deprecated = found.contract !== contract.own && valueOf(part, "deprecated") === true;
  return { problems: deprecated ? [problem(path, "deprecated-part", `Must not name ${urn}, which its contract marks deprecated`)] : [], part };
};

const resolveType = (contract: Contract, parameters: string[], name: string, given: unknown, path: string): ProblemWithoutSeverity[] => {
  const argumentNames = given === undefined ? [] : keys(given);
  const resolveArguments = (prefix: string): ProblemWithoutSeverity[] => entries(given).flatMap(([key, argument]) => resolveArgument(contract, parameters, argument, `${prefix}/${key}`));
  if (name === "function") {
    const takes = valueOf(given, "takes");
    if (!isRecord(given) || !sameKeys(argumentNames, ["takes", "gives"]) || !(isRecord(takes) || takes === NONE)) return [argumentsMatch(path)];
    return [...entries(takes).flatMap(([key, argument]) => resolveArgument(contract, parameters, argument, `${path}/takes/${key}`)), ...resolveArgument(contract, parameters, valueOf(given, "gives"), `${path}/gives`)];
  }
  if (KINDS.includes(name) || parameters.includes(name)) return [...(argumentNames.length === 0 ? [] : [argumentsMatch(path)]), ...resolveArguments(path)];
  if (!URN.test(name)) return [knownPart(path), ...resolveArguments(path)];
  const { problems, part } = resolvePart(contract, name, "definition", path);
  if (part === undefined) return [...problems, ...resolveArguments(path)];
  const wanted = isRecord(part) ? keys(valueOf(part, "type-parameters")) : [];
  return [...problems, ...(sameKeys(argumentNames, wanted) ? [] : [argumentsMatch(path)]), ...resolveArguments(path)];
};

const resolveArgument = (contract: Contract, parameters: string[], argument: unknown, path: string): ProblemWithoutSeverity[] => {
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
  const declared = valueOf(file, "contract");
  const header = isRecord(declared) ? declared : {};
  const own = `urn:${String(valueOf(header, "namespace"))}:${String(valueOf(header, "domain"))}`;
  const contract: Contract = { own, uses: keys(valueOf(file, "uses")), parts: partsOf(file), findContract };
  const identified = entries(valueOf(file, "definitions")).flatMap(([, definition]) => {
    const identifies = valueOf(definition, "identifies");
    return typeof identifies === "string" ? [identifies] : [];
  });
  const named = new Set([...urnsIn([valueOf(file, "definitions"), valueOf(file, "rules"), valueOf(file, "operations")]).map((urn) => split(urn).contract), ...identified]);
  const find = (urn: string): Record<string, unknown> | undefined => {
    const found = split(urn);
    const other = found.contract === own ? file : contract.uses.includes(found.contract) ? findContract(found.contract) : undefined;
    const part = other === undefined ? undefined : valueOf(partsOf(other).get(SECTIONS.get(found.section) ?? ""), found.name);
    return isRecord(part) ? part : undefined;
  };
  return [
    ...contract.uses
      .filter((urn) => urn === own || !named.has(urn))
      .map((urn) => problem(`/uses/${urn}`, "named-contract", "Must be another contract whose parts this contract names")),
    ...entries(contract.parts.get("definitions")).flatMap(([name, definition]) => {
      const path = `/definitions/${name}`;
      const fields = isRecord(definition) ? definition : {};
      const parameters = keys(valueOf(fields, "type-parameters"));
      return [
        ...TYPE_FIELDS.filter((field) => field in fields).flatMap((field) => resolveArgument(contract, parameters, valueOf(fields, field), `${path}/${field}`)),
        ...TYPE_MAPS.flatMap((field) => entries(valueOf(fields, field)).flatMap(([key, type]) => resolveArgument(contract, parameters, type, `${path}/${field}/${key}`))),
        ...resolveRuleUses(contract, valueOf(fields, "rules"), `${path}/rules`),
      ];
    }),
    ...entries(contract.parts.get("rules")).flatMap(([name, rule]) => {
      const check = valueOf(rule, "check");
      const parsed = check === "none" || valueOf(rule, "applies-to") === "none";
      if (parsed && own === CORE_CONTRACT) return [];
      if (parsed) return [problem(`/rules/${name}`, "parse-rule-in-core", "Must have a check and places, since only the core holds rules that the parse enforces")];
      return typeof check === "string" ? resolvePart(contract, check, "operation", `/rules/${name}/check`).problems : [];
    }),
    ...entries(contract.parts.get("operations")).flatMap(([name, operation]) => {
      const path = `/operations/${name}`;
      const fields = isRecord(operation) ? operation : {};
      const parameters = keys(valueOf(fields, "type-parameters"));
      const declaredOutputs = valueOf(fields, "outputs");
      const outputs = Array.isArray(declaredOutputs) ? declaredOutputs : [];
      return [
        ...resolveArgument(contract, parameters, valueOf(fields, "input"), `${path}/input`),
        ...outputs.flatMap((output, index) =>
          entries(output).flatMap(([outputName, value]) => {
            const at = `${path}/outputs/${index}/${outputName}`;
            const given = isRecord(value) ? value : {};
            const type = valueOf(given, "value");
            return [...(type === "none" ? [] : resolveArgument(contract, parameters, type, `${at}/value`)), ...resolveRuleUses(contract, valueOf(given, "rules"), `${at}/rules`)];
          }),
        ),
        ...resolveRuleUses(contract, valueOf(fields, "rules"), `${path}/rules`),
      ];
    }),
    ...checkRuleArguments(own, file, find),
    ...checkCycles(own, file, find),
    ...checkMessageParameters(file, find),
    ...checkIdentity(own, file, find, (urn) => (urn === own ? file : findContract(urn))),
    ...checkConditions(contract.parts.get("operations") ?? {}, find, (urn, section, path) => resolvePart(contract, urn, section, path)),
    ...checkBodies(
      contract.parts.get("operations") ?? {},
      find,
      (urn, section, path) => resolvePart(contract, urn, section, path),
      (parameters, type, path) => resolveArgument(contract, parameters, type, path),
    ),
  ];
};
