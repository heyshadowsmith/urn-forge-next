import * as v from "valibot";
import { canonicalJson } from "../model/json.ts";
import type { CapabilityDomainModel } from "./model.ts";
import { findChangedSections } from "./ratchet.core.ts";
import { parseRatchet, RatchetCurrentSectionsSchema, RatchetSnapshotSchema } from "./ratchet.gen.ts";

export const LOCKED = ["header", "shape", "invariants"] as const;

export interface Ratcheted {
  name: string;
  model: CapabilityDomainModel;
  snapshot?: string;
}

export const snapshotOf = (model: CapabilityDomainModel): string => canonicalJson(Object.fromEntries(LOCKED.map((section) => [section, model[section]])));

export interface Sections {
  name: string;
  current: string;
  snapshot?: string;
}

export const ratchetSections = (contracts: Sections[]): string[] =>
  contracts.flatMap(({ name, current, snapshot }) => {
    const changed = snapshot === undefined ? [] : findChangedSections(v.parse(RatchetCurrentSectionsSchema, current), v.parse(RatchetSnapshotSchema, snapshot));
    const verdict = parseRatchet({
      "contract-name": name,
      "current-sections": current,
      ...(snapshot === undefined ? {} : { snapshot }),
      status: snapshot === undefined ? "missing" : changed.length > 0 ? "changed" : "matched",
      "changed-sections": changed,
      "change-count": BigInt(changed.length),
    });
    if (verdict.status === "missing") return [`${name} has no snapshot`];
    return (verdict["changed-sections"] ?? []).map((section) => `${name}: the locked section ${section} differs from its snapshot`);
  });

export const ratchet = (contracts: Ratcheted[]): string[] => ratchetSections(contracts.map(({ name, model, snapshot }) => ({ name, current: snapshotOf(model), ...(snapshot === undefined ? {} : { snapshot }) })));
