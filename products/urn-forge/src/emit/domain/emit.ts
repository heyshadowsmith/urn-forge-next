import type { DefinitionIr, DomainModel, RuleIr, RuleUseIr, TypeIr, ValueIr } from "../../model/model.ts";
import { camel, partName, pascal } from "./names.ts";

export interface EmitOptions {
  runtime?: string;
  path?: (contract: DomainModel) => string;
}

interface Context {
  model: DomainModel;
  byUrn: Map<string, DomainModel>;
  aliases: Map<string, string>;
  used: Set<string>;
  pending: Set<string>;
}

const quote = (text: string): string => JSON.stringify(text);

const key = (name: string): string => (/^[A-Za-z_$][\w$]*$/.test(name) ? name : quote(name));

const line = (text: string): string => text.replace(/\s+/g, " ").replaceAll("*/", "*\\/").trim();

const doc = (part: { urn: string; description: string; intent: string; deprecated: boolean }): string[] => [
  "/**",
  ` * ${line(part.description)}`,
  " *",
  ` * @intent ${line(part.intent)}`,
  ` * @see ${part.urn}`,
  ...(part.deprecated ? [" * @deprecated"] : []),
  " */",
];

const prefix = (context: Context, urn: string): string => {
  const { contract } = partName(urn);
  if (contract === context.model.contract.urn) return "";
  context.used.add(contract);
  return `${context.aliases.get(contract) ?? camel(partName(urn).domain)}.`;
};

const definitionOf = (context: Context, urn: string): DefinitionIr | undefined => {
  const { contract, name } = partName(urn);
  return context.byUrn.get(contract)?.definitions[name];
};

const ruleOf = (context: Context, urn: string): RuleIr | undefined => {
  const { contract, name } = partName(urn);
  return context.byUrn.get(contract)?.rules[name];
};

const ordered = (context: Context, urn: string, values: Record<string, TypeIr>): TypeIr[] =>
  Object.keys(definitionOf(context, urn)?.typeParameters ?? {}).map((parameter) => values[parameter] ?? { open: "any" });

const typeName = (context: Context, urn: string): string => `${prefix(context, urn)}${pascal(partName(urn).name)}`;

const generic = (context: Context, urn: string): boolean => Object.keys(definitionOf(context, urn)?.typeParameters ?? {}).length > 0;

const schemaName = (context: Context, urn: string): string => {
  const { name } = partName(urn);
  return `${prefix(context, urn)}${generic(context, urn) ? `${camel(name)}Schema` : `${pascal(name)}Schema`}`;
};

const listOf = (text: string): string => (/^[\w.]+$/.test(text) ? `${text}[]` : `(${text})[]`);

export const typeText = (context: Context, type: TypeIr): string => {
  if ("kind" in type) return type.kind === "decimal" ? "rt.Decimal" : type.kind;
  if ("ref" in type) {
    const values = ordered(context, type.ref, type.arguments);
    return `${typeName(context, type.ref)}${values.length === 0 ? "" : `<${values.map((value) => typeText(context, value)).join(", ")}>`}`;
  }
  if ("parameter" in type) return pascal(type.parameter);
  if ("function" in type) {
    const takes = Object.entries(type.function.takes).map(([name, value]) => `${key(name)}: ${typeText(context, value)}`);
    return `(input: { ${takes.join("; ")} }) => ${typeText(context, type.function.gives)}`;
  }
  if ("list" in type) return listOf(typeText(context, type.list));
  if ("map" in type) return `Record<string, ${typeText(context, type.map)}>`;
  return "unknown";
};

const PRIMITIVE_SCHEMAS = { boolean: "rt.boolean()", decimal: "rt.decimal()", string: "rt.string()" };

const schemaText = (context: Context, type: TypeIr): string => {
  if ("kind" in type) return PRIMITIVE_SCHEMAS[type.kind];
  if ("ref" in type) {
    const values = ordered(context, type.ref, type.arguments);
    const text = `${schemaName(context, type.ref)}${values.length === 0 ? "" : `(${values.map((value) => schemaText(context, value)).join(", ")})`}`;
    return context.pending.has(type.ref) ? `v.lazy(() => ${text})` : text;
  }
  if ("parameter" in type) return camel(type.parameter);
  if ("function" in type) return "rt.fn()";
  if ("list" in type) return `rt.list(${schemaText(context, type.list)})`;
  if ("map" in type) return `rt.map(rt.string(), ${schemaText(context, type.map)})`;
  return "v.unknown()";
};

