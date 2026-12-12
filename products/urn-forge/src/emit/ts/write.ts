import { join } from "node:path";
import type { CapabilityDomainModel } from "../../ir/model.ts";
import { emitTypeScript } from "./emit.ts";
import { emitCore, emitSignatures } from "./signatures.ts";
import { createCore, writeGenerated } from "../domain/write.ts";

export const writeTypeScript = (directory: string, name: string, model: CapabilityDomainModel): string[] => {
  const generated: [string, string][] = [[`${name}.gen.ts`, emitTypeScript(model)]];
  if (model.derivations.length > 0) generated.push([`${name}.core.gen.ts`, emitSignatures(model, name)]);
  const written = generated.filter(([file, text]) => writeGenerated(join(directory, file), text)).map(([file]) => file);
  const core = `${name}.core.ts`;
  return model.derivations.length > 0 && createCore(join(directory, core), emitCore(model, name)) ? [...written, core] : written;
};
