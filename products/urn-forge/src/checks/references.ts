import type { Contract } from "../load/parse.ts";
import type { ReferentialFinding } from "./structure.ts";

interface Derivation {
  name: string;
  inputs: (string | { name: string })[];
}

interface Emit {
  event: string;
  trigger: { command: string };
  payload: string[];
}

interface Parts {
  urn: string;
  shape?: Record<string, unknown>;
  transitions?: { command: string }[];
  derivations?: Derivation[];
  reactions?: { emits: Emit[] };
}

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

export const checkReferences = (contract: Contract): ReferentialFinding[] => {
  const parts = contract as unknown as Parts;
  const fields = new Set(Object.keys(parts.shape ?? {}));
  const commands = new Set((parts.transitions ?? []).map((transition) => transition.command));
  return [...derivationInputs(fields, parts.derivations ?? []), ...emittedEvents(parts.urn, fields, commands, parts.reactions?.emits ?? [])];
};
