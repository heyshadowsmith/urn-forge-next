import type { UncheckedWaiver } from "../contracts/scenario-checking.generated.ts";
import { readYaml } from "../contracts/yaml.ts";

export interface Waiver extends Omit<UncheckedWaiver, "line" | "occurrence"> {
  line: number;
  occurrence: number;
}

export interface WaiversRead {
  waivers: Waiver[];
  malformed: number[];
}

const NEEDED = ["function", "from", "to", "occurrence", "reason"];
const KEYS = [...NEEDED, "file"];

const waiverOf = (item: object, line: number): Waiver | undefined => {
  const fields = Object.entries(item);
  if (fields.some(([key, value]) => !KEYS.includes(key) || typeof value !== "string" || value.trim() === "")) return undefined;
  const field = (key: string): string => fields.flatMap(([name, value]) => (name === key ? [`${value}`] : [])).join("");
  if (NEEDED.some((key) => field(key) === "") || !/^[1-9]\d*$/u.test(field("occurrence"))) return undefined;
  return { line, function: field("function"), ...(field("file") === "" ? {} : { file: field("file") }), from: field("from"), to: field("to"), occurrence: Number(field("occurrence")), reason: field("reason").trim() };
};

export const waiversIn = (text: string): WaiversRead => {
  const { value, faults, keys, lineOf } = readYaml(text, "failsafe");
  const lineAt = (index: string): number => lineOf([index])!;
  if (faults.length > 0) return { waivers: [], malformed: faults.map(({ line }) => line) };
  if (keys.length > 0) return { waivers: [], malformed: keys.map((path) => lineAt(path.split("/")[1]!)) };
  if (value === null) return { waivers: [], malformed: [] };
  if (!Array.isArray(value)) return { waivers: [], malformed: [1] };
  const read = value.map((item: object, index) => ({ line: lineAt(`${index}`), waiver: waiverOf(item, lineAt(`${index}`)) }));
  return { waivers: read.flatMap(({ waiver }) => waiver ?? []), malformed: read.filter(({ waiver }) => waiver === undefined).map(({ line }) => line) };
};
