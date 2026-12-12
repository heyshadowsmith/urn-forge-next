import { readFileSync } from "node:fs";
import { checkBodies } from "../contract/bodies.ts";
import { EMPTY, isRecord } from "../contract/check.ts";
import { Decimal } from "../emit/domain/runtime.ts";
import { type CheckedSet, type ContractFile, checkContractSet, type Problem } from "../contract/header.ts";
import type { Type } from "../contract/types.ts";
import type { BodyIr, DefinitionIr, DomainModel, JsonType, Kind, MessageIr, OperationIr, OutputIr, PropertyIr, RuleIr, RuleUseIr, TypeIr, ValueIr, VariantIr } from "./model.ts";

const KINDS: Kind[] = ["boolean", "decimal", "string", "object", "array", "map", "union"];
const PRIMS = ["boolean", "decimal", "string"] as const;
const URN = /^urn:[a-z0-9-]+:[a-z0-9-]+:(definition|rule|operation):[a-z0-9-]+$/u;
const CORE_OPERATION = "urn:urn-forge:core:operation:";
const REQUIRED = "urn:urn-forge:core:rule:required";
const RESERVED: Record<string, string[]> = { operation: ["input"], output: ["input", "output"] };
const JSON_OF: Record<Kind, JsonType | undefined> = { boolean: "boolean", decimal: "number", string: "string", object: "object", map: "object", array: "array", union: undefined };

type Part = Record<string, unknown>;
type Find = (urn: string) => Part | undefined;

const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
const text = (value: unknown): string => (typeof value === "string" ? value : "");

const valueIr = (value: unknown): ValueIr => {
  if (value instanceof Decimal) return { decimal: value.toString() };
  if (typeof value === "string") return { string: value };
  if (typeof value === "boolean") return { boolean: value };
  if (Array.isArray(value)) return { list: value.map(valueIr) };
  return { map: Object.fromEntries(entries(value).map(([name, inner]) => [name, valueIr(inner)])) };
};

const strings = (value: ValueIr | undefined): string[] => (value !== undefined && "list" in value ? value.list.flatMap((item) => ("string" in item ? [item.string] : [])) : []);

const typeIr = (expression: unknown): TypeIr => {
  if (typeof expression === "string") {
    if ((PRIMS as readonly string[]).includes(expression)) return { kind: expression as (typeof PRIMS)[number] };
    return URN.test(expression) ? { ref: expression, arguments: {} } : { parameter: expression };
  }
  const [[name, given] = ["", undefined]] = entries(expression);
  if (name === "function") {
    const takes = isRecord(given) ? given["takes"] : undefined;
    return { function: { takes: Object.fromEntries(entries(takes).map(([key, type]) => [key, typeIr(type)])), gives: typeIr(isRecord(given) ? given["gives"] : undefined) } };
  }
  return { ref: name, arguments: Object.fromEntries(entries(given).map(([key, type]) => [key, typeIr(type)])) };
};

const engineIr = (type: Type): TypeIr => {
  const map = (types: Record<string, Type>): Record<string, TypeIr> => Object.fromEntries(Object.entries(types).map(([name, inner]) => [name, engineIr(inner)]));
  switch (type.k) {
    case "prim":
      return { kind: type.name as "boolean" | "decimal" | "string" };
    case "list":
      return { list: engineIr(type.item) };
    case "map":
      return { map: engineIr(type.value) };
    case "def":
      return { ref: type.urn, arguments: map(type.args) };
    case "fn":
      return { function: { takes: map(type.takes), gives: engineIr(type.gives) } };
    case "param":
      return { parameter: type.name };
    case "var":
      return { open: type.kinds as Kind[] | "any" };
    default:
      return { open: "any" };
  }
};

