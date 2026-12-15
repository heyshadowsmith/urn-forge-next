import { checkBodies } from "./bodies.ts";
import { EMPTY, isRecord, LANGUAGE, type Problem } from "./check.ts";
import { checkCycles } from "./cycles.ts";
import { checkIdentity } from "./identity.ts";
import { checkMessageParameters, checkRuleArguments } from "./rule-arguments.ts";

const KINDS = ["boolean", "decimal", "string", "object", "array", "map", "union"];
const TYPE_FIELDS = ["type", "items", "keys", "values"];
const TYPE_MAPS = ["properties", "variants"];
const SECTIONS: Record<string, string> = { definition: "definitions", rule: "rules", operation: "operations" };
const CORE_CONTRACT = "urn:urn-forge:core";

const URN = /^urn:[a-z0-9-]+:[a-z0-9-]+:(definition|rule|operation):[a-z0-9-]+$/u;

const problem = (path: string, rule: string, message: string): Problem => ({ path, rule: `${LANGUAGE}:rule:${rule}`, message });
const knownPart = (path: string): Problem => problem(path, "known-part", "Must name a kind, a type parameter of this part, or a part of this contract that exists");
const argumentsMatch = (path: string): Problem => problem(path, "type-arguments-match", "Must give each type parameter of the definition once, and no other");

const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
const keys = (value: unknown): string[] => (value === EMPTY ? [] : Object.keys(isRecord(value) ? value : {}));
const sameKeys = (given: string[], wanted: string[]): boolean => given.length === wanted.length && wanted.every((key) => given.includes(key));

interface Contract {
  own: string;
  uses: string[];
  parts: Record<string, Record<string, unknown>>;
  load: Load;
}

export type Load = (urn: string) => Record<string, unknown> | undefined;

const partsOf = (file: Record<string, unknown>): Record<string, Record<string, unknown>> => {
  const section = (name: string): Record<string, unknown> => (isRecord(file[name]) ? file[name] : {});
  return { definitions: section("definitions"), rules: section("rules"), operations: section("operations") };
};

const split = (urn: string): { contract: string; sort: string; name: string } => {
  const [, namespace = "", domain = "", sort = "", name = ""] = urn.split(":");
  return { contract: `urn:${namespace}:${domain}`, sort, name };
};

const resolvePart = (contract: Contract, urn: string, sort: string, path: string): { problems: Problem[]; part?: unknown } => {
  const found = split(urn);
  if (found.sort !== sort) return { problems: [problem(path, "right-sort", `Must name ${sort === "operation" ? "an" : "a"} ${sort}`)] };
  let parts = contract.parts;
  if (found.contract !== contract.own) {
    if (!contract.uses.includes(found.contract)) return { problems: [problem(path, "listed-contract", `Must list ${found.contract} in uses with its version`)] };
    const other = contract.load(found.contract);
    if (other === undefined) return { problems: [] };
    parts = partsOf(other);
  }
  const part = parts[SECTIONS[sort] ?? ""]?.[found.name];
  if (part === undefined) return { problems: [knownPart(path)] };
  const deprecated = found.contract !== contract.own && isRecord(part) && part["deprecated"] === true;
  return { problems: deprecated ? [problem(path, "deprecated-part", `Must not name ${urn}, which its contract marks deprecated`)] : [], part };
};

const resolveType = (contract: Contract, parameters: string[], name: string, given: unknown, path: string): Problem[] => {
  const argumentNames = given === undefined ? [] : keys(given);
  const resolveArguments = (prefix: string): Problem[] => entries(given).flatMap(([key, argument]) => resolveArgument(contract, parameters, argument, `${prefix}/${key}`));
  if (name === "function") {
    if (!isRecord(given) || !sameKeys(argumentNames, ["takes", "gives"]) || !(isRecord(given["takes"]) || given["takes"] === EMPTY)) return [argumentsMatch(path)];
    return [...entries(given["takes"]).flatMap(([key, argument]) => resolveArgument(contract, parameters, argument, `${path}/takes/${key}`)), ...resolveArgument(contract, parameters, given["gives"], `${path}/gives`)];
  }
  if (KINDS.includes(name) || parameters.includes(name)) return [...(argumentNames.length === 0 ? [] : [argumentsMatch(path)]), ...resolveArguments(path)];
  if (!URN.test(name)) return [knownPart(path), ...resolveArguments(path)];
  const { problems, part } = resolvePart(contract, name, "definition", path);
  if (part === undefined) return [...problems, ...resolveArguments(path)];
  const wanted = isRecord(part) ? keys(part["type-parameters"]) : [];
  return [...problems, ...(sameKeys(argumentNames, wanted) ? [] : [argumentsMatch(path)]), ...resolveArguments(path)];
};

