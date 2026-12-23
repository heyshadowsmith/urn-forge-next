import { readFileSync } from "node:fs";
import { NONE, isRecord } from "../contract/problem.ts";
import { Decimal } from "../contracts/runtime.ts";
import { type CheckedSet, type ContractFile, checkContractSet, type Problem } from "../contract/check-set.ts";
import { type DefinitionModel, type DomainModel, type JsonType, type TypeKind, type MessageModel, type OperationModel, type OutputModel, type PropertyModel, type RuleModel, type RuleUseModel, TAG, type TypeModel, type ValueModel, type VariantModel } from "./model.ts";

const KINDS: TypeKind[] = ["boolean", "decimal", "string", "object", "array", "map", "union"];
const PRIMS = ["boolean", "decimal", "string"] as const;
const URN = /^urn:[a-z0-9-]+:[a-z0-9-]+:(definition|rule|operation):[a-z0-9-]+$/u;
const REQUIRED = "urn:urn-smith:core:rule:required-properties";
const RESERVED: Record<string, string[]> = { operation: ["input"], output: ["input", "output"] };
const JSON_OF: Record<TypeKind, JsonType | undefined> = { boolean: "boolean", decimal: "number", string: "string", object: "object", map: "object", array: "array", union: undefined };

type Part = Record<string, unknown>;
type FindPart = (urn: string) => Part | undefined;

const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
const text = (value: unknown): string => (typeof value === "string" ? value : "");

const valueModel = (value: unknown): ValueModel => {
  if (value instanceof Decimal) return { decimal: value.toString() };
  if (typeof value === "string") return { string: value };
  if (typeof value === "boolean") return { boolean: value };
  if (Array.isArray(value)) return { list: value.map(valueModel) };
  return { map: Object.fromEntries(entries(value).map(([name, inner]) => [name, valueModel(inner)])) };
};

const strings = (value: ValueModel | undefined): string[] => (value !== undefined && "list" in value ? value.list.flatMap((item) => ("string" in item ? [item.string] : [])) : []);

const typeModel = (expression: unknown): TypeModel => {
  if (typeof expression === "string") {
    if ((PRIMS as readonly string[]).includes(expression)) return { kind: expression as (typeof PRIMS)[number] };
    return URN.test(expression) ? { ref: expression, arguments: {} } : { parameter: expression };
  }
  const [[name, given] = ["", undefined]] = entries(expression);
  return { ref: name, arguments: Object.fromEntries(entries(given).map(([key, type]) => [key, typeModel(type)])) };
};

const substitute = (type: TypeModel, given: Record<string, TypeModel>): TypeModel => {
  const map = (types: Record<string, TypeModel>): Record<string, TypeModel> => Object.fromEntries(Object.entries(types).map(([name, inner]) => [name, substitute(inner, given)]));
  if ("parameter" in type) return given[type.parameter] ?? type;
  if ("ref" in type) return { ref: type.ref, arguments: map(type.arguments) };
  return type;
};

const message = (template: unknown): MessageModel =>
  text(template)
    .split(/(\{[^{}]*\})/u)
    .filter((piece) => piece !== "")
    .map((piece) => (/^\{[^{}]*\}$/u.test(piece) ? { parameter: piece.slice(1, -1) } : piece));

type RuleUses = (rules: unknown) => RuleUseModel[];

