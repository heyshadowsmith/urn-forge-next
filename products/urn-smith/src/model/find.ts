import { valueOf } from "../contracts/runtime.ts";
import type { DefinitionModel, DomainModel, OperationModel, RuleModel, TypeModel } from "./model.ts";
import { partName } from "./parts.ts";

export type Models = ReadonlyMap<string, DomainModel>;

export const byUrnOf = (models: readonly DomainModel[]): Map<string, DomainModel> => new Map(models.map((model) => [model.contract.urn, model]));

const partAt = (models: Models, section: "definitions" | "operations" | "rules", urn: string): unknown => {
  const { contract, name } = partName(urn);
  return valueOf(valueOf(models.get(contract), section), name);
};

export const definitionAt = (models: Models, urn: string): DefinitionModel | undefined => partAt(models, "definitions", urn) as DefinitionModel | undefined;

export const operationAt = (models: Models, urn: string): OperationModel | undefined => partAt(models, "operations", urn) as OperationModel | undefined;

export const ruleAt = (models: Models, urn: string): RuleModel | undefined => partAt(models, "rules", urn) as RuleModel | undefined;

export const definitionOf = (models: Models, type: TypeModel | undefined): DefinitionModel | undefined => (type !== undefined && "ref" in type ? definitionAt(models, type.ref) : undefined);

export const chainOf = (models: Models, type: TypeModel | undefined): DefinitionModel[] => {
  const definition = definitionOf(models, type);
  return definition === undefined ? [] : [definition, ...chainOf(models, definition.narrows)];
};

export const filled = (type: TypeModel, given: Readonly<Record<string, TypeModel>>): TypeModel => {
  if ("parameter" in type) return (valueOf(given, type.parameter) as TypeModel | undefined) ?? type;
  return "ref" in type ? { ref: type.ref, arguments: Object.fromEntries(Object.entries(type.arguments).map(([name, inner]) => [name, filled(inner, given)])) } : type;
};

export const typesIn = ({ narrows, items, keys, values, properties = {}, variants = {} }: DefinitionModel): TypeModel[] =>
  [narrows, items, keys, values, ...[...Object.values(properties), ...Object.values(variants)].map(({ type }) => type)].filter((type) => type !== undefined);

export const refsIn = (type: TypeModel): string[] => ("ref" in type ? [type.ref, ...Object.values(type.arguments).flatMap(refsIn)] : []);

export const reachedFrom = (models: Models, urn: string, reached = new Set<string>()): Set<string> => {
  if (reached.has(urn)) return reached;
  reached.add(urn);
  const definition = definitionAt(models, urn);
  if (definition !== undefined) for (const ref of typesIn(definition).flatMap(refsIn)) reachedFrom(models, ref, reached);
  return reached;
};

export const usedFirst = <T>(start: T[], uses: (from: T) => T[], seen = new Set<T>()): T[] =>
  start.flatMap((each) => {
    if (seen.has(each)) return [];
    seen.add(each);
    return [...usedFirst(uses(each), uses, seen), each];
  });