const substitute = (type: TypeIr, given: Record<string, TypeIr>): TypeIr => {
  const map = (types: Record<string, TypeIr>): Record<string, TypeIr> => Object.fromEntries(Object.entries(types).map(([name, inner]) => [name, substitute(inner, given)]));
  if ("parameter" in type) return given[type.parameter] ?? type;
  if ("ref" in type) return { ref: type.ref, arguments: map(type.arguments) };
  if ("function" in type) return { function: { takes: map(type.function.takes), gives: substitute(type.function.gives, given) } };
  if ("list" in type) return { list: substitute(type.list, given) };
  if ("map" in type) return { map: substitute(type.map, given) };
  return type;
};

const message = (template: unknown): MessageIr =>
  text(template)
    .split(/(\{[^{}]*\})/u)
    .filter((piece) => piece !== "")
    .map((piece) => (/^\{[^{}]*\}$/u.test(piece) ? { parameter: piece.slice(1, -1) } : piece));

const ruleUses = (rules: unknown): RuleUseIr[] =>
  (Array.isArray(rules) ? rules : []).map((use) => {
    const [[rule, given] = ["", undefined]] = entries(use);
    return { rule, arguments: given === EMPTY ? {} : Object.fromEntries(entries(given).map(([name, value]) => [name, valueIr(value)])) };
  });

const createKinds = (find: Find) => {
  const kindOfPart = (urn: string, seen: Set<string>): Kind | undefined => {
    if (seen.has(urn)) return undefined;
    seen.add(urn);
    const type = find(urn)?.["type"];
    if (typeof type === "string" && (KINDS as string[]).includes(type)) return type as Kind;
    const narrowed = typeIr(type);
    return "ref" in narrowed ? kindOfPart(narrowed.ref, seen) : undefined;
  };
  return (type: TypeIr): Kind | undefined => {
    if ("kind" in type) return type.kind;
    return "ref" in type ? kindOfPart(type.ref, new Set()) : undefined;
  };
};

const definitionIr = (urn: string, part: Part, kindOf: (type: TypeIr) => Kind | undefined): DefinitionIr => {
  const type = part["type"];
  const own = typeof type === "string" && (KINDS as string[]).includes(type);
  const narrows = own ? undefined : typeIr(type);
  const kind = own ? (type as Kind) : narrows === undefined ? undefined : kindOf(narrows);
  if (kind === undefined) throw new Error(`${urn} has no base kind`);
  const rules = ruleUses(part["rules"]);
  const required = rules.flatMap((use) => (use.rule === REQUIRED ? strings(use.arguments["properties"]) : []));
  const typesOf = (field: string): [string, TypeIr][] => entries(part[field]).map(([name, member]) => [name, typeIr(member)]);
  const properties = typesOf("properties").map(([name, member]): [string, PropertyIr] => [name, { type: member, required: required.includes(name) }]);
  const tagged = typeof part["tag"] === "string";
  const variants = typesOf("variants").map(([name, member]): [string, VariantIr] => {
    const json = tagged ? undefined : JSON_OF[kindOf(member) ?? "union"];
    return [name, json === undefined ? { type: member } : { type: member, json }];
  });
  const optional = (field: string, value: unknown): Partial<DefinitionIr> => (value === undefined ? {} : { [field]: value });
  const typeOf = (field: string): TypeIr | undefined => (part[field] === undefined ? undefined : typeIr(part[field]));
  return {
    urn,
    description: text(part["description"]),
    intent: text(part["intent"]),
    kind,
    ...optional("narrows", narrows),
    typeParameters: typeParameters(part),
    ...optional("properties", part["properties"] === undefined ? undefined : Object.fromEntries(properties)),
    ...optional("items", typeOf("items")),
    ...optional("keys", typeOf("keys")),
    ...optional("values", typeOf("values")),
    ...optional("variants", part["variants"] === undefined ? undefined : Object.fromEntries(variants)),
    ...optional("tag", part["tag"]),
    ...optional("identifier", part["identifier"]),
    ...optional("identifies", part["identifies"]),
    rules,
    deprecated: part["deprecated"] === true,
  };
};

const typeParameters = (part: Part): Record<string, Kind[] | "any"> =>
  Object.fromEntries(entries(part["type-parameters"]).map(([name, kinds]) => [name, Array.isArray(kinds) ? (kinds as Kind[]) : "any"]));