const createRuleUses = (find: FindPart, kindOf: (type: TypeModel) => TypeKind | undefined): RuleUses => {
  const memberOf = (type: TypeModel | undefined, member: (part: Part) => unknown): TypeModel | undefined => {
    if (type === undefined || !("ref" in type)) return undefined;
    const part = find(type.ref);
    if (part === undefined) return undefined;
    const found = member(part);
    if (found !== undefined) return substitute(typeModel(found), type.arguments);
    return (KINDS as unknown[]).includes(part["type"]) ? undefined : memberOf(substitute(typeModel(part["type"]), type.arguments), member);
  };
  const property = (type: TypeModel | undefined, name: string): TypeModel | undefined => memberOf(type, (part) => (isRecord(part["properties"]) ? part["properties"][name] : undefined));
  const argument = (value: unknown, type: TypeModel | undefined): ValueModel => {
    const kind = type === undefined ? undefined : kindOf(type);
    if (kind === "array" && (value === NONE || Array.isArray(value))) {
      const item = memberOf(type, (part) => part["items"]);
      return { list: (Array.isArray(value) ? value : []).map((each) => argument(each, item)) };
    }
    if (kind === "map" && (value === NONE || isRecord(value))) {
      const item = memberOf(type, (part) => part["values"]);
      return { map: Object.fromEntries(entries(value).map(([name, each]) => [name, argument(each, item)])) };
    }
    return kind === "object" && isRecord(value) ? { map: Object.fromEntries(entries(value).map(([name, each]) => [name, argument(each, property(type, name))])) } : valueModel(value);
  };
  return (rules) =>
    (Array.isArray(rules) ? rules : []).map((use) => {
      const [[rule, given] = ["", undefined]] = entries(use);
      const input = typeModel(find(text(find(rule)?.["check"]))?.["input"]);
      return { rule, arguments: given === NONE ? {} : Object.fromEntries(entries(given).map(([name, value]) => [name, argument(value, property(input, name))])) };
    });
};

const createKinds = (find: FindPart) => {
  const kindOfPart = (urn: string, seen: Set<string>): TypeKind | undefined => {
    if (seen.has(urn)) return undefined;
    seen.add(urn);
    const type = find(urn)?.["type"];
    if (typeof type === "string" && (KINDS as string[]).includes(type)) return type as TypeKind;
    const narrowed = typeModel(type);
    return "ref" in narrowed ? kindOfPart(narrowed.ref, seen) : undefined;
  };
  return (type: TypeModel): TypeKind | undefined => {
    if ("kind" in type) return type.kind;
    return "ref" in type ? kindOfPart(type.ref, new Set()) : undefined;
  };
};

const definitionModel = (urn: string, part: Part, kindOf: (type: TypeModel) => TypeKind | undefined, ruleUses: RuleUses): DefinitionModel => {
  const type = part["type"];
  const own = typeof type === "string" && (KINDS as string[]).includes(type);
  const narrows = own ? undefined : typeModel(type);
  const kind = own ? (type as TypeKind) : narrows === undefined ? undefined : kindOf(narrows);
  if (kind === undefined) throw new Error(`${urn} has no base kind`);
  const rules = ruleUses(part["rules"]);
  const required = rules.flatMap((use) => (use.rule === REQUIRED ? strings(use.arguments["properties"]) : []));
  const typesOf = (field: string): [string, TypeModel][] => entries(part[field]).map(([name, member]) => [name, typeModel(member)]);
  const properties = typesOf("properties").map(([name, member]): [string, PropertyModel] => [name, { type: member, required: required.includes(name) }]);
  const tagged = part["untagged"] !== true;
  const variants = typesOf("variants").map(([name, member]): [string, VariantModel] => {
    const json = tagged ? undefined : JSON_OF[kindOf(member) ?? "union"];
    return [name, json === undefined ? { type: member } : { type: member, json }];
  });
  const optional = (field: string, value: unknown): Partial<DefinitionModel> => (value === undefined ? {} : { [field]: value });
  const typeOf = (field: string): TypeModel | undefined => (part[field] === undefined ? undefined : typeModel(part[field]));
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
    ...optional("tag", kind === "union" && own && tagged ? TAG : undefined),
    ...optional("identifier", part["identifier"]),
    ...optional("identifies", part["identifies"]),
    rules,
    deprecated: part["deprecated"] === true,
  };
};

const typeParameters = (part: Part): Record<string, TypeKind[] | "any"> =>
  Object.fromEntries(entries(part["type-parameters"]).map(([name, kinds]) => [name, Array.isArray(kinds) ? (kinds as TypeKind[]) : "any"]));

