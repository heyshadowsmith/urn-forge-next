import { EMPTY, isRecord } from "../contract/check.ts";
import { Decimal } from "../contract/decimal.ts";
import { type ContractFile, checkContractSet, type Problem } from "../contract/header.ts";
import type { DefinitionIr, DomainModel, JsonType, Kind, PropertyIr, RuleUseIr, TypeIr, ValueIr, VariantIr } from "./model.ts";

const KINDS: Kind[] = ["boolean", "decimal", "string", "object", "array", "map", "union"];
const PRIMS = ["boolean", "decimal", "string"] as const;
const URN = /^urn:[a-z0-9-]+:[a-z0-9-]+:(definition|rule|operation):[a-z0-9-]+$/u;
const REQUIRED = "urn:urn-forge:core:rule:required";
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

export const typeIr = (expression: unknown): TypeIr => {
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
    typeParameters: Object.fromEntries(entries(part["type-parameters"]).map(([name, kinds]) => [name, Array.isArray(kinds) ? (kinds as Kind[]) : "any"])),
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

export const modelOf = (contract: Part, find: Find): DomainModel => {
  const header = isRecord(contract["contract"]) ? contract["contract"] : {};
  const urn = `urn:${text(header["namespace"])}:${text(header["domain"])}`;
  const compatibility = isRecord(header["compatibility"]) ? header["compatibility"] : {};
  const kindOf = createKinds(find);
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
  };
};

export interface Built {
  problems: Record<string, Problem[]>;
  models?: Record<string, DomainModel>;
}

export const buildModels = (files: ContractFile[]): Built => {
  const { problems, contracts } = checkContractSet(files);
  if (Object.values(problems).some((found) => found.some((problem) => problem.severity === "error"))) return { problems };
  const find: Find = (urn) => {
    const [, namespace = "", domain = "", sort = "", name = ""] = urn.split(":");
    const section = contracts.get(`urn:${namespace}:${domain}`)?.contract[`${sort}s`];
    const part = isRecord(section) ? section[name] : undefined;
    return isRecord(part) ? part : undefined;
  };
  const given = new Set(files.map((file) => file.name));
  return { problems, models: Object.fromEntries([...contracts.values()].filter(({ name }) => given.has(name)).map(({ name, contract }) => [name, modelOf(contract, find)])) };
};
