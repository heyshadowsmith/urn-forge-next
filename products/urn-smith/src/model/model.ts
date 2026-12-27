export type TypeKind = "boolean" | "decimal" | "string" | "object" | "array" | "map" | "union";

export const TAG = "kind";

export const KINDS: TypeKind[] = ["boolean", "decimal", "string", "object", "array", "map", "union"];


export type TypeModel =
  | { kind: "boolean" | "decimal" | "string" }
  | { ref: string; arguments: Record<string, TypeModel> }
  | { parameter: string };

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
  deprecated: boolean;
}

export interface TransitionModel {
  operation: string;
  from: string[];
  to: string[];
}

export interface LifecycleModel {
  urn: string;
  description: string;
  intent: string;
  subject: string;
  stateProperty: string;
  states: string[];
  initial: string[];
  final: string[];
  transitions: TransitionModel[];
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
  lifecycles?: Record<string, LifecycleModel>;
}
