import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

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
