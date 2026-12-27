import { Decimal } from "../contracts/runtime.ts";
import { KINDS } from "../model/model.ts";
import { isRecord, NONE } from "./problem.ts";

export interface Told {
  message: string;
  fix: string;
}

export interface TaggedContract {
  value: unknown;
  written: (path: readonly PropertyKey[]) => PropertyKey[];
  toldAt: (path: readonly PropertyKey[]) => Told | undefined;
}

type ReadPlace = (value: unknown, path: readonly PropertyKey[]) => unknown;

const TYPE: Told = { message: "Must be the name of a type, or a definition with its type arguments", fix: "Write a kind such as string, or the URN of a definition" };
const TYPE_ARGUMENTS: Told = { message: "Must be a map that gives each type parameter its type", fix: "Write each type parameter with its type, such as t: string" };
const ONLY_A_NAME: Told = { message: "Must not have type arguments, because only a definition takes them", fix: "Write only the name, or the URN of a definition" };
const ANY_OR_KINDS: Told = { message: "Must be any or a list of kinds", fix: "Write any, or a list of kinds" };
const ARGUMENT: Told = { message: "Must be a text, a number, a boolean, a list or a map", fix: "Write a text, a number, true, false, a list or a map" };
const noneOr = (kind: string): Told => ({ message: `Must be none or a ${kind}`, fix: `Write none, or a ${kind}` });

const textOf = (path: readonly PropertyKey[]): string => JSON.stringify(path.map((key) => String(key)));

export const taggedContract = (contract: unknown): TaggedContract => {
  const wrappers = new Set<object>();
  const told = new Map<string, Told>();

  const tagged = (kind: string, field: string, value: unknown): object => {
    const wrapper = { kind, [field]: value };
    wrappers.add(wrapper);
    return wrapper;
  };
  const placed = (value: unknown, path: readonly PropertyKey[], tell: Told): unknown => {
    told.set(textOf(path), tell);
    return value;
  };

  const eachEntry = (value: Record<string, unknown>, path: readonly PropertyKey[], read: (key: string) => ReadPlace | undefined): object =>
    Object.fromEntries(Object.entries(value).map(([key, item]) => [key, read(key)?.(item, [...path, key]) ?? item]));
  const eachItem = (value: unknown[], path: readonly PropertyKey[], read: ReadPlace): unknown[] => value.map((item, index) => read(item, [...path, index]));

  const object =
    (fields: Record<string, ReadPlace>): ReadPlace =>
    (value, path) =>
      isRecord(value) ? eachEntry(value, path, (key) => new Map(Object.entries(fields)).get(key)) : value;
  const mapOf =
    (read: ReadPlace): ReadPlace =>
    (value, path) =>
      isRecord(value) ? eachEntry(value, path, () => read) : value;
  const listOf =
    (read: ReadPlace): ReadPlace =>
    (value, path) =>
      Array.isArray(value) ? eachItem(value, path, read) : value;
  const noneOrMap =
    (read: ReadPlace): ReadPlace =>
    (value, path) =>
      value === NONE ? {} : isRecord(value) ? eachEntry(value, path, () => read) : placed(value, path, noneOr("map"));
  const noneOrList =
    (read: ReadPlace): ReadPlace =>
    (value, path) =>
      value === NONE ? [] : Array.isArray(value) ? eachItem(value, path, read) : placed(value, path, noneOr("list"));

  const asWritten: ReadPlace = (value) => value;
  const kinds: ReadPlace = (value, path) => (value === "any" ? [...KINDS] : placed(value, path, ANY_OR_KINDS));
  const type: ReadPlace = (value, path) => {
    if (typeof value === "string") return tagged("named", "name", value);
    return isRecord(value) ? tagged("applied", "application", eachEntry(value, path, (key) => typeArgumentsOf(key.startsWith("urn:")))) : placed(value, path, TYPE);
  };
  const typeArgumentsOf =
    (ofDefinition: boolean): ReadPlace =>
    (value, path) => {
      if (!isRecord(value)) return placed(value, path, ofDefinition ? TYPE_ARGUMENTS : ONLY_A_NAME);
      return ofDefinition ? eachEntry(value, path, () => type) : {};
    };
  const argument: ReadPlace = (value, path) => {
    if (typeof value === "string") return tagged("text", "value", value);
    if (value instanceof Decimal) return tagged("number", "value", value);
    if (typeof value === "boolean") return tagged("flag", "value", value);
    if (Array.isArray(value)) return tagged("list", "items", eachItem(value, path, argument));
    return isRecord(value) ? tagged("map", "entries", eachEntry(value, path, () => argument)) : placed(value, path, ARGUMENT);
  };
  const ruleUses = noneOrList(mapOf(noneOrMap(argument)));
  const typeParameters = noneOrMap(kinds);
  const types = mapOf(type);

  const file = object({
    uses: noneOrMap(asWritten),
    definitions: noneOrMap(object({ type, "type-parameters": typeParameters, properties: types, items: type, keys: type, values: type, variants: types, rules: ruleUses })),
    rules: noneOrMap(object({ "applies-to": noneOrList(asWritten) })),
    operations: noneOrMap(object({ "type-parameters": typeParameters, input: type, outputs: listOf(mapOf(object({ value: type, rules: ruleUses }))), rules: ruleUses })),
    lifecycles: noneOrMap(object({ final: noneOrList(asWritten) })),
  });
  const value = file(contract, []);

  const written = (path: readonly PropertyKey[]): PropertyKey[] => {
    let at: unknown = value;
    return path.filter((key) => {
      const holder: object = Object(at);
      at = new Map(Object.entries(holder)).get(String(key));
      return !wrappers.has(holder);
    });
  };
  return { value, written, toldAt: (path) => told.get(textOf(path)) };
};
