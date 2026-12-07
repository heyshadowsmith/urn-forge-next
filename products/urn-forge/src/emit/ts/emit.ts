import type { CapabilityDomainModel, Element, Field, Meta } from "../../ir/model.ts";
import { compileRules } from "./rules.ts";

export const pascal = (name: string): string =>
  name
    .split(/[^A-Za-z0-9]+/)
    .filter((word) => word !== "")
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join("");

const quote = (value: string): string => JSON.stringify(value);

const line = (text: string): string => text.replace(/\s+/g, " ").replaceAll("*/", "*\\/").trim();

export const doc = (meta: Meta, ref?: string): string[] => [
  "/**",
  ` * ${line(meta.summary)}`,
  " *",
  ` * @domainIntent ${line(meta.domainIntent)}`,
  ...meta.agentDirectives.map((directive) => ` * @agentDirective ${line(directive)}`),
  ...meta.examples.map((example) => ` * @example ${line(example)}`),
  ...(ref === undefined ? [] : [` * @see ${ref}`]),
  " */",
];

const FORMATS: Record<string, string> = { uuid: "v.uuid", email: "v.email", "date-time": "v.isoTimestamp", uri: "v.url" };

const integer = (value: number | bigint): string => `${BigInt(value).toString()}n`;

interface Parts {
  base: string;
  actions: string[];
}

const parts = (element: Element, name: string, message: string): Parts => {
  const bounds = (format: (value: number | bigint) => string): string[] => [
    ...(element.minimum === undefined ? [] : [`v.minValue(${format(element.minimum)}, ${message})`]),
    ...(element.maximum === undefined ? [] : [`v.maxValue(${format(element.maximum)}, ${message})`]),
  ];
  switch (element.type) {
    case "string": {
      const values = (element.enum ?? []).map((value) => quote(String(value)));
      return {
        base: values.length > 0 ? `v.picklist([${values.join(", ")}], ${message})` : `v.string(${message})`,
        actions: [
          ...(element.format === undefined ? [] : [`${FORMATS[element.format] ?? "v.string"}(${message})`]),
          ...(element.pattern === undefined ? [] : [`v.regex(new RegExp(${quote(element.pattern)}, "u"), ${message})`]),
        ],
      };
    }
    case "integer": {
      const values = (element.enum ?? []).map((value) => integer(BigInt(value)));
      return {
        base: `v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], ${message})`,
        actions: [...bounds(integer), ...(values.length > 0 ? [`v.check((value) => [${values.join(", ")}].includes(value), ${message})`] : [])],
      };
    }
    case "number":
      return { base: `v.union([v.number(), v.pipe(v.bigint(), v.transform((value: bigint) => Number(value)))], ${message})`, actions: bounds((value) => String(Number(value))) };
    case "boolean":
      return { base: `v.boolean(${message})`, actions: [] };
    case "array":
      return { base: `v.array(${element.items === undefined ? "v.unknown()" : schema(element.items, `${name}Item`, message)}, ${message})`, actions: [] };
    case "object":
      return { base: object(element.properties ?? [], name, message), actions: [] };
  }
};

const object = (fields: Field[], name: string, message: string): string =>
  `v.object({ ${fields.map((field) => `${quote(field.name)}: v.optional(${name}${pascal(field.name)}Schema)`).join(", ")} }, ${message})`;

const schema = (element: Element, name: string, message: string): string => {
  const { base, actions } = parts(element, name, message);
  return actions.length === 0 ? base : `v.pipe(${base}, ${actions.join(", ")})`;
};

const declarations = (field: Field, prefix: string): string[] => {
  const name = `${prefix}${pascal(field.name)}`;
  const message = quote(`${field.urn}: ${line(field.meta.summary)}`);
  const below = (element: Element, at: string): string[] => [...(element.properties ?? []).flatMap((inner) => declarations(inner, at)), ...(element.items === undefined ? [] : below(element.items, `${at}Item`))];
  const { base, actions } = parts(field, name, message);
  return [
    ...below(field, name),
    "",
    ...doc(field.meta, field.ref),
    `export const ${name}Schema = v.pipe(${[base, ...actions, `v.brand(${quote(field.urn)})`].join(", ")});`,
    `export type ${name} = v.InferOutput<typeof ${name}Schema>;`,
  ];
};

export const emitTypeScript = (model: CapabilityDomainModel): string => {
  const name = pascal(model.header.root);
  const fields = model.shape;
  const { rules, helpers } = compileRules(fields, model.invariants.map((invariant) => invariant.expression.tree));
  const ruleName = (id: string): string => `${name.charAt(0).toLowerCase()}${name.slice(1)}${pascal(id)}`;
  const record = object(fields, name, quote(`${model.header.urn}: ${line(model.header.meta.summary)}`));
  const checks = model.invariants.map((invariant) => `v.rawCheck(({ dataset, addIssue }) => {\n  if (!${ruleName(invariant.id)}(dataset.value)) addIssue({ message: ${quote(`${invariant.urn}: ${line(invariant.meta.summary)}`)} });\n})`);
  return [
    'import * as v from "valibot";',
    ...helpers,
    ...model.invariants.flatMap((invariant, index) => ["", ...doc(invariant.meta), `const ${ruleName(invariant.id)} = (record: unknown): boolean => ${rules[index] ?? "true"};`]),
    ...fields.flatMap((field) => declarations(field, name)),
    "",
    ...doc(model.header.meta),
    `export const ${name}Schema = ${checks.length === 0 ? record : `v.pipe(${[record, ...checks].join(", ")})`};`,
    `export type ${name} = v.InferOutput<typeof ${name}Schema>;`,
    "",
    `export const parse${name} = (input: unknown): ${name} => v.parse(${name}Schema, input);`,
    "",
  ].join("\n");
};
