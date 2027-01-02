import { NONE, isRecord } from "../contract/problem.ts";
import { entries, list } from "../contract/types.ts";
import { Decimal } from "../contracts/runtime.ts";
import { type CheckedSet, type ContractFile, checkContractSet, type Problem } from "../contract/check-set.ts";
import { type DefinitionModel, type DomainModel, KINDS, type LifecycleModel, type TypeKind, type MessageModel, type OperationModel, type OutputModel, type PropertyModel, type RuleModel, type RuleUseModel, TAG, type TypeModel, type ValueModel } from "./model.ts";
import { filled } from "./find.ts";
import { CORE, PART_URN, partName } from "./parts.ts";
import { statesOf, transitionsOf } from "../contract/lifecycles.ts";
import { requiredNames } from "./required.ts";

const PRIMS = ["boolean", "decimal", "string"] as const;
const RESERVED: Record<string, string[]> = { operation: ["input"], output: ["input", "output"] };

type Part = Record<string, unknown>;
type FindPart = (urn: string) => Part | undefined;

const partOf = (value: unknown): Part => (isRecord(value) ? value : {});
const mapped = <T>(value: unknown, make: (item: unknown, name: string) => T): Record<string, T> => Object.fromEntries(entries(value).map(([name, item]) => [name, make(item, name)]));
const text = (value: unknown): string => (typeof value === "string" ? value : "");

const valueModel = (value: unknown): ValueModel => {
  if (value instanceof Decimal) return { decimal: value.toString() };
  if (typeof value === "string") return { string: value };
  if (typeof value === "boolean") return { boolean: value };
  if (Array.isArray(value)) return { list: value.map(valueModel) };
  return { map: mapped(value, valueModel) };
};

