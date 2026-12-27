import { implementation as core } from "../contracts/core.implementation.ts";
import { valueOf } from "../contracts/runtime.ts";
import { entries, type FindPart } from "./types.ts";

const CORE_RULE = "urn:urn-smith:core:rule:";

export interface Use {
  rule: string;
  given: unknown;
}

export interface Chain {
  uses: Use[];
  part: unknown;
  scope: Map<string, unknown>;
  kind: string;
}

export const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const usesOf = (part: unknown): Use[] =>
  list(valueOf(part, "rules")).flatMap((use) => entries(use).map(([urn, given]) => ({ rule: urn.replace(CORE_RULE, ""), given })));

export const keeps = (value: unknown, { rule, given }: Use): boolean => {
  const check: (input: unknown) => boolean = Object(valueOf(core, `${rule.replace(/-(.)/gu, (_match, letter: string) => letter.toUpperCase())}Check`));
  try {
    return check({ ...Object(given), value });
  } catch {
    return true;
  }
};

export const closed = (type: unknown, scope: Map<string, unknown>): unknown => {
  if (typeof type === "string") return scope.get(type) ?? type;
  return Object.fromEntries(entries(type).map(([urn, given]) => [urn, Object.fromEntries(entries(given).map(([name, argument]) => [name, closed(argument, scope)]))]));
};

export const chainOf = (find: FindPart, type: unknown, seen: string[] = []): Chain => {
  const [[urn, given] = [String(type), undefined]] = entries(type);
  const part = seen.includes(urn) ? undefined : find(urn);
  const scope = new Map(entries(given));
  if (part === undefined) return { uses: [], part, scope, kind: urn };
  const base = chainOf(find, closed(valueOf(part, "type"), scope), [...seen, urn]);
  return { uses: [...base.uses, ...usesOf(part)], part: base.part ?? part, scope: base.part === undefined ? scope : base.scope, kind: base.kind };
};
