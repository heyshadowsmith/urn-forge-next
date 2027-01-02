import type { DefinitionModel, DomainModel, LifecycleModel, OperationModel, TypeModel } from "./model.ts";
import { chainOf, definitionAt, definitionOf, type Models, reachedFrom, refsIn } from "./find.ts";
import { CHOICES } from "./parts.ts";

export type StateBefore = { from: "nothing" } | { from: "input" } | { from: "property"; name: string } | { from: "among" };

export interface StateChange {
  lifecycle: LifecycleModel;
  before: StateBefore;
}

export const baseOf = (models: Models, type: TypeModel | undefined): string | undefined => {
  if (type === undefined || !("ref" in type)) return undefined;
  const narrowed = definitionOf(models, type)?.narrows;
  return narrowed === undefined ? type.ref : baseOf(models, narrowed);
};

const beforeOf = (models: Models, input: TypeModel, subject: string): StateBefore => {
  const base = baseOf(models, input);
  if (base === subject) return { from: "input" };
  const properties = base === undefined ? undefined : definitionAt(models, base)?.properties;
  const [only, ...others] = Object.entries(properties ?? {}).filter(([, { type }]) => baseOf(models, type) === subject);
  if (only !== undefined && others.length === 0 && only[1].required) return { from: "property", name: only[0] };
  return refsIn(input).some((ref) => reachedFrom(models, ref).has(subject)) ? { from: "among" } : { from: "nothing" };
};

export const stateChangesOf = (models: Models, { lifecycles = {} }: DomainModel, operation: OperationModel, value: TypeModel | undefined): StateChange[] =>
  Object.values(lifecycles).flatMap((lifecycle) => {
    const subject = baseOf(models, { ref: lifecycle.subject, arguments: {} });
    if (subject === undefined || baseOf(models, value) !== subject) return [];
    return [{ lifecycle, before: beforeOf(models, operation.input, subject) }];
  });

export const refusingConditions = (models: Models, model: DomainModel, operation: OperationModel): string[] => [
  ...new Set(operation.outputs.flatMap(({ when, value }) => (typeof when === "object" && stateChangesOf(models, model, operation, value).length === 0 ? [when.operation] : []))),
];

export const transitionsIn = ({ transitions }: LifecycleModel, operation: string): { from: string[]; to: string[] }[] => transitions.flatMap((each) => (each.operation === operation ? [{ from: each.from, to: each.to }] : []));

const pinnedDefinitions = (models: Models, type: TypeModel | undefined, state: string): [string, DefinitionModel][] =>
  chainOf(models, type).map((definition) => [definition.urn, { ...definition, rules: definition.rules.map((use) => (use.rule === CHOICES ? { ...use, arguments: { choices: { list: [{ string: state }] } } } : use)) }]);

export const pinnedModels = (models: Models, { subject, stateProperty }: LifecycleModel, state: string): Map<string, DomainModel> => {
  const base = baseOf(models, { ref: subject, arguments: {} });
  const type = base === undefined ? undefined : definitionAt(models, base)?.properties?.[stateProperty]?.type;
  const pinned = new Map(pinnedDefinitions(models, type, state));
  return new Map([...models].map(([urn, model]) => [urn, { ...model, definitions: Object.fromEntries(Object.entries(model.definitions).map(([name, definition]) => [name, pinned.get(definition.urn) ?? definition])) }]));
};
