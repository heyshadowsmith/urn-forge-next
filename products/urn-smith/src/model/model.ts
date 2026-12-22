export type TypeKind = "boolean" | "decimal" | "string" | "object" | "array" | "map" | "union";

export type JsonType = "boolean" | "number" | "string" | "object" | "array";

export type TypeModel =
  | { kind: "boolean" | "decimal" | "string" }
  | { ref: string; arguments: Record<string, TypeModel> }
  | { parameter: string }
  | { function: { takes: Record<string, TypeModel>; gives: TypeModel } }
  | { list: TypeModel }
  | { map: TypeModel }
  | { open: TypeKind[] | "any" };

export type ValueModel = { decimal: string } | { string: string } | { boolean: boolean } | { list: ValueModel[] } | { map: Record<string, ValueModel> };

export interface RuleUseModel {
  rule: string;
  arguments: Record<string, ValueModel>;
}

export interface PropertyModel {
  type: TypeModel;
  required: boolean;
}

export interface VariantModel {
  type: TypeModel;
  json?: JsonType;
}

export interface DefinitionModel {
  urn: string;
  description: string;
  intent: string;
  kind: TypeKind;
  narrows?: TypeModel;
  typeParameters: Record<string, TypeKind[] | "any">;
  properties?: Record<string, PropertyModel>;
  items?: TypeModel;
  keys?: TypeModel;
  values?: TypeModel;
  variants?: Record<string, VariantModel>;
  tag?: string;
  identifier?: string;
  identifies?: string;
  rules: RuleUseModel[];
  deprecated: boolean;
}

export type BodyModel =
  | { path: string[]; type: TypeModel }
  | { literal: ValueModel; type: TypeModel }
  | { value: ValueModel; definition: TypeModel; type: TypeModel }
  | { let: string; value: BodyModel; in: BodyModel; type: TypeModel }
  | { call: string; with: Record<string, BodyModel>; typeArguments?: Record<string, TypeModel>; type: TypeModel }
  | { make: TypeModel; properties: Record<string, BodyModel>; type: TypeModel }
  | { apply: BodyModel; with: Record<string, BodyModel>; type: TypeModel }
  | { each: Record<string, string>; gives: BodyModel; type: TypeModel };

export type MessageModel = (string | { parameter: string })[];

export interface RuleModel {
  urn: string;
  description: string;
  intent: string;
  appliesTo: string[];
  check: string;
  parameters: Record<string, PropertyModel>;
  failureMessage: MessageModel;
  fix: MessageModel;
  severity: "error" | "warning";
  deprecated: boolean;
}

export interface OutputModel {
  name: string;
  value?: TypeModel;
  rules: RuleUseModel[];
  when: "always" | "otherwise" | { operation: string };
}

export const conditionsOf = (operation: OperationModel): string[] => operation.outputs.flatMap(({ when }) => (typeof when === "object" ? [when.operation] : []));

export interface OperationModel {
  urn: string;
  description: string;
  intent: string;
  typeParameters: Record<string, TypeKind[] | "any">;
  input: TypeModel;
  outputs: OutputModel[];
  rules: RuleUseModel[];
  body: BodyModel | "none";
  deprecated: boolean;
}

export interface ContractModel {
  urn: string;
  namespace: string;
  domain: string;
  version: string;
  description: string;
  intent: string;
}

export interface DomainModel {
  contract: ContractModel;
  uses: Record<string, string>;
  definitions: Record<string, DefinitionModel>;
  rules: Record<string, RuleModel>;
  operations: Record<string, OperationModel>;
}
