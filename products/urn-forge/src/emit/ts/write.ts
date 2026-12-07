import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { CapabilityDomainModel } from "../../ir/model.ts";
import { emitTypeScript } from "./emit.ts";
import { emitCore, emitSignatures } from "./signatures.ts";

const GEN = /^[^.]+(\.[^.]+)*[._]gen(\.[^.]+)+$/;

export const writeGenerated = (path: string, text: string): boolean => {
  if (!GEN.test(basename(path))) throw new Error(`${path} has no gen marker, so the build may not write it`);
  if (existsSync(path) && readFileSync(path, "utf8") === text) return false;
  writeFileSync(path, text);
  return true;
};

export const createCore = (path: string, text: string): boolean => {
  if (!basename(path).endsWith(".core.ts")) throw new Error(`${path} is not a core file, so the build may not create it`);
  try {
    writeFileSync(path, text, { flag: "wx" });
    return true;
  } catch (error) {
    if ((error as { code?: string }).code === "EEXIST") return false;
    throw error;
  }
};

export const writeTypeScript = (directory: string, name: string, model: CapabilityDomainModel): string[] => {
  const generated: [string, string][] = [[`${name}.gen.ts`, emitTypeScript(model)]];
  if (model.derivations.length > 0) generated.push([`${name}.core.gen.ts`, emitSignatures(model, name)]);
  const written = generated.filter(([file, text]) => writeGenerated(join(directory, file), text)).map(([file]) => file);
  const core = `${name}.core.ts`;
  return model.derivations.length > 0 && createCore(join(directory, core), emitCore(model, name)) ? [...written, core] : written;
};
