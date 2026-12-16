export type Kind = "boolean" | "decimal" | "string" | "object" | "array" | "map" | "union";

export type JsonType = "boolean" | "number" | "string" | "object" | "array";

export type TypeIr =
  | { kind: "boolean" | "decimal" | "string" }
  | { ref: string; arguments: Record<string, TypeIr> }
  | { parameter: string }
  | { function: { takes: Record<string, TypeIr>; gives: TypeIr } }
  | { list: TypeIr }
  | { map: TypeIr }
  | { open: Kind[] | "any" };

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

export type BodyIr =
  | { path: string[]; type: TypeIr }
  | { literal: ValueIr; type: TypeIr }
  | { value: ValueIr; definition: TypeIr; type: TypeIr }
  | { let: string; value: BodyIr; in: BodyIr; type: TypeIr }
  | { call: string; with: Record<string, BodyIr>; typeArguments?: Record<string, TypeIr>; type: TypeIr }
  | { make: TypeIr; properties: Record<string, BodyIr>; type: TypeIr }
  | { apply: BodyIr; with: Record<string, BodyIr>; type: TypeIr }
  | { each: Record<string, string>; gives: BodyIr; type: TypeIr };

export type MessageIr = (string | { parameter: string })[];

export interface RuleIr {
  urn: string;
  description: string;
  intent: string;
  appliesTo: string[];
  check: string;
  parameters: Record<string, PropertyIr>;
  failureMessage: MessageIr;
  fix: MessageIr;
  severity: "error" | "warning";
  deprecated: boolean;
}

export interface OutputIr {
  name: string;
  value?: TypeIr;
  rules: RuleUseIr[];
  when: "always" | "otherwise" | BodyIr;
}

export interface OperationIr {
  urn: string;
  description: string;
  intent: string;
  typeParameters: Record<string, Kind[] | "any">;
  input: TypeIr;
  outputs: OutputIr[];
  rules: RuleUseIr[];
  body: BodyIr | "none";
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
  rules: Record<string, RuleIr>;
  operations: Record<string, OperationIr>;
}
