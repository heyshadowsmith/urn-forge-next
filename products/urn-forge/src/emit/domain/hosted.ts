import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { ContractFile } from "../../contract/header.ts";
import type { DomainModel } from "../../model/model.ts";
import { buildModels, coreModel } from "../../model/normalize.ts";
import { createCore } from "../ts/write.ts";
import { emitContract, fileName, handName, RUNTIME_DIRECTORY, stubText } from "./emit.ts";

export const SELF_HOSTED_DOMAIN: Record<string, string> = {};

export interface HostedOptions {
  contracts?: string;
}

export interface Hosted {
  lines: string[];
  models: Record<string, DomainModel>;
  files: Record<string, string>;
  stubs: Record<string, string>;
}

const CONTRACTS = fileURLToPath(new URL("../../../contracts/", import.meta.url));

const importPath = (from: string, to: string): string => {
  const path = relative(from, to).split(sep).join("/");
  return path.startsWith(".") ? path : `./${path}`;
};

export const hostedFiles = (locations: Record<string, string> = SELF_HOSTED_DOMAIN, options: HostedOptions = {}): Hosted => {
  const contracts = options.contracts ?? CONTRACTS;
  const names = Object.keys(locations);
  if (names.includes("core")) return { lines: ["core: the key core names the snapshot of the core contract, so give the contract a folder, such as urnforge/core"], models: {}, files: {}, stubs: {} };
  const files: ContractFile[] = names.map((name) => {
    const path = join(contracts, `${name}.contract.yaml`);
    return { name: path, text: readFileSync(path, "utf8") };
  });
  const built = buildModels(files);
  const lines = Object.entries(built.problems).flatMap(([name, problems]) => problems.map((problem) => `${name}#${problem.path} ${problem.severity} ${problem.rule}: ${problem.message}`));
  if (built.models === undefined || lines.length > 0) return { lines, models: {}, files: {}, stubs: {} };
  const models = Object.fromEntries(names.map((name, index) => [name, built.models?.[files[index]?.name ?? ""]] as const).filter((entry): entry is [string, DomainModel] => entry[1] !== undefined));
  const core = coreModel();
  const set = [...Object.values(models), core];
  const folderOf = new Map(Object.entries(models).map(([name, model]) => [model.contract.urn, locations[name] ?? ""]));
  const out: Record<string, string> = {};
  const stubs: Record<string, string> = {};
  for (const [name, model] of Object.entries(models)) {
    const folder = locations[name] ?? "";
    const path = (other: DomainModel): string => importPath(folder, other === core ? join(RUNTIME_DIRECTORY, "core.gen.ts") : join(folderOf.get(other.contract.urn) ?? "", fileName(other)));
    out[join(folder, fileName(model))] = emitContract(model, set, { runtime: importPath(folder, join(RUNTIME_DIRECTORY, "runtime.ts")), path });
    const stub = stubText(model);
    if (stub !== undefined) stubs[join(folder, handName(model.contract.domain))] = stub.replace(`"./runtime.ts"`, JSON.stringify(importPath(folder, join(RUNTIME_DIRECTORY, "runtime.ts"))));
  }
  return { lines, models, files: out, stubs };
};

export const writeHosted = (hosted: Hosted): string[] => {
  const written: string[] = [];
  for (const [path, text] of Object.entries(hosted.files)) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
    written.push(path);
  }
  for (const [path, text] of Object.entries(hosted.stubs)) if (createCore(path, text)) written.push(path);
  return written.sort();
};