const ruleIr = (urn: string, part: Part, find: Find): RuleIr => {
  const appliesTo = Array.isArray(part["applies-to"]) ? part["applies-to"].map(String) : [];
  const reserved = new Set(appliesTo.flatMap((place) => RESERVED[place] ?? ["value"]));
  const check = text(part["check"]);
  const input = typeIr(find(check)?.["input"]);
  const shape = "ref" in input ? find(input.ref) : undefined;
  const required = ruleUses(shape?.["rules"]).flatMap((use) => (use.rule === REQUIRED ? strings(use.arguments["properties"]) : []));
  const given = "ref" in input ? input.arguments : {};
  const parameters = entries(shape?.["properties"])
    .filter(([name]) => !reserved.has(name))
    .map(([name, type]): [string, PropertyIr] => [name, { type: substitute(typeIr(type), given), required: required.includes(name) }]);
  return {
    urn,
    description: text(part["description"]),
    intent: text(part["intent"]),
    appliesTo,
    check,
    parameters: Object.fromEntries(parameters),
    failureMessage: message(part["failure-message"]),
    fix: message(part["fix"]),
    severity: part["severity"] === "warning" ? "warning" : "error",
    deprecated: part["deprecated"] === true,
  };
};

const createBodies = (types: Map<string, Type>) => {
  const typeAt = (at: string): TypeIr => engineIr(types.get(at) ?? { k: "unknown" });
  const mapOf = (given: unknown, at: (name: string) => string, each: (node: unknown, path: string) => BodyIr): Record<string, BodyIr> =>
    Object.fromEntries(entries(given === EMPTY ? {} : given).map(([name, node]) => [name, each(node, at(name))]));
  const argument = (node: unknown, at: string): BodyIr => {
    if (isRecord(node) && "each" in node && "gives" in node) {
      return { each: Object.fromEntries(entries(node["each"]).map(([name, bound]) => [name, text(bound)])), gives: body(node["gives"], `${at}/gives`), type: typeAt(at) };
    }
    return body(node, at);
  };
  const body = (node: unknown, at: string): BodyIr => {
    const [[head, value] = ["", undefined]] = entries(node);
    const type = typeAt(at);
    if (head === "path") return { path: text(value).split("."), type };
    if (head === "decimal" || head === "string" || head === "boolean") return { literal: valueIr(value), type };
    const given = isRecord(value) ? value : {};
    if (head === "value") return { value: given["is"] === "none" && "list" in type ? { list: [] } : given["is"] === "none" && "map" in type ? { map: {} } : valueIr(given["is"]), definition: typeIr(given["definition"]), type };
    if (head === "let") return { let: text(given["name"]), value: body(given["value"], `${at}/let/value`), in: body(given["in"], `${at}/let/in`), type };
    const call = `${at}/${head}`;
    if (head === `${CORE_OPERATION}make`) return { make: typeIr(given["definition"]), properties: mapOf(given["properties"], (name) => `${call}/properties/${name}`, argument), type };
    if (head === `${CORE_OPERATION}apply`) return { apply: body(given["function"], `${call}/function`), with: mapOf(given["with"], (name) => `${call}/with/${name}`, argument), type };
    const bound = `${call}#type/`;
    const typeArguments = Object.fromEntries([...types.keys()].filter((key) => key.startsWith(bound)).map((key) => [key.slice(bound.length), typeAt(key)]));
    return { call: head, with: mapOf(value, (name) => `${call}/${name}`, argument), ...(Object.keys(typeArguments).length === 0 ? {} : { typeArguments }), type };
  };
  return body;
};