const resolveArgument = (contract: Contract, parameters: string[], argument: unknown, path: string): Problem[] => {
  if (typeof argument === "string") return resolveType(contract, parameters, argument, undefined, path);
  return entries(argument).flatMap(([name, given]) => resolveType(contract, parameters, name, given, `${path}/${name}`));
};

const resolveRuleUses = (contract: Contract, uses: unknown, path: string): Problem[] =>
  (Array.isArray(uses) ? uses : []).flatMap((use, index) => entries(use).flatMap(([urn]) => resolvePart(contract, urn, "rule", `${path}/${index}/${urn}`).problems));

const urnsIn = (value: unknown): string[] => {
  if (typeof value === "string") return URN.test(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(urnsIn);
  return entries(value).flatMap(([key, item]) => [...(URN.test(key) ? [key] : []), ...urnsIn(item)]);
};

export const checkReferences = (file: Record<string, unknown>, load: Load): Problem[] => {
  const header = isRecord(file["contract"]) ? file["contract"] : {};
  const own = `urn:${String(header["namespace"])}:${String(header["domain"])}`;
  const contract: Contract = { own, uses: keys(file["uses"]), parts: partsOf(file), load };
  const identified = entries(file["definitions"]).flatMap(([, definition]) => (isRecord(definition) && typeof definition["identifies"] === "string" ? [definition["identifies"]] : []));
  const named = new Set([...urnsIn([file["definitions"], file["rules"], file["operations"]]).map((urn) => split(urn).contract), ...identified]);
  const find = (urn: string): Record<string, unknown> | undefined => {
    const found = split(urn);
    const other = found.contract === own ? file : contract.uses.includes(found.contract) ? load(found.contract) : undefined;
    const part = other === undefined ? undefined : partsOf(other)[SECTIONS[found.sort] ?? ""]?.[found.name];
    return isRecord(part) ? part : undefined;
  };
  return [
    ...contract.uses
      .filter((urn) => urn === own || !named.has(urn))
      .map((urn) => problem(`/uses/${urn}`, "named-contract", "Must be another contract whose parts this contract names")),
    ...entries(contract.parts["definitions"]).flatMap(([name, definition]) => {
      const path = `/definitions/${name}`;
      const fields = isRecord(definition) ? definition : {};
      const parameters = keys(fields["type-parameters"]);
      return [
        ...TYPE_FIELDS.filter((field) => field in fields).flatMap((field) => resolveArgument(contract, parameters, fields[field], `${path}/${field}`)),
        ...TYPE_MAPS.flatMap((field) => entries(fields[field]).flatMap(([key, type]) => resolveArgument(contract, parameters, type, `${path}/${field}/${key}`))),
        ...resolveRuleUses(contract, fields["rules"], `${path}/rules`),
      ];
    }),
    ...entries(contract.parts["rules"]).flatMap(([name, rule]) => {
      const check = isRecord(rule) ? rule["check"] : undefined;
      const parsed = check === "none" || (isRecord(rule) && rule["applies-to"] === "none");
      if (parsed && own === CORE_CONTRACT) return [];
      if (parsed) return [problem(`/rules/${name}`, "parse-rule-in-core", "Must have a check and places, since only the core holds rules that the parse enforces")];
      return typeof check === "string" ? resolvePart(contract, check, "operation", `/rules/${name}/check`).problems : [];
    }),
    ...entries(contract.parts["operations"]).flatMap(([name, operation]) => {
      const path = `/operations/${name}`;
      const fields = isRecord(operation) ? operation : {};
      const parameters = keys(fields["type-parameters"]);
      const outputs = Array.isArray(fields["outputs"]) ? fields["outputs"] : [];
      return [
        ...resolveArgument(contract, parameters, fields["input"], `${path}/input`),
        ...outputs.flatMap((output, index) =>
          entries(output).flatMap(([outputName, value]) => {
            const at = `${path}/outputs/${index}/${outputName}`;
            const given = isRecord(value) ? value : {};
            return [...(given["value"] === "none" ? [] : resolveArgument(contract, parameters, given["value"], `${at}/value`)), ...resolveRuleUses(contract, given["rules"], `${at}/rules`)];
          }),
        ),
        ...resolveRuleUses(contract, fields["rules"], `${path}/rules`),
      ];
    }),
    ...checkRuleArguments(own, file, find),
    ...checkCycles(own, file, find),
    ...checkMessageParameters(file, find),
    ...checkIdentity(own, file, find, (urn) => (urn === own ? file : load(urn))),
    ...checkBodies(
      contract.parts["operations"] ?? {},
      find,
      (urn, sort, path) => resolvePart(contract, urn, sort, path),
      (parameters, type, path) => resolveArgument(contract, parameters, type, path),
    ),
  ];
};
