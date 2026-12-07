import { existsSync, readdirSync, readFileSync } from "node:fs";
import { readContract } from "../load/read.ts";
import { normalize } from "./normalize.ts";
import type { Ratcheted } from "./ratchet.ts";

const SUFFIX = ".domain-contract.yaml";
const contracts = new URL("../../contracts/", import.meta.url);
const snapshots = new URL("../../snapshots/", import.meta.url);

const namesIn = (folder: string): string[] =>
  readdirSync(new URL(folder, contracts))
    .filter((file: string) => file.endsWith(SUFFIX))
    .map((file: string) => `${folder}${file.slice(0, -SUFFIX.length)}`)
    .sort();

export const ratchetedNames = (): string[] => [...namesIn(""), ...namesIn("urnforge/")];

export const snapshotFile = (name: string): URL => new URL(`${name}.ir.json`, snapshots);

export const ratchetedContracts = (): Ratcheted[] =>
  ratchetedNames().map((name) => {
    const file = snapshotFile(name);
    const model = normalize(readContract(new URL(`${name}${SUFFIX}`, contracts)));
    return existsSync(file) ? { name, model, snapshot: readFileSync(file, "utf8") } : { name, model };
  });