export const valueText = (value: ValueIr): string => {
  if ("decimal" in value) return `rt.Decimal.of(${quote(value.decimal)})`;
  if ("string" in value) return quote(value.string);
  if ("boolean" in value) return String(value.boolean);
  if ("list" in value) return `[${value.list.map(valueText).join(", ")}]`;
  const entries = Object.entries(value.map).map(([name, item]) => `${key(name)}: ${valueText(item)}`);
  return entries.length === 0 ? "{}" : `{ ${entries.join(", ")} }`;
};

const ruleCheck = (context: Context, use: RuleUseIr): string => {
  const rule = ruleOf(context, use.rule);
  const check = rule === undefined ? "undefined" : `${prefix(context, rule.check)}${camel(partName(rule.check).name)}`;
  const values = valueText({ map: use.arguments });
  return `rt.ruleCheck(${prefix(context, use.rule)}${camel(partName(use.rule).name)}Rule, ${check}, ${values})`;
};

const brand = (urn: string): string => `v.Brand<${quote(urn)}>`;

const shape = (context: Context, definition: DefinitionIr): { type: string; schema: string } => {
  if (definition.narrows !== undefined) return { type: typeText(context, definition.narrows), schema: schemaText(context, definition.narrows) };
  if (definition.properties !== undefined) {
    const properties = Object.entries(definition.properties);
    return {
      type: ["{", ...properties.map(([name, property]) => `  ${key(name)}${property.required ? "" : "?"}: ${typeText(context, property.type)};`), "}"].join("\n"),
      schema: `rt.object({ ${properties.map(([name, property]) => `${key(name)}: ${schemaText(context, property.type)}`).join(", ")} }, ${quote(context.model.contract.callers)})`,
    };
  }
  if (definition.items !== undefined) return { type: listOf(typeText(context, definition.items)), schema: `rt.list(${schemaText(context, definition.items)})` };
  if (definition.values !== undefined) {
    const keys = definition.keys ?? { kind: "string" };
    return { type: `Record<${typeText(context, keys)}, ${typeText(context, definition.values)}>`, schema: `rt.map(${schemaText(context, keys)}, ${schemaText(context, definition.values)})` };
  }
  if (definition.variants !== undefined) {
    const variants = Object.entries(definition.variants);
    const { tag } = definition;
    if (tag !== undefined) {
      return {
        type: `(${variants.map(([name, variant]) => `({ ${key(tag)}: ${quote(name)} } & ${typeText(context, variant.type)})`).join(" | ")})`,
        schema: `rt.unionByTag(${quote(tag)}, { ${variants.map(([name, variant]) => `${key(name)}: ${schemaText(context, variant.type)}`).join(", ")} })`,
      };
    }
    return {
      type: `(${variants.map(([, variant]) => typeText(context, variant.type)).join(" | ")})`,
      schema: `rt.unionByJsonType({ ${variants.map(([, variant]) => `${variant.json ?? "object"}: ${schemaText(context, variant.type)}`).join(", ")} })`,
    };
  }
  return { type: typeText(context, { kind: definition.kind as "decimal" }), schema: schemaText(context, { kind: definition.kind as "decimal" }) };
};

const emitDefinition = (context: Context, name: string, definition: DefinitionIr): string[] => {
  const parameters = Object.keys(definition.typeParameters);
  const { type, schema } = shape(context, definition);
  const checks = definition.rules.map((use) => ruleCheck(context, use));
  const Name = pascal(name);
  const generics = parameters.length === 0 ? "" : `<${parameters.map(pascal).join(", ")}>`;
  const result = `${Name}${generics}`;
  const body = `rt.define<${result}>(${[quote(definition.urn), schema, ...checks].join(", ")})`;
  const value =
    parameters.length === 0
      ? `export const ${Name}Schema: v.GenericSchema<unknown, ${Name}> = ${body};`
      : `export const ${camel(name)}Schema = ${generics}(${parameters.map((parameter) => `${camel(parameter)}: v.GenericSchema<unknown, ${pascal(parameter)}>`).join(", ")}): v.GenericSchema<unknown, ${result}> =>\n  ${body};`;
  return [...doc(definition), `export type ${result} = ${type} & ${brand(definition.urn)};`, "", ...doc(definition), value];
};

