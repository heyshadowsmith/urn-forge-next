import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CapabilityDomainModel } from "../../ir/model.ts";
import { emitTypeScript } from "./emit.ts";
import { emitCore, emitSignatures } from "./signatures.ts";

const created = (path: string, text: string): boolean => {
  try {
    writeFileSync(path, text, { flag: "wx" });
    return true;
  } catch (error) {
    if ((error as { code?: string }).code === "EEXIST") return false;
    throw error;
  }
};

export const writeTypeScript = (directory: string, name: string, model: CapabilityDomainModel): string[] => {
  const generated = [`${name}.gen.ts`, emitTypeScript(model)] as const;
  if (model.derivations.length === 0) {
    writeFileSync(join(directory, generated[0]), generated[1]);
    return [generated[0]];
  }
  const files = [generated, [`${name}.core.gen.ts`, emitSignatures(model, name)] as const];
  for (const [file, text] of files) writeFileSync(join(directory, file), text);
  const core = `${name}.core.ts`;
  return [...files.map(([file]) => file), ...(created(join(directory, core), emitCore(model, name)) ? [core] : [])];
};
