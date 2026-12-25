import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import ts from "typescript";
import { pathFrom } from "../paths.ts";
import { placesIn, type Sources, TYPES } from "../scenarios/purity.ts";
import type { RefusedUse } from "../scenarios/uses.ts";
import { type WaiversRead, waiversIn } from "../scenarios/waivers.ts";

export const textAt = (path: string): string | undefined => (existsSync(path) ? readFileSync(path, "utf8") : undefined);

const importsIn = (path: string, text: string): string[] =>
  ts
    .preProcessFile(text)
    .importedFiles.filter(({ fileName }) => /^\.{0,2}\//u.test(fileName))
    .map(({ fileName }) => pathFrom(dirname(path), fileName));

export const sourcesFrom = (start: string): Sources => {
  const sources = new Map<string, string>();
  const queue = [resolve(start)];
  const seen = new Set(queue);
  for (const path of queue) {
    if (statSync(path, { throwIfNoEntry: false })?.isFile() !== true) continue;
    const text = readFileSync(path, "utf8");
    sources.set(path, text);
    for (const next of importsIn(path, text)) {
      if (!seen.has(next)) queue.push(next);
      seen.add(next);
    }
  }
  return sources;
};

export const readByGate = (implementation: string, sources: Sources = sourcesFrom(implementation)): { files: string[]; impure: RefusedUse[] } =>
  placesIn(resolve(implementation), sources, (files) => ts.createProgram(files, TYPES));

export const impurePlaces = (implementation: string): string[] => readByGate(implementation).impure.map(({ path, line }) => `${path}:${String(line)}`);

export const readWaivers = (path: string): WaiversRead => waiversIn(textAt(path) ?? "");