const ruleModel = (urn: string, part: Part, find: FindPart, ruleUses: RuleUses): RuleModel => {
  const appliesTo = Array.isArray(part["applies-to"]) ? part["applies-to"].map(String) : [];
  const reserved = new Set(appliesTo.flatMap((place) => RESERVED[place] ?? ["value"]));
  const check = text(part["check"]);
  const input = typeModel(find(check)?.["input"]);
  const shape = "ref" in input ? find(input.ref) : undefined;
  const required = ruleUses(shape?.["rules"]).flatMap((use) => (use.rule === REQUIRED ? strings(use.arguments["properties"]) : []));
  const given = "ref" in input ? input.arguments : {};
  const parameters = entries(shape?.["properties"])
    .filter(([name]) => !reserved.has(name))
    .map(([name, type]): [string, PropertyModel] => [name, { type: substitute(typeModel(type), given), required: required.includes(name) }]);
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

const operationModel = (urn: string, part: Part, ruleUses: RuleUses): OperationModel => {
  const outputs = (Array.isArray(part["outputs"]) ? part["outputs"] : []).flatMap((output) =>
    entries(output).map(([outputName, fields]): OutputModel => {
      const field = isRecord(fields) ? fields : {};
      const when = field["when"];
      const value = field["value"];
      return {
        name: outputName,
        ...(value === NONE ? {} : { value: typeModel(value) }),
        rules: ruleUses(field["rules"]),
        when: when === "always" || when === "otherwise" ? when : { operation: text(when) },
      };
    }),
  );
  return {
    urn,
    description: text(part["description"]),
    intent: text(part["intent"]),
    typeParameters: typeParameters(part),
    input: typeModel(part["input"]),
    outputs,
    rules: ruleUses(part["rules"]),
    deprecated: part["deprecated"] === true,
  };
};

const modelOf = (contract: Part, find: FindPart): DomainModel => {
  const header = isRecord(contract["contract"]) ? contract["contract"] : {};
  const urn = `urn:${text(header["namespace"])}:${text(header["domain"])}`;
  const kindOf = createKinds(find);
  const ruleUses = createRuleUses(find, kindOf);
  return {
    contract: {
      urn,
      namespace: text(header["namespace"]),
      domain: text(header["domain"]),
      version: text(header["version"]),
      description: text(header["description"]),
      intent: text(header["intent"]),
    },
    uses: Object.fromEntries(entries(contract["uses"]).map(([other, version]) => [other, text(version)])),
    definitions: Object.fromEntries(entries(contract["definitions"]).map(([name, part]) => [name, definitionModel(`${urn}:definition:${name}`, isRecord(part) ? part : {}, kindOf, ruleUses)])),
    rules: Object.fromEntries(entries(contract["rules"]).map(([name, part]) => [name, ruleModel(`${urn}:rule:${name}`, isRecord(part) ? part : {}, find, ruleUses)])),
    operations: Object.fromEntries(entries(contract["operations"]).map(([name, part]) => [name, operationModel(`${urn}:operation:${name}`, isRecord(part) ? part : {}, ruleUses)])),
  };
};

export interface Built {
  problems: Record<string, Problem[]>;
  models?: Record<string, DomainModel>;
}

const findIn =
  (contracts: CheckedSet["contracts"]): FindPart =>
  (urn) => {
    const [, namespace = "", domain = "", sort = "", name = ""] = urn.split(":");
    const section = contracts.get(`urn:${namespace}:${domain}`)?.contract[`${sort}s`];
    const part = isRecord(section) ? section[name] : undefined;
    return isRecord(part) ? part : undefined;
  };

export const coreModel = (): DomainModel => {
  const { contracts } = checkContractSet([]);
  const core = contracts.get("urn:urn-smith:core");
  if (core === undefined) throw new Error("The core contract does not load");
  return modelOf(core.contract, findIn(contracts));
};

const ownContractModel = (file: string): DomainModel => {
  const text = readFileSync(new URL(`../contracts/${file}`, import.meta.url), "utf8");
  const model = buildModels([{ name: file, text }]).models?.[file];
  if (model === undefined) throw new Error(`The contract ${file} does not build`);
  return model;
};

export const checkingModel = (): DomainModel => ownContractModel("contract-checking.contract.yaml");

export const scenarioModel = (): DomainModel => ownContractModel("scenario-checking.contract.yaml");

export const buildModels = (files: ContractFile[]): Built => {
  const { problems, contracts } = checkContractSet(files);
  if (Object.values(problems).some((found) => found.some((problem) => problem.severity === "error"))) return { problems };
  const find = findIn(contracts);
  const given = new Set(files.map((file) => file.name));
  return { problems, models: Object.fromEntries([...contracts.values()].filter(({ name }) => given.has(name)).map(({ name, contract }) => [name, modelOf(contract, find)])) };
};
