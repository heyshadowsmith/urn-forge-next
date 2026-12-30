import { OperationNameSchema } from "../contracts/contract-checking.generated.ts";
import { parse, valueOf } from "../contracts/runtime.ts";
import { CONTRACT_CHECKING_URN, isRecord, NONE, type ProblemWithoutSeverity } from "./problem.ts";
import type { TaggedContract } from "./tagged.ts";

type Told = Partial<Pick<ProblemWithoutSeverity, "message">>;

interface Issue {
  path: readonly PropertyKey[];
  rule: string;
  message: string;
}

const STRUCTURE = new Map([
  [`${CONTRACT_CHECKING_URN}:rule:structure-of-an-object`, ["properties", "identifier"]],
  [`${CONTRACT_CHECKING_URN}:rule:structure-of-an-array`, ["items"]],
  [`${CONTRACT_CHECKING_URN}:rule:structure-of-a-map`, ["keys", "values"]],
  [`${CONTRACT_CHECKING_URN}:rule:structure-of-a-union`, ["variants"]],
]);
const FITS_TYPE = "urn:urn-smith:core:rule:value-fits-type";
const FORBIDDEN_KEY = "Must not use the key ";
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

const nameTold = (path: string[], value: unknown, message: string): Told => {
  const key = path.at(-1)!;
  const isKey = message.startsWith("Key ");
  const given = isKey ? key : String(value);
  const name = nameFor(given);
  const start = isKey ? `Key "${key}": ` : "";
  if (name === undefined) return { message: `${start}${NAME}, such as order-line` };
  return { message: `${start}${NAME}, such as ${name}` };
};

const EMPTY = new Map<string, Told>([
  ["properties", { message: "Must have 1 or more properties" }],
  ["variants", { message: "Must have 2 or more variants" }],
]);

const structureTold = (definition: unknown, fields: string[]): Told => {
  const type = valueOf(definition, "type");
  const base = isRecord(type) ? Object.keys(type)[0]! : String(type);
  if (!base.startsWith("urn:")) return {};
  const found = listed(fields.filter((field) => valueOf(definition, field) !== undefined));
  return {
    message: `Must not have ${found}, because it narrows ${base} and keeps the structure of that definition`,
  };
};

const operationTold = ([, , , , , part]: string[]): Told => (part === "when" ? { message: "Must be always, otherwise or the URN of an operation" } : {});

const toldOf = (path: string[], file: unknown, rule: string, message: string): Told | undefined => {
  const value = path.reduce<unknown>((at, key) => valueOf(at, key), file);
  if (message.endsWith(NAME_PATTERN)) return nameTold(path, value, message);
  const [section, , field] = path;
  if (section !== "definitions") return operationTold(path);
  const structure = STRUCTURE.get(rule);
  if (structure !== undefined) return structureTold(value, structure);
  return value === NONE ? EMPTY.get(String(field)) : undefined;
};

export const explained = ({ path, rule, message }: Issue, file: unknown, tagged: TaggedContract): ProblemWithoutSeverity => {
  const place = tagged.written(path);
  const keys = place.map((key) => String(key));
  return { path: keys.map((key) => `/${key}`).join(""), rule, message, ...toldOf(keys, file, rule, message), ...(rule === FITS_TYPE && !message.startsWith(FORBIDDEN_KEY) ? tagged.toldAt(place) : undefined) };
};
