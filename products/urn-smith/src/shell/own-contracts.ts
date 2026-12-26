import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { coreContractText, coreText, ownContractText } from "../emit/typescript/emit.ts";
import type { DomainModel } from "../model/model.ts";
import { buildModels } from "../model/normalize.ts";

export const RUNTIME_DIRECTORY = fileURLToPath(new URL("../contracts/", import.meta.url));

const ownContractModel = (file: string): DomainModel => {
  const model = buildModels([{ name: file, text: readFileSync(join(RUNTIME_DIRECTORY, file), "utf8") }]).models?.[file];
  if (model === undefined) throw new Error(`The contract ${file} does not build`);
  return model;
};

export const checkingModel = (): DomainModel => ownContractModel("contract-checking.contract.yaml");

export const scenarioModel = (): DomainModel => ownContractModel("scenario-checking.contract.yaml");

export const commandModel = (): DomainModel => ownContractModel("command-line.contract.yaml");

export const OWN_CONTRACT_FILES: Record<string, () => string> = {
  "core.generated.ts": coreText,
  "core-contract.generated.ts": () => coreContractText(readFileSync(join(RUNTIME_DIRECTORY, "core.contract.yaml"), "utf8")),
  "contract-checking.generated.ts": () => ownContractText(checkingModel()),
  "scenario-checking.generated.ts": () => ownContractText(scenarioModel()),
  "command-line.generated.ts": () => ownContractText(commandModel()),
};
