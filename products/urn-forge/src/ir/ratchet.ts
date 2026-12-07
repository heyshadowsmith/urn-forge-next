import { parse } from "yaml";
import { canonicalJson } from "./json.ts";
import type { CapabilityDomainModel } from "./model.ts";

export const LOCKED = ["header", "shape", "invariants"] as const;

export interface Ratcheted {
  name: string;
  model: CapabilityDomainModel;
  snapshot?: string;
}

export const snapshotOf = (model: CapabilityDomainModel): string => canonicalJson(Object.fromEntries(LOCKED.map((section) => [section, model[section]])));

const changed = (model: CapabilityDomainModel, snapshot: string): string[] => {
  const saved = parse(snapshot, { intAsBigInt: true, schema: "json" }) as Record<string, unknown>;
  return LOCKED.filter((section) => canonicalJson(model[section]) !== canonicalJson(saved[section]));
};

export const ratchet = (contracts: Ratcheted[]): string[] =>
  contracts.flatMap(({ name, model, snapshot }) =>
    snapshot === undefined ? [`${name} has no snapshot`] : changed(model, snapshot).map((section) => `${name}: the locked section ${section} differs from its snapshot`),
  );
