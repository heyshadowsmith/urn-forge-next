import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { pathFrom } from "../paths.ts";
import { type ImpurePlace, placesIn, type Sources, trusted, TYPES } from "../scenarios/purity.ts";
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

const PACKAGES = ["valibot", "yaml"];

const typesOf = (name: string): string => ts.resolveModuleName(name, fileURLToPath(import.meta.url), TYPES, ts.sys).resolvedModule!.resolvedFileName;

const OPTIONS: ts.CompilerOptions = { ...TYPES, paths: Object.fromEntries(PACKAGES.map((name) => [name, [typesOf(name)]])) };

const HOST = ts.createCompilerHost(OPTIONS);
const PARSED = new Map<string, ts.SourceFile>();
const CACHING: ts.CompilerHost = {
  ...HOST,
  getSourceFile: (path, version, onError) => {
    const known = PARSED.get(path);
    if (known !== undefined && known.text === HOST.readFile(path)) return known;
    const file = HOST.getSourceFile(path, version, onError);
    if (file !== undefined) PARSED.set(path, file);
    return file;
  },
};

export interface GateRead {
  files: string[];
  written: string[];
  impure: ImpurePlace[];
  generated: string;
  program: () => ts.Program;
  fits: (changed: Sources) => boolean;
}

export const readByGate = (implementation: string, sources: Sources = sourcesFrom(implementation)): GateRead => {
  const start = resolve(implementation);
  const generated = start.replace(/\.implementation\.ts$/u, ".generated.ts");
  let made: ts.Program | undefined;
  const program = (): ts.Program => (made ??= ts.createProgram([start, generated], OPTIONS, CACHING));
  const { files, impure } = placesIn(start, sources, program);
  const wrongIn = (made: ts.Program): number => files.reduce((count, path) => count + made.getSemanticDiagnostics(made.getSourceFile(path)).length + made.getSyntacticDiagnostics(made.getSourceFile(path)).length, 0);
  const fits = (changed: Sources): boolean => {
    const before = program();
    const host: ts.CompilerHost = { ...CACHING, getSourceFile: (path, version, onError) => (changed.has(path) ? ts.createSourceFile(path, changed.get(path) ?? "", version) : CACHING.getSourceFile(path, version, onError)) };
    return wrongIn(ts.createProgram([start, generated], OPTIONS, host, before)) <= wrongIn(before);
  };
  return { files, written: files.filter((path) => !trusted(dirname(start), path)), impure, generated, program, fits };
};

export const impurePlaces = (implementation: string): string[] => readByGate(implementation).impure.map(({ place }) => place);

export const readWaivers = (path: string): WaiversRead => waiversIn(textAt(path) ?? "");
