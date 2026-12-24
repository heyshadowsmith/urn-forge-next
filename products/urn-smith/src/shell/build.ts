import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ContractFile } from "../contract/check-set.ts";
import { buildPlan, COPIED_FILES } from "../emit/typescript/plan.ts";
import { NO_TIME_ZONE_DATA, TIME_ZONE_FILE } from "../emit/typescript/time-zone-use.ts";
import { RUNTIME_DIRECTORY } from "./own-contracts.ts";
import { folderUsesTimeZones } from "./time-zone-files.ts";
import { writeGenerated, writeImplementationStub } from "./write.ts";

export interface BuildResult {
  lines: string[];
  failed: boolean;
  written: string[];
}

const copy = (file: string, out: string): boolean => {
  const [from, to] = [join(RUNTIME_DIRECTORY, file), join(out, file)];
  if (existsSync(to) && readFileSync(to, "utf8") === readFileSync(from, "utf8")) return false;
  copyFileSync(from, to);
  return true;
};

export const buildContractSet = (files: ContractFile[], out: string, strict = false): BuildResult => {
  const { lines, failed, domains, generated, stubs } = buildPlan(files, strict);
  if (failed) return { lines, failed, written: [] };
  const written = [
    ...generated.filter(({ file, text }) => writeGenerated(join(out, file), text)),
    ...stubs.filter(({ file, text }) => writeImplementationStub(join(out, file), text)),
  ].map(({ file }) => file);
  for (const file of COPIED_FILES) if (copy(file, out)) written.push(file);
  if (folderUsesTimeZones(out, domains) ? copy(TIME_ZONE_FILE, out) : writeGenerated(join(out, TIME_ZONE_FILE), NO_TIME_ZONE_DATA)) written.push(TIME_ZONE_FILE);
  return { lines, failed, written: written.sort().map((file) => join(out, file)) };
};
