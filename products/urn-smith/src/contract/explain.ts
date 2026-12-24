import { OperationNameSchema } from "../contracts/contract-checking.generated.ts";
import { parse, valueOf } from "../contracts/runtime.ts";
import { CONTRACT_CHECKING_URN, isRecord, NONE, type ProblemWithoutSeverity } from "./problem.ts";
import type { TaggedContract } from "./tagged.ts";

type Told = Partial<Pick<ProblemWithoutSeverity, "message" | "fix">>;

interface Issue {
  path: readonly PropertyKey[];
  rule: string;
  message: string;
  fix: string;
}

const STRUCTURE = new Map([
  [`${CONTRACT_CHECKING_URN}:rule:structure-of-an-object`, { kind: "object", fields: ["properties", "identifier"] }],
  [`${CONTRACT_CHECKING_URN}:rule:structure-of-an-array`, { kind: "array", fields: ["items"] }],
  [`${CONTRACT_CHECKING_URN}:rule:structure-of-a-map`, { kind: "map", fields: ["keys", "values"] }],
  [`${CONTRACT_CHECKING_URN}:rule:structure-of-a-union`, { kind: "union", fields: ["variants"] }],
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
  if (name === undefined) return { message: `${start}${NAME}, such as order-line`, fix: `Write ${NAME.slice("Must be ".length)}, such as order-line` };
  const property = path[2] === "properties";
  return { message: `${start}${NAME}, such as ${name}`, fix: property ? `Use ${name}; when ${key} is a key in JSON, change it to ${name} where your code reads the JSON` : `Use ${name}` };
};

const EMPTY = new Map<string, Told>([
  ["properties", { message: "Must have 1 or more properties", fix: "Add a property, or use urn:urn-smith:core:definition:map-of for a value whose keys are not known" }],
  ["variants", { message: "Must have 2 or more variants", fix: "Add variants, or use another kind" }],
]);

const structureTold = (definition: unknown, { kind, fields }: { kind: string; fields: string[] }): Told => {
  const type = valueOf(definition, "type");
  const base = isRecord(type) ? Object.keys(type)[0]! : String(type);
  if (!base.startsWith("urn:")) return {};
  const found = listed(fields.filter((field) => valueOf(definition, field) !== undefined));
  return {
    message: `Must not have ${found}, because it narrows ${base} and keeps the structure of that definition`,
    fix: `Remove ${found}, or make a new definition with the type ${kind}`,
  };
};

const operationTold = ([section, , field, , , part]: string[]): Told => {
  if (section !== "operations") return {};
  if (field === "body") return { message: "Must not have a body, because a contract holds no implementation", fix: "Remove body, and write the logic of the operation in the implementation" };
  if (part !== "when") return {};
  return {
    message: "Must be always, otherwise or the URN of an operation",
    fix: "Move the logic to an operation that takes the same input and gives one boolean, and write the URN of that operation here",
  };
};

const toldOf = (path: string[], file: unknown, rule: string, message: string): Told | undefined => {
  const value = path.reduce<unknown>((at, key) => valueOf(at, key), file);
  if (message.endsWith(NAME_PATTERN)) return nameTold(path, value, message);
  const [section, , field] = path;
  if (section !== "definitions") return operationTold(path);
  const structure = STRUCTURE.get(rule);
  if (structure !== undefined) return structureTold(value, structure);
  return value === NONE ? EMPTY.get(String(field)) : undefined;
};

export const explained = ({ path, rule, message, fix }: Issue, file: unknown, tagged: TaggedContract): ProblemWithoutSeverity => {
  const place = tagged.written(path);
  const keys = place.map((key) => String(key));
  return { path: keys.map((key) => `/${key}`).join(""), rule, message, fix, ...toldOf(keys, file, rule, message), ...(rule === FITS_TYPE && !message.startsWith(FORBIDDEN_KEY) ? tagged.toldAt(place) : undefined) };
};
