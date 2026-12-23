import { existsSync, readFileSync } from "node:fs";
import { isMap, isScalar, isSeq, LineCounter, parseDocument, type YAMLMap } from "yaml";
import type { Mutant } from "./mutate.ts";

export interface Waiver {
  line: number;
  function: string;
  file?: string;
  from: string;
  to: string;
  occurrence: number;
  reason: string;
}

export interface WaiversRead {
  waivers: Waiver[];
  malformed: number[];
}

const NEEDED = ["function", "from", "to", "occurrence", "reason"];
const KEYS = new Set([...NEEDED, "file"]);

const waiverOf = (node: YAMLMap, line: number): Waiver | undefined => {
  const fields = new Map<string, string>();
  for (const { key, value } of node.items) {
    if (!isScalar(key) || !isScalar(value) || typeof key.value !== "string" || typeof value.value !== "string") return undefined;
    if (!KEYS.has(key.value) || value.value.trim() === "") return undefined;
    fields.set(key.value, value.value);
  }
  if (NEEDED.some((key) => !fields.has(key)) || !/^[1-9]\d*$/u.test(fields.get("occurrence") ?? "")) return undefined;
  const field = (key: string): string => fields.get(key) ?? "";
  const file = fields.get("file");
  return { line, function: field("function"), ...(file === undefined ? {} : { file }), from: field("from"), to: field("to"), occurrence: Number(field("occurrence")), reason: field("reason").trim() };
};

export const readWaivers = (path: string): WaiversRead => {
  if (!existsSync(path)) return { waivers: [], malformed: [] };
  const lines = new LineCounter();
  const document = parseDocument(readFileSync(path, "utf8"), { schema: "failsafe", lineCounter: lines });
  const lineAt = (offset: number | undefined): number => Math.max(1, lines.linePos(offset ?? 0).line);
  if (document.errors.length > 0) return { waivers: [], malformed: document.errors.map(({ pos }) => lineAt(pos[0])) };
  if (document.contents === null || (isScalar(document.contents) && document.contents.value === "")) return { waivers: [], malformed: [] };
  if (!isSeq(document.contents)) return { waivers: [], malformed: [1] };
  const read: WaiversRead = { waivers: [], malformed: [] };
  for (const item of document.contents.items) {
    const line = lineAt((item as { range?: [number, number, number] | null }).range?.[0]);
    const waiver = isMap(item) ? waiverOf(item, line) : undefined;
    if (waiver === undefined) read.malformed.push(line);
    else read.waivers.push(waiver);
  }
  return read;
};

export const waives = (waiver: Waiver, mutant: Mutant): boolean =>
  waiver.function === mutant.function && waiver.from === mutant.from && waiver.to === mutant.to && waiver.occurrence === mutant.occurrence;
