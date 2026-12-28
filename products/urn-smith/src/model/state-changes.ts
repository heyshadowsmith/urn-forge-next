import type { DefinitionModel, DomainModel, LifecycleModel, OperationModel, TypeModel } from "./model.ts";

type Models = ReadonlyMap<string, DomainModel>;

export type StateBefore = { from: "nothing" } | { from: "input" } | { from: "property"; name: string };

export interface StateChange {
  lifecycle: LifecycleModel;
  before: StateBefore;
}

const definitionOf = (models: Models, urn: string): DefinitionModel | undefined => models.get(urn.split(":").slice(0, 3).join(":"))?.definitions[urn.slice(urn.lastIndexOf(":") + 1)];

export const baseOf = (models: Models, type: TypeModel | undefined): string | undefined => {
  if (type === undefined || !("ref" in type)) return undefined;
  const narrowed = definitionOf(models, type.ref)?.narrows;
  return narrowed === undefined ? type.ref : baseOf(models, narrowed);
};

const typesIn = ({ narrows, properties = {}, items, keys, values, variants = {} }: DefinitionModel): (TypeModel | undefined)[] => [narrows, items, keys, values, ...Object.values(properties).map(({ type }) => type), ...Object.values(variants).map(({ type }) => type)];

const holds = (models: Models, type: TypeModel, subject: string): boolean => {
  const seen = new Set<string>();
  const visit = (each: TypeModel | undefined): void => {
    if (each === undefined || !("ref" in each)) return;
    Object.values(each.arguments).forEach(visit);
    if (seen.has(each.ref)) return;
    seen.add(each.ref);
    const definition = definitionOf(models, each.ref);
    if (definition !== undefined) typesIn(definition).forEach(visit);
  };
  visit(type);
  return seen.has(subject);
};

const beforeOf = (models: Models, input: TypeModel, subject: string): StateBefore | undefined => {
  const base = baseOf(models, input);
  if (base === subject) return { from: "input" };
  const held = Object.entries((base === undefined ? undefined : definitionOf(models, base)?.properties) ?? {}).filter(([, { type }]) => baseOf(models, type) === subject);
  const [only, ...others] = held;
  if (only !== undefined && others.length === 0 && only[1].required) return { from: "property", name: only[0] };
  return holds(models, input, subject) ? undefined : { from: "nothing" };
};

export const stateChangesOf = (models: Models, { lifecycles = {} }: DomainModel, operation: OperationModel, value: TypeModel | undefined): StateChange[] =>
  Object.values(lifecycles).flatMap((lifecycle) => {
    const subject = baseOf(models, { ref: lifecycle.subject, arguments: {} });
    if (subject === undefined || baseOf(models, value) !== subject) return [];
    const before = beforeOf(models, operation.input, subject);
    return before === undefined ? [] : [{ lifecycle, before }];
  });

export const refusingConditions = (models: Models, model: DomainModel, operation: OperationModel): string[] => [
  ...new Set(operation.outputs.flatMap(({ when, value }) => (typeof when === "object" && stateChangesOf(models, model, operation, value).length === 0 ? [when.operation] : []))),
];

export const transitionsIn = ({ transitions }: LifecycleModel, operation: string): { from: string[]; to: string[] }[] => transitions.flatMap((each) => (each.operation === operation ? [{ from: each.from, to: each.to }] : []));

const CHOICES = "urn:urn-smith:core:rule:one-of-choices";

const pinnedDefinitions = (models: Models, type: TypeModel | undefined, state: string): [string, DefinitionModel][] => {
  if (type === undefined || !("ref" in type)) return [];
  const definition = definitionOf(models, type.ref);
  if (definition === undefined) return [];
  const rules = definition.rules.map((use) => (use.rule === CHOICES ? { ...use, arguments: { choices: { list: [{ string: state }] } } } : use));
  return [[type.ref, { ...definition, rules }], ...pinnedDefinitions(models, definition.narrows, state)];
};

export const pinnedModels = (models: Models, { subject, stateProperty }: LifecycleModel, state: string): Map<string, DomainModel> => {
  const base = baseOf(models, { ref: subject, arguments: {} });
  const type = base === undefined ? undefined : definitionOf(models, base)?.properties?.[stateProperty]?.type;
  const pinned = new Map(pinnedDefinitions(models, type, state));
  return new Map([...models].map(([urn, model]) => [urn, { ...model, definitions: Object.fromEntries(Object.entries(model.definitions).map(([name, definition]) => [name, pinned.get(definition.urn) ?? definition])) }]));
};
