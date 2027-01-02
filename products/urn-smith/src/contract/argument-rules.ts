import { fill, valueOf } from "../contracts/runtime.ts";
import { CORE_RULE } from "../model/parts.ts";
import { chainOf, closed, keeps, type Use } from "./chain.ts";
import { NONE } from "./problem.ts";
import { entries, type FindPart, list } from "./types.ts";

interface BrokenRule {
  path: string;
  message: string;
}

const PARAMETER = /\{([^{}]*)\}/gu;

export const parametersIn = (text: unknown): string[] => [...String(text).matchAll(PARAMETER)].map(([, parameter = ""]) => parameter);

const told = (find: FindPart, { rule, given }: Use): string =>
  String(valueOf(find(`${CORE_RULE}${rule}`), "failure-message")).replace(PARAMETER, (_match, parameter: string) => fill([{ parameter }], Object(given)));

export const brokenRules = (find: FindPart, type: unknown, given: unknown, path: string): BrokenRule[] => {
  const { uses, part, scope, kind } = chainOf(find, type);
  const inside = (field: unknown, value: unknown, key: string): BrokenRule[] => brokenRules(find, closed(field, scope), value, `${path}/${key}`);
  const empty = kind === "array" ? [] : kind === "map" ? {} : given;
  const value = given === NONE ? empty : given;
  return [
    ...uses.filter((use) => !keeps(value, use)).map((use) => ({ path, message: `Must keep the rules of its type: ${told(find, use)}` })),
    ...list(given).flatMap((item, index) => inside(valueOf(part, "items"), item, String(index))),
    ...entries(given).flatMap(([name, member]) => (kind === "map" ? [...inside(valueOf(part, "keys"), name, name), ...inside(valueOf(part, "values"), member, name)] : inside(valueOf(valueOf(part, "properties"), name), member, name))),
  ];
};
