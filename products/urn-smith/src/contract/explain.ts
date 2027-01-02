import { OperationNameSchema } from "../contracts/contract-checking.generated.ts";
import { parse, valueOf } from "../contracts/runtime.ts";
import { FITS_TYPE, nameOf } from "../model/parts.ts";
import { NONE, type ProblemWithoutSeverity } from "./problem.ts";
import type { TaggedContract } from "./tagged.ts";
import { headOf } from "./types.ts";
import { STRUCTURES } from "./vocabulary.ts";

interface Issue {
  path: readonly PropertyKey[];
  rule: string;
  message: string;
}

export const FORBIDDEN_KEY = "Must not use the key ";
const NAME_PATTERN = "Must match [a-z][a-z0-9]*(-[a-z][a-z0-9]*)*";
const NAME = "Must be lowercase words joined by hyphens";

export const listed = (names: string[]): string => names.join(", ").replace(/, ([^,]*)$/u, " and $1");

export const nameFor = (text: string): string | undefined => {
  const name = text
    .replace(/([a-z0-9])([A-Z])/gu, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/gu, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^[-0-9]+|-+$/gu, "")
    .replace(/-(?=[0-9])/gu, "");
  return parse(OperationNameSchema, name).ok ? name : undefined;
};

const nameTold = (key: string, value: unknown, isKey: boolean): string =>
  `${isKey ? `Key "${key}": ` : ""}${NAME}, such as ${nameFor(isKey ? key : String(value)) ?? "order-line"}`;

const EMPTY = new Map<unknown, Map<string, string>>([[NONE, new Map([["properties", "Must have 1 or more properties"], ["variants", "Must have 2 or more variants"]])]]);

const structureTold = (definition: unknown, fields: string[]): string | undefined => {
  const base = headOf(valueOf(definition, "type"));
  const found = listed(fields.filter((field) => valueOf(definition, field) !== undefined));
  return base.startsWith("urn:") ? `Must not have ${found}, because it narrows ${base} and keeps the structure of that definition` : undefined;
};

const toldOf = (path: string[], file: unknown, rule: string, message: string): string | undefined => {
  const value = path.reduce<unknown>((at, key) => valueOf(at, key), file);
  if (message.endsWith(NAME_PATTERN)) return nameTold(path.at(-1)!, value, message.startsWith("Key "));
  const [section, , field, , , part] = path;
  if (section !== "definitions") return part === "when" ? "Must be always, otherwise or the URN of an operation" : undefined;
  const structure = STRUCTURES.get(nameOf(rule));
  if (structure !== undefined) return structureTold(value, structure.takes);
  return EMPTY.get(value)?.get(String(field));
};

export const explained = ({ path, rule, message }: Issue, file: unknown, tagged: TaggedContract): ProblemWithoutSeverity => {
  const place = tagged.written(path);
  const at = place.map((each) => String(each));
  return { path: at.map((key) => `/${key}`).join(""), rule, message: toldOf(at, file, rule, message) ?? message, ...(rule === FITS_TYPE && !message.startsWith(FORBIDDEN_KEY) ? tagged.toldAt(place) : undefined) };
};