const operationIr = (urn: string, name: string, part: Part, types: Map<string, Type>): OperationIr => {
  const body = createBodies(types);
  const outputs = (Array.isArray(part["outputs"]) ? part["outputs"] : []).flatMap((output, index) =>
    entries(output).map(([outputName, fields]): OutputIr => {
      const field = isRecord(fields) ? fields : {};
      const when = field["when"];
      const value = field["value"];
      return {
        name: outputName,
        ...(value === EMPTY ? {} : { value: typeIr(value) }),
        rules: ruleUses(field["rules"]),
        when: when === "always" || when === "otherwise" ? when : body(when, `/operations/${name}/outputs/${index}/${outputName}/when`),
      };
    }),
  );
  return {
    urn,
    description: text(part["description"]),
    intent: text(part["intent"]),
    typeParameters: typeParameters(part),
    input: typeIr(part["input"]),
    outputs,
    rules: ruleUses(part["rules"]),
    body: part["body"] === EMPTY ? "none" : body(part["body"], `/operations/${name}/body`),
    deprecated: part["deprecated"] === true,
  };
};

const modelOf = (contract: Part, find: Find): DomainModel => {
  const header = isRecord(contract["contract"]) ? contract["contract"] : {};
  const urn = `urn:${text(header["namespace"])}:${text(header["domain"])}`;
  const compatibility = isRecord(header["compatibility"]) ? header["compatibility"] : {};
  const kindOf = createKinds(find);
  const types = new Map<string, Map<string, Type>>();
  const operations = isRecord(contract["operations"]) ? contract["operations"] : {};
  checkBodies(operations, find, (part) => ({ problems: [], part: find(part) }), () => [], (name, found) => types.set(name, found));
  return {
    contract: {
      urn,
      namespace: text(header["namespace"]),
      domain: text(header["domain"]),
      version: text(header["version"]),
      description: text(header["description"]),
      intent: text(header["intent"]),
      callers: compatibility["callers"] === "ignore-unknown" ? "ignore-unknown" : "refuse-unknown",
    },
    uses: Object.fromEntries(entries(contract["uses"]).map(([other, version]) => [other, text(version)])),
    definitions: Object.fromEntries(entries(contract["definitions"]).map(([name, part]) => [name, definitionIr(`${urn}:definition:${name}`, isRecord(part) ? part : {}, kindOf)])),
    rules: Object.fromEntries(entries(contract["rules"]).map(([name, part]) => [name, ruleIr(`${urn}:rule:${name}`, isRecord(part) ? part : {}, find)])),
    operations: Object.fromEntries(entries(contract["operations"]).map(([name, part]) => [name, operationIr(`${urn}:operation:${name}`, name, isRecord(part) ? part : {}, types.get(name) ?? new Map())])),
  };
};

export interface Built {
  problems: Record<string, Problem[]>;
  models?: Record<string, DomainModel>;
}

const findIn =
  (contracts: CheckedSet["contracts"]): Find =>
  (urn) => {
    const [, namespace = "", domain = "", sort = "", name = ""] = urn.split(":");
    const section = contracts.get(`urn:${namespace}:${domain}`)?.contract[`${sort}s`];
    const part = isRecord(section) ? section[name] : undefined;
    return isRecord(part) ? part : undefined;
  };

export const coreModel = (): DomainModel => {
  const { contracts } = checkContractSet([]);
  const core = contracts.get("urn:urn-forge:core");
  if (core === undefined) throw new Error("The core contract does not load");
  return modelOf(core.contract, findIn(contracts));
};

const toolModel = (file: string): DomainModel => {
  const text = readFileSync(new URL(`../contract/${file}`, import.meta.url), "utf8");
  const model = buildModels([{ name: file, text }]).models?.[file];
  if (model === undefined) throw new Error(`The contract ${file} does not build`);
  return model;
};

export const checkingModel = (): DomainModel => toolModel("contract-checking.contract.yaml");

export const scenarioModel = (): DomainModel => toolModel("scenario-checking.contract.yaml");

export const buildModels = (files: ContractFile[]): Built => {
  const { problems, contracts } = checkContractSet(files);
  if (Object.values(problems).some((found) => found.some((problem) => problem.severity === "error"))) return { problems };
  const find = findIn(contracts);
  const given = new Set(files.map((file) => file.name));
  return { problems, models: Object.fromEntries([...contracts.values()].filter(({ name }) => given.has(name)).map(({ name, contract }) => [name, modelOf(contract, find)])) };
};