const typeModel = (expression: unknown): TypeModel => {
  if (typeof expression === "string") {
    if ((PRIMS as readonly string[]).includes(expression)) return { kind: expression as (typeof PRIMS)[number] };
    return PART_URN.test(expression) ? { ref: expression, arguments: {} } : { parameter: expression };
  }
  const [[name, given] = ["", undefined]] = entries(expression);
  return { ref: name, arguments: mapped(given, typeModel) };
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
    if (found !== undefined) return filled(typeModel(found), type.arguments);
    return (KINDS as unknown[]).includes(part["type"]) ? undefined : memberOf(filled(typeModel(part["type"]), type.arguments), member);
  };
  const property = (type: TypeModel | undefined, name: string): TypeModel | undefined => memberOf(type, (part) => partOf(part["properties"])[name]);
  const argument = (value: unknown, type: TypeModel | undefined): ValueModel => {
    const kind = type === undefined ? undefined : kindOf(type);
    if (kind === "array" && (value === NONE || Array.isArray(value))) {
      const item = memberOf(type, (part) => part["items"]);
      return { list: list(value).map((each) => argument(each, item)) };
    }
    if (kind === "map" && (value === NONE || isRecord(value))) {
      const item = memberOf(type, (part) => part["values"]);
      return { map: mapped(value, (each) => argument(each, item)) };
    }
    return kind === "object" && isRecord(value) ? { map: mapped(value, (each, name) => argument(each, property(type, name))) } : valueModel(value);
  };
  return (rules) =>
    list(rules).map((use) => {
      const [[rule, given] = ["", undefined]] = entries(use);
      const input = typeModel(find(text(find(rule)?.["check"]))?.["input"]);
      return { rule, arguments: mapped(given, (value, name) => argument(value, property(input, name))) };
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

const described = (urn: string, part: Part) => ({ urn, description: text(part["description"]), intent: text(part["intent"]) });

const typeParameters = (part: Part): Record<string, TypeKind[] | "any"> => mapped(part["type-parameters"], (kinds) => (Array.isArray(kinds) ? (kinds as TypeKind[]) : "any"));

const definitionModel = (urn: string, part: Part, kindOf: (type: TypeModel) => TypeKind | undefined, ruleUses: RuleUses): DefinitionModel => {
  const type = part["type"];
  const own = KINDS.find((kind) => kind === type);
  const narrows = typeModel(type);
  const kind = own ?? kindOf(narrows);
  if (kind === undefined) throw new Error(`${urn} has no base kind`);
  const rules = ruleUses(part["rules"]);
  const required = requiredNames(rules);
  const optional = (field: string, make: (value: unknown) => unknown): Partial<DefinitionModel> => (part[field] === undefined ? {} : { [field]: make(part[field]) });
  return {
    ...described(urn, part),
    kind,
    ...(own === undefined ? { narrows } : {}),
    typeParameters: typeParameters(part),
    ...optional("properties", (value) => mapped(value, (member, name) => ({ type: typeModel(member), required: required.includes(name) }))),
    ...optional("items", typeModel),
    ...optional("keys", typeModel),
    ...optional("values", typeModel),
    ...optional("variants", (value) => mapped(value, (member) => ({ type: typeModel(member) }))),
    ...(own === "union" ? { tag: TAG } : {}),
    ...optional("identifier", String),
    ...optional("identifies", String),
    rules,
    deprecated: part["deprecated"] === true,
  };
};

const ruleModel = (urn: string, part: Part, find: FindPart, ruleUses: RuleUses): RuleModel => {
  const appliesTo = list(part["applies-to"]).map(String);
  const reserved = new Set(appliesTo.flatMap((place) => RESERVED[place] ?? ["value"]));
  const check = text(part["check"]);
  const input = typeModel(find(check)?.["input"]);
  const shape = "ref" in input ? find(input.ref) : undefined;
  const required = requiredNames(ruleUses(shape?.["rules"]));
  const given = "ref" in input ? input.arguments : {};
  const parameters = entries(shape?.["properties"])
    .filter(([name]) => !reserved.has(name))
    .map(([name, type]): [string, PropertyModel] => [name, { type: filled(typeModel(type), given), required: required.includes(name) }]);
  return {
    ...described(urn, part),
    appliesTo,
    check,
    parameters: Object.fromEntries(parameters),
    failureMessage: message(part["failure-message"]),
    severity: part["severity"] === "warning" ? "warning" : "error",
    deprecated: part["deprecated"] === true,
  };
};

const operationModel = (urn: string, part: Part, ruleUses: RuleUses): OperationModel => {
  const outputs = list(part["outputs"]).flatMap((output) =>
    entries(output).map(([outputName, fields]): OutputModel => {
      const field = partOf(fields);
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
    ...described(urn, part),
    typeParameters: typeParameters(part),
    input: typeModel(part["input"]),
    outputs,
    rules: ruleUses(part["rules"]),
    deprecated: part["deprecated"] === true,
  };
};

const lifecycleModel = (urn: string, part: Part, find: FindPart): LifecycleModel => {
  const [subject, stateProperty] = [text(part["subject"]), text(part["state-property"])];
  const states = (field: string): string[] => list(part[field]).map(String);
  return {
    ...described(urn, part),
    subject,
    stateProperty,
    states: statesOf(find, subject, stateProperty),
    initial: states("initial"),
    final: states("final"),
    transitions: transitionsOf(part),
  };
};

const modelOf = (contract: Part, find: FindPart): DomainModel => {
  const header = partOf(contract["contract"]);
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
    uses: mapped(contract["uses"], text),
    definitions: mapped(contract["definitions"], (part, name) => definitionModel(`${urn}:definition:${name}`, partOf(part), kindOf, ruleUses)),
    rules: mapped(contract["rules"], (part, name) => ruleModel(`${urn}:rule:${name}`, partOf(part), find, ruleUses)),
    operations: mapped(contract["operations"], (part, name) => operationModel(`${urn}:operation:${name}`, partOf(part), ruleUses)),
    ...(entries(contract["lifecycles"]).length === 0 ? {} : { lifecycles: mapped(contract["lifecycles"], (part, name) => lifecycleModel(`${urn}:lifecycle:${name}`, partOf(part), find)) }),
  };
};

export interface Built {
  problems: Record<string, Problem[]>;
  models?: Record<string, DomainModel>;
}

const findIn =
  (contracts: CheckedSet["contracts"]): FindPart =>
  (urn) => {
    const { contract, section, name } = partName(urn);
    const part = partOf(contracts.get(contract)?.contract?.[`${section}s`])[name];
    return isRecord(part) ? part : undefined;
  };

export const coreModel = (): DomainModel => {
  const { contracts } = checkContractSet([]);
  const core = contracts.get(CORE)?.contract;
  if (core === undefined) throw new Error("The core contract does not load");
  return modelOf(core, findIn(contracts));
};

export const buildModels = (files: ContractFile[]): Built => {
  const { problems, contracts } = checkContractSet(files);
  if (Object.values(problems).some((found) => found.some((problem) => problem.severity === "error"))) return { problems };
  const find = findIn(contracts);
  const given = new Set(files.map((file) => file.name));
  return { problems, models: Object.fromEntries([...contracts.values()].flatMap(({ name, contract }) => (contract !== undefined && given.has(name) ? [[name, modelOf(contract, find)]] : []))) };
};
