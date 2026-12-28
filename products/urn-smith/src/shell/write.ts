import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

const GENERATED = /^[^.]+(\.[^.]+)*[._]generated(\.[^.]+)+$/;

export const writeGenerated = (path: string, text: string): boolean => {
  if (!GENERATED.test(basename(path))) throw new Error(`${path} is not named as a generated file, so the build may not write it`);
  if (existsSync(path) && readFileSync(path, "utf8") === text) return false;
  writeFileSync(path, text);
  return true;
};

export const writeOnce = (path: string, text: string): boolean => {
  try {
    writeFileSync(path, text, { flag: "wx" });
    return true;
  } catch (error) {
    if ((error as { code?: string }).code === "EEXIST") return false;
    throw error;
  }
};

export const writeImplementationStub = (path: string, text: string): boolean => {
  if (!basename(path).endsWith(".implementation.ts")) throw new Error(`${path} is not an implementation file, so the build may not create it`);
  return writeOnce(path, text);
};
