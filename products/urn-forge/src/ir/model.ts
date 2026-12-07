import type { Expression } from "../expr/parse.ts";

export interface Meta {
  summary: string;
  domainIntent: string;
  examples: string[];
  agentDirectives: string[];
}

export interface Element {
  type: "string" | "integer" | "number" | "boolean" | "array" | "object";
  format?: string;
  pattern?: string;
  enum?: (string | bigint)[];
  minimum?: number | bigint;
  maximum?: number | bigint;
  ref?: string;
  items?: Element;
  properties?: Field[];
  meta: Meta;
}

export interface Field extends Element {
  name: string;
  urn: string;
}

export interface Invariant {
  id: string;
  urn: string;
  expression: { source: string; tree: Expression };
  cases: { record: Record<string, unknown>; holds: boolean }[];
  meta: Meta;
}

export interface DerivationInput {
  name: string;
  type: Element["type"];
  field?: string;
}

export interface Derivation {
  name: string;
  urn: string;
  inputs: DerivationInput[];
  output: Element["type"];
  cases: { inputs: Record<string, unknown>; output: unknown }[];
  meta: Meta;
}

export interface CapabilityDomainModel {
  header: { urn: string; version: string; root: string; meta: Meta };
  shape: Field[];
  invariants: Invariant[];
  derivations: Derivation[];
}
