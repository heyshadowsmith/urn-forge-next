import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalJson } from "../ir/json.ts";
import type { Sections } from "../ir/ratchet.ts";
import { hostedFiles, type HostedOptions } from "../emit/domain/hosted.ts";
import type { DomainModel } from "./model.ts";
import { buildModels, coreModel } from "./normalize.ts";

export { coreModel };

export const MODEL_SECTIONS = ["contract", "uses", "definitions", "rules", "operations"] as const;

const snapshots = new URL("../../snapshots/", import.meta.url);

export const EXAMPLES = fileURLToPath(new URL("../../../../examples/", import.meta.url));

export const exampleModels = (directory: string = EXAMPLES): { name: string; model: DomainModel }[] => {
  const files = readdirSync(directory)
    .filter((file) => file.endsWith(".contract.yaml"))
    .sort()
    .map((file) => ({ name: join(directory, file), text: readFileSync(join(directory, file), "utf8") }));
  const { problems, models } = buildModels(files);
  if (models === undefined) throw new Error(`the examples do not build: ${JSON.stringify(problems)}`);
  return files.flatMap(({ name }) => {
    const model = models[name];
    return model === undefined ? [] : [{ name: `examples/${basename(name, ".contract.yaml")}`, model }];
  });
};

export const modelSnapshotOf = (model: DomainModel): string => canonicalJson(Object.fromEntries(MODEL_SECTIONS.map((section) => [section, model[section]])));

export const modelSnapshotFile = (name: string): URL => new URL(`${name}.ir.json`, snapshots);

export const ratchetedModels = (locations?: Record<string, string>, options: HostedOptions = {}): Sections[] =>
  [{ name: "domain/core", model: coreModel() }, ...Object.entries(hostedFiles(locations, options).models).map(([name, model]) => ({ name: `domain/${name}`, model })), ...exampleModels()].map(({ name, model }) => {
    const file = modelSnapshotFile(name);
    const current = modelSnapshotOf(model);
    return existsSync(file) ? { name, current, snapshot: readFileSync(file, "utf8") } : { name, current };
  });
