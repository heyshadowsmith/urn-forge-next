import { conditionsOf, type DomainModel, type LifecycleModel, type OperationModel } from "../../model/model.ts";
import type { Models } from "../../model/find.ts";
import { partName } from "../../model/parts.ts";
import { refusingConditions, stateChangesOf, transitionsIn } from "../../model/state-changes.ts";

const eitherOf = (states: string[]): string => [states.slice(0, -1).join(", "), ...states.slice(-1)].filter((text) => text !== "").join(" or ");

const ofState = (model: DomainModel, { stateProperty }: LifecycleModel): string => (Object.keys(model.lifecycles ?? {}).length > 1 ? `${stateProperty} ` : "");

const listing = (model: DomainModel, operation: OperationModel): LifecycleModel[] => Object.values(model.lifecycles ?? {}).filter((lifecycle) => transitionsIn(lifecycle, operation.urn).length > 0);

const transitionTags = (model: DomainModel, operation: OperationModel): string[] =>
  listing(model, operation).flatMap((lifecycle) => transitionsIn(lifecycle, operation.urn).map(({ from, to }) => `@transition ${partName(operation.urn).name}: ${ofState(model, lifecycle)}from ${eitherOf(from)}, to ${eitherOf(to)}`));

const refuseTags = (model: DomainModel, operation: OperationModel, named: string): string[] =>
  listing(model, operation).flatMap((lifecycle) => {
    const allowed = transitionsIn(lifecycle, operation.urn).flatMap(({ from }) => from);
    const refused = lifecycle.states.filter((state) => !allowed.includes(state));
    return refused.length === 0 ? [] : [`@refuse ${named}${ofState(model, lifecycle)}${refused.join(", ")}`];
  });

const initialTags = (models: Models, model: DomainModel, operation: OperationModel): string[] => [
  ...new Set(operation.outputs.flatMap(({ value }) => stateChangesOf(models, model, operation, value).flatMap(({ lifecycle, before }) => (before.from === "nothing" || (before.from === "among" && transitionsIn(lifecycle, operation.urn).length === 0) ? [`@initial ${ofState(model, lifecycle)}${lifecycle.initial.join(", ")}`] : [])))),
];

const refusesAlone = (models: Models, model: DomainModel, operation: OperationModel, condition: string): boolean => {
  const refusing = refusingConditions(models, model, operation);
  return refusing.length === 1 && refusing[0] === condition;
};

export const stateTags = (models: Models, model: DomainModel, operation: OperationModel): string[] => {
  const guarded = Object.values(model.operations).filter((other) => conditionsOf(other).includes(operation.urn) && listing(model, other).length > 0);
  const conditionTags = guarded.flatMap((other) => [...transitionTags(model, other), ...(refusesAlone(models, model, other, operation.urn) ? refuseTags(model, other, guarded.length > 1 ? `${partName(other.urn).name}: ` : "") : [])]);
  return [...transitionTags(model, operation), ...refuseTags(model, operation, ""), ...initialTags(models, model, operation), ...conditionTags];
};
