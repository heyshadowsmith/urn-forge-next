import { rootName } from "../expr/evaluate.ts";
import { parseExpression } from "../expr/parse.ts";
import type { Contract } from "../load/parse.ts";
import type { CapabilityDomainModel, Element, Field, Invariant, Meta } from "./model.ts";

interface RawMeta {
  summary: string;
  "domain-intent": string;
  examples?: string[];
  "agent-directives"?: string[];
}

interface RawElement extends Omit<Element, "items" | "properties" | "meta"> {
  items?: RawElement;
  properties?: Record<string, RawElement>;
  meta: RawMeta;
}

interface RawInvariant {
  id: string;
  expression: string;
  cases?: Invariant["cases"];
  meta: RawMeta;
}

interface Raw {
  urn: string;
  version: string;
  meta: RawMeta;
  shape: Record<string, RawElement>;
  invariants: RawInvariant[];
}

const meta = (raw: RawMeta): Meta => ({ summary: raw.summary, domainIntent: raw["domain-intent"], examples: raw.examples ?? [], agentDirectives: raw["agent-directives"] ?? [] });

const present = <T extends object>(value: T): T => Object.fromEntries(Object.entries(value).filter(([, inner]) => inner !== undefined)) as T;

const element = (raw: RawElement, urn: string): Element =>
  present({
    type: raw.type,
    format: raw.format,
    pattern: raw.pattern,
    enum: raw.enum,
    minimum: raw.minimum,
    maximum: raw.maximum,
    ref: raw.ref,
    items: raw.items === undefined ? undefined : element(raw.items, urn),
    properties: raw.properties === undefined ? undefined : fields(raw.properties, urn),
    meta: meta(raw.meta),
  });

const fields = (raw: Record<string, RawElement>, urn: string): Field[] =>
  Object.keys(raw)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .map((name) => ({ name, urn: `${urn}:${name}`, ...element(raw[name] as RawElement, `${urn}:${name}`) }));

const invariant = (raw: RawInvariant, urn: string): Invariant => {
  const parsed = parseExpression(raw.expression);
  if (!parsed.ok) throw new Error(`${raw.id} does not parse at ${parsed.at}: ${parsed.message}`);
  return { id: raw.id, urn: `${urn}:invariant:${raw.id}`, expression: { source: raw.expression, tree: parsed.expression }, cases: raw.cases ?? [], meta: meta(raw.meta) };
};

export const normalize = (contract: Contract): CapabilityDomainModel => {
  const raw = contract as unknown as Raw;
  return {
    header: { urn: raw.urn, version: raw.version, root: rootName(raw.urn), meta: meta(raw.meta) },
    shape: fields(raw.shape, `${raw.urn}:shape`),
    invariants: raw.invariants.map((rule) => invariant(rule, raw.urn)),
  };
};
