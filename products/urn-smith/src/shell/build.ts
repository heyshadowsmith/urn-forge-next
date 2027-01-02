import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ContractFile } from "../contract/check-set.ts";
import { type BuildPlan, buildPlan, COPIED_FILES } from "../emit/typescript/plan.ts";
import { NO_TIME_ZONE_DATA, TIME_ZONE_FILE } from "../emit/typescript/time-zone-use.ts";
import { RUNTIME_DIRECTORY } from "./own-contracts.ts";
import { folderUsesTimeZones } from "./time-zone-files.ts";
import { writeGenerated, writeImplementationStub } from "./write.ts";

export interface BuildResult extends Pick<BuildPlan, "lines" | "failed"> {
  written: string[];
}

const copy = (file: string, out: string): boolean => {
  const [from, to] = [join(RUNTIME_DIRECTORY, file), join(out, file)];
  if (existsSync(to) && readFileSync(to, "utf8") === readFileSync(from, "utf8")) return false;
  copyFileSync(from, to);
  return true;
};

export const generateCode = (files: ContractFile[], out: string): string[] => {
  const { domains, generated } = buildPlan(files, false);
  const written = [...generated.filter(({ file, text }) => writeGenerated(join(out, file), text)).map(({ file }) => file), ...COPIED_FILES.filter((file) => copy(file, out))];
  if (folderUsesTimeZones(out, domains) ? copy(TIME_ZONE_FILE, out) : writeGenerated(join(out, TIME_ZONE_FILE), NO_TIME_ZONE_DATA)) written.push(TIME_ZONE_FILE);
  return written.sort().map((file) => join(out, file));
};

export const generateImplementationStubs = (files: ContractFile[], out: string): { written: string[]; kept: string[] } => {
  const stubs = buildPlan(files, false).stubs.map(({ file, text }) => ({ path: join(out, file), text }));
  const { written = [], kept = [] } = Object.groupBy(stubs, ({ path, text }) => (writeImplementationStub(path, text) ? "written" : "kept"));
  return { written: written.map(({ path }) => path), kept: kept.map(({ path }) => path) };
};

export const buildContractSet = (files: ContractFile[], out: string, strict = false): BuildResult => {
  const { lines, failed } = buildPlan(files, strict);
  return { lines, failed, written: failed ? [] : [...generateImplementationStubs(files, out).written, ...generateCode(files, out)].sort() };
};
