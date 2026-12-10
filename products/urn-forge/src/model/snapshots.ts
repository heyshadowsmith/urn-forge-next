import { existsSync, readFileSync } from "node:fs";
import { canonicalJson } from "../ir/json.ts";
import type { Sections } from "../ir/ratchet.ts";
import { hostedFiles, type HostedOptions } from "../emit/domain/hosted.ts";
import type { DomainModel } from "./model.ts";
import { coreModel } from "./normalize.ts";

export { coreModel };

export const MODEL_SECTIONS = ["contract", "uses", "definitions", "rules", "operations"] as const;

const snapshots = new URL("../../snapshots/", import.meta.url);

export const modelSnapshotOf = (model: DomainModel): string => canonicalJson(Object.fromEntries(MODEL_SECTIONS.map((section) => [section, model[section]])));

export const modelSnapshotFile = (name: string): URL => new URL(`${name}.ir.json`, snapshots);

export const ratchetedModels = (locations?: Record<string, string>, options: HostedOptions = {}): Sections[] =>
  [{ name: "domain/core", model: coreModel() }, ...Object.entries(hostedFiles(locations, options).models).map(([name, model]) => ({ name: `domain/${name}`, model }))].map(({ name, model }) => {
    const file = modelSnapshotFile(name);
    const current = modelSnapshotOf(model);
    return existsSync(file) ? { name, current, snapshot: readFileSync(file, "utf8") } : { name, current };
  });
