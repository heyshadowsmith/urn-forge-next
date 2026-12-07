import { holds, rootName } from "../expr/evaluate.ts";
import { parseExpression } from "../expr/parse.ts";
import { type Field, soundness } from "../expr/sound.ts";
import type { Contract } from "../load/parse.ts";
import type { ReferentialFinding } from "./structure.ts";

interface Invariant {
  id: string;
  expression: string;
  cases?: { record: Record<string, unknown>; holds: boolean }[];
}

interface Parts {
  urn: string;
  shape?: Record<string, Field>;
  invariants?: Invariant[];
}

const checkInvariant = (invariant: Invariant, index: number, root: string, shape: Record<string, Field>): ReferentialFinding[] => {
  const path = `/invariants/${index}`;
  const parsed = parseExpression(invariant.expression);
  const reason = parsed.ok ? soundness(parsed.expression, root, shape) : `it does not parse at ${parsed.at}: ${parsed.message}`;
  if (!parsed.ok || reason !== undefined) return [{ check: 9, path: `${path}/expression`, message: `${invariant.id} is not sound: ${reason ?? ""}` }];
  return (invariant.cases ?? []).flatMap((rule, at) => {
    const result = holds(parsed.expression, root, rule.record);
    return result === rule.holds ? [] : [{ check: 10, path: `${path}/cases/${at}/holds`, message: `${invariant.id} case ${at + 1} states holds: ${String(rule.holds)}, but the rule gives ${String(result)}` }];
  });
};

export const checkRules = (contract: Contract): ReferentialFinding[] => {
  const { urn, shape = {}, invariants = [] } = contract as unknown as Parts;
  return invariants.flatMap((invariant, index) => checkInvariant(invariant, index, rootName(urn), shape));
};
