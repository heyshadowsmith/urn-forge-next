import type { Contract } from "../load/parse.ts";
import type { ReferentialFinding } from "./structure.ts";

interface Field {
  type?: string;
  enum?: unknown[];
  items?: Field;
  properties?: Record<string, Field>;
}

interface Derivation {
  name: string;
  inputs: (string | { name: string })[];
}

interface Emit {
  event: string;
  trigger: { command: string };
  payload: string[];
}

interface Subscription {
  event: string;
  action: string;
  "correlate-on": { field: string };
}

interface Parts {
  urn: string;
  shape?: Record<string, Field>;
  lifecycle?: { "state-field": string };
  invariants?: { id: string }[];
  preconditions?: { id: string }[];
  transitions?: { command: string }[];
  derivations?: Derivation[];
  reactions?: { emits: Emit[]; subscribes: Subscription[] };
}

type Named = [name: string, path: string];

const finding = (check: number, path: string, message: string): ReferentialFinding => ({ check, path, message });

const derivationInputs = (fields: Set<string>, derivations: Derivation[]): ReferentialFinding[] =>
  derivations.flatMap((derivation, index) =>
    derivation.inputs.flatMap((input, at) => {
      const path = `/derivations/${index}/inputs/${at}`;
      if (typeof input === "string") return fields.has(input) ? [] : [finding(5, path, `${derivation.name} input ${input} is not a shape field`)];
      return fields.has(input.name) ? [finding(5, `${path}/name`, `${derivation.name} transient input ${input.name} shadows a shape field`)] : [];
    }),
  );

const emittedEvents = (urn: string, fields: Set<string>, commands: Set<string>, emits: Emit[]): ReferentialFinding[] =>
  emits.flatMap((emit, index) => {
    const path = `/reactions/emits/${index}`;
    const prefix = `${urn}:event:`;
    return [
      ...(emit.event.startsWith(prefix) ? [] : [finding(6, `${path}/event`, `${emit.event} does not start with ${prefix}`)]),
      ...(commands.has(emit.trigger.command) ? [] : [finding(6, `${path}/trigger/command`, `${emit.event} trigger ${emit.trigger.command} is not a command`)]),
      ...emit.payload.flatMap((field, at) => (fields.has(field) ? [] : [finding(6, `${path}/payload/${at}`, `${emit.event} payload ${field} is not a shape field`)])),
    ];
  });

const subscriptions = (fields: Set<string>, commands: Set<string>, subscribes: Subscription[]): ReferentialFinding[] =>
  subscribes.flatMap((subscription, index) => {
    const path = `/reactions/subscribes/${index}`;
    return [
      ...(commands.has(subscription.action) ? [] : [finding(7, `${path}/action`, `${subscription.event} action ${subscription.action} is not a command`)]),
      ...(fields.has(subscription["correlate-on"].field) ? [] : [finding(7, `${path}/correlate-on/field`, `${subscription.event} correlates on ${subscription["correlate-on"].field}, which is not a shape field`)]),
    ];
  });

const nested = (field: Field): [Record<string, Field>, string] => {
  if (field.type === "array" && field.items !== undefined) {
    const [properties, path] = nested(field.items);
    return [properties, `/items${path}`];
  }
  return [field.properties ?? {}, "/properties"];
};

const fieldNames = (fields: Record<string, Field>, name: string, path: string): Named[] =>
  Object.entries(fields).flatMap(([key, field]): Named[] => {
    const [properties, below] = nested(field);
    return [[`${name}:${key}`, `${path}/${key}`], ...fieldNames(properties, `${name}:${key}`, `${path}/${key}${below}`)];
  });

const permanentNames = ({ urn, shape = {}, lifecycle, invariants = [], preconditions = [], transitions = [], derivations = [], reactions }: Parts): ReferentialFinding[] => {
  const states = lifecycle === undefined ? [] : (shape[lifecycle["state-field"]]?.enum ?? []);
  const named: Named[] = [
    ...fieldNames(shape, `${urn}:shape`, "/shape"),
    ...(lifecycle === undefined ? [] : [[`${urn}:lifecycle`, "/lifecycle"] as Named]),
    ...states.map((state, at): Named => [`${urn}:state:${String(state)}`, `/shape/${lifecycle?.["state-field"] ?? ""}/enum/${at}`]),
    ...invariants.map((rule, index): Named => [`${urn}:invariant:${rule.id}`, `/invariants/${index}/id`]),
    ...preconditions.map((rule, index): Named => [`${urn}:precondition:${rule.id}`, `/preconditions/${index}/id`]),
    ...transitions.map((transition, index): Named => [`${urn}:transition:${transition.command}`, `/transitions/${index}/command`]),
    ...derivations.map((derivation, index): Named => [`${urn}:derivation:${derivation.name}`, `/derivations/${index}/name`]),
    ...(reactions?.emits ?? []).map((emit, index): Named => [emit.event, `/reactions/emits/${index}/event`]),
    ...(reactions?.subscribes ?? []).map((subscription, index): Named => [`${urn}:subscription:${subscription.action}`, `/reactions/subscribes/${index}/action`]),
  ];
  const seen = new Set<string>();
  return named.flatMap(([name, path]) => {
    if (!seen.has(name)) {
      seen.add(name);
      return [];
    }
    return [finding(8, path, `${name} is the permanent name of more than one element`)];
  });
};

export const checkReferences = (contract: Contract): ReferentialFinding[] => {
  const parts = contract as unknown as Parts;
  const fields = new Set(Object.keys(parts.shape ?? {}));
  const commands = new Set((parts.transitions ?? []).map((transition) => transition.command));
  const { emits = [], subscribes = [] } = parts.reactions ?? {};
  return [...derivationInputs(fields, parts.derivations ?? []), ...emittedEvents(parts.urn, fields, commands, emits), ...subscriptions(fields, commands, subscribes), ...permanentNames(parts)];
};
