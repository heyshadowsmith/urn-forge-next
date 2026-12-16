import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalJson } from "./json.ts";
import type { Sections } from "./ratchet.ts";
import type { DomainModel } from "./model.ts";
import { buildModels, checkingModel, coreModel, scenarioModel } from "./normalize.ts";

export { coreModel };

export const MODEL_SECTIONS = ["contract", "uses", "definitions", "rules", "operations"] as const;

const snapshots = new URL("../../snapshots/", import.meta.url);

export const EXAMPLES = fileURLToPath(new URL("../../../../examples/", import.meta.url));

const exampleModels = (directory: string = EXAMPLES): { name: string; model: DomainModel }[] => {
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

export const modelSnapshotFile = (name: string): URL => new URL(`${name}.model.json`, snapshots);

export const ratchetedModels = (): Sections[] =>
  [{ name: "domain/core", model: coreModel() }, { name: "domain/contract-checking", model: checkingModel() }, { name: "domain/scenario-checking", model: scenarioModel() }, ...exampleModels()].map(({ name, model }) => {
    const file = modelSnapshotFile(name);
    const current = modelSnapshotOf(model);
    return existsSync(file) ? { name, current, snapshot: readFileSync(file, "utf8") } : { name, current };
  });
