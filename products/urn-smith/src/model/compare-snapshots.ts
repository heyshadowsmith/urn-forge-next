import { parse } from "yaml";
import { canonicalJson } from "./json.ts";
import type { DomainModel } from "./model.ts";

export const MODEL_SECTIONS = ["contract", "uses", "definitions", "rules", "operations", "lifecycles"] as const;

export const modelSnapshotOf = (model: DomainModel): string => canonicalJson(Object.fromEntries(MODEL_SECTIONS.map((section) => [section, model[section]])));

export interface Sections {
  name: string;
  current: string;
  snapshot?: string;
}

const sections = (text: string): Record<string, unknown> => parse(text, { intAsBigInt: true, schema: "json" }) as Record<string, unknown>;

const changedSections = (current: string, snapshot: string): string[] => {
  const [now, saved] = [sections(current), sections(snapshot)];
  return [...new Set([...Object.keys(now), ...Object.keys(saved)])].filter((name) => !(name in saved) || !(name in now) || canonicalJson(now[name]) !== canonicalJson(saved[name]));
};

export const changedSnapshotSections = (models: Sections[]): string[] =>
  models.flatMap(({ name, current, snapshot }) =>
    snapshot === undefined ? [`${name} has no snapshot`] : changedSections(current, snapshot).map((section) => `${name}: the section ${section} differs from its snapshot`),
  );
