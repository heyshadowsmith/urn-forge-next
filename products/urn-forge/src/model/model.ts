export type Kind = "boolean" | "decimal" | "string" | "object" | "array" | "map" | "union";

export type JsonType = "boolean" | "number" | "string" | "object" | "array";

export type TypeIr =
  | { kind: "boolean" | "decimal" | "string" }
  | { ref: string; arguments: Record<string, TypeIr> }
  | { parameter: string }
  | { function: { takes: Record<string, TypeIr>; gives: TypeIr } };

export type ValueIr = { decimal: string } | { string: string } | { boolean: boolean } | { list: ValueIr[] } | { map: Record<string, ValueIr> };

export interface RuleUseIr {
  rule: string;
  arguments: Record<string, ValueIr>;
}

export interface PropertyIr {
  type: TypeIr;
  required: boolean;
}

export interface VariantIr {
  type: TypeIr;
  json?: JsonType;
}

export interface DefinitionIr {
  urn: string;
  description: string;
  intent: string;
  kind: Kind;
  narrows?: TypeIr;
  typeParameters: Record<string, Kind[] | "any">;
  properties?: Record<string, PropertyIr>;
  items?: TypeIr;
  keys?: TypeIr;
  values?: TypeIr;
  variants?: Record<string, VariantIr>;
  tag?: string;
  identifier?: string;
  identifies?: string;
  rules: RuleUseIr[];
  deprecated: boolean;
}

export interface ContractIr {
  urn: string;
  namespace: string;
  domain: string;
  version: string;
  description: string;
  intent: string;
  callers: "ignore-unknown" | "refuse-unknown";
}

export interface DomainModel {
  contract: ContractIr;
  uses: Record<string, string>;
  definitions: Record<string, DefinitionIr>;
}
