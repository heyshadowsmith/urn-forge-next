import { parse } from "yaml";
import { canonicalJson } from "../model/json.ts";
import type { FindChangedSections } from "./ratchet.core.gen.ts";

const sections = (text: string): Record<string, unknown> => parse(text, { intAsBigInt: true, schema: "json" }) as Record<string, unknown>;

export const findChangedSections: FindChangedSections = (currentSections, snapshot) => {
  const [current, saved] = [sections(currentSections), sections(snapshot)];
  return Object.keys(current).filter((name) => !(name in saved) || canonicalJson(current[name]) !== canonicalJson(saved[name]));
};