const references = (type: TypeIr | undefined): string[] => {
  if (type === undefined) return [];
  if ("ref" in type) return [type.ref, ...Object.values(type.arguments).flatMap(references)];
  if ("function" in type) return [...Object.values(type.function.takes).flatMap(references), ...references(type.function.gives)];
  if ("list" in type) return references(type.list);
  if ("map" in type) return references(type.map);
  return [];
};

const uses = (definition: DefinitionIr): string[] => [
  ...references(definition.narrows),
  ...Object.values(definition.properties ?? {}).flatMap((property) => references(property.type)),
  ...references(definition.items),
  ...references(definition.keys),
  ...references(definition.values),
  ...Object.values(definition.variants ?? {}).flatMap((variant) => references(variant.type)),
];

const inOrder = (model: DomainModel): [string, DefinitionIr][] => {
  const order: [string, DefinitionIr][] = [];
  const seen = new Set<string>();
  const visit = (name: string): void => {
    const definition = model.definitions[name];
    if (definition === undefined || seen.has(name)) return;
    seen.add(name);
    for (const urn of uses(definition)) {
      const part = partName(urn);
      if (part.contract === model.contract.urn) visit(part.name);
    }
    order.push([name, definition]);
  };
  for (const name of Object.keys(model.definitions)) visit(name);
  return order;
};

const message = (parts: RuleIr["failureMessage"]): string => `[${parts.map((part) => (typeof part === "string" ? quote(part) : `{ parameter: ${quote(part.parameter)} }`)).join(", ")}]`;

const emitRule = (name: string, rule: RuleIr): string[] => [
  ...doc(rule),
  `export const ${camel(name)}Rule: rt.Rule = {`,
  `  urn: ${quote(rule.urn)},`,
  `  severity: ${quote(rule.severity)},`,
  `  message: ${message(rule.failureMessage)},`,
  `  fix: ${message(rule.fix)},`,
  "};",
];

const aliasesOf = (model: DomainModel): Map<string, string> => {
  const contracts = Object.keys(model.uses);
  const domains = contracts.map((urn) => partName(urn).domain);
  return new Map(contracts.map((urn) => {
    const { namespace, domain } = partName(urn);
    return [urn, domains.filter((other) => other === domain).length > 1 ? camel(`${namespace}-${domain}`) : camel(domain)];
  }));
};

export const fileName = (model: DomainModel): string => `${model.contract.domain}.gen.ts`;

export const emitContract = (model: DomainModel, set: DomainModel[], options: EmitOptions = {}): string => {
  const byUrn = new Map(set.map((other) => [other.contract.urn, other]));
  const context: Context = { model, byUrn, aliases: aliasesOf(model), used: new Set(), pending: new Set() };
  const definitions = inOrder(model);
  for (const [, definition] of definitions) context.pending.add(definition.urn);
  const rules = Object.entries(model.rules).flatMap(([name, rule]) => ["", ...emitRule(name, rule)]);
  const parts = definitions.flatMap(([name, definition]) => {
    const text = emitDefinition(context, name, definition);
    context.pending.delete(definition.urn);
    return ["", ...text];
  });
  const path = options.path ?? ((other: DomainModel) => `./${fileName(other)}`);
  const imports = [...context.used]
    .map((urn) => [context.aliases.get(urn) ?? camel(partName(urn).domain), byUrn.get(urn)] as const)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([alias, other]) => `import * as ${alias} from ${quote(other === undefined ? "" : path(other))};`);
  return [`import * as v from "valibot";`, `import * as rt from ${quote(options.runtime ?? "./runtime.ts")};`, ...imports, ...rules, ...parts, ""].join("\n");
};
