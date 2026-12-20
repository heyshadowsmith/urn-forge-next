import type { BodyModel, OperationModel, OutputModel, PropertyModel, TypeModel } from "../../model/model.ts";
import { type Context, definitionOf, doc, escaped, fieldsText, key, operationName, operationOf, quote, ruleCheckText, schemaText, typeParameters, typeText, valueText } from "./context.ts";
import { camel, pascal } from "./names.ts";

const CORE = "urn:urn-smith:core:operation:";

export const SPECIAL = new Set(["if", "make", "apply", "has", "variant"].map((name) => `${CORE}${name}`));

const LAZY: Record<string, string> = { [`${CORE}and`]: "&&", [`${CORE}or`]: "||" };

interface Bound {
  code: string;
  type: TypeModel;
}

interface Scope {
  context: Context;
  operation: string;
  names: Map<string, Bound>;
}

interface Compiled {
  code: string;
  type: TypeModel;
}

const TAKEN = new Set(["v", "rt", "implementation", "input"]);

const local = (scope: Scope, name: string): string => {
  const text = escaped(camel(name));
  return TAKEN.has(text) || [...scope.context.aliases.values()].includes(text) ? `${text}_` : text;
};

const bind = (scope: Scope, name: string, bound: Bound): Scope => ({ ...scope, names: new Map([...scope.names, [name, bound]]) });

const substitute = (type: TypeModel, values: Record<string, TypeModel>): TypeModel => {
  if ("parameter" in type) return values[type.parameter] ?? type;
  if ("ref" in type) return { ref: type.ref, arguments: Object.fromEntries(Object.entries(type.arguments).map(([name, value]) => [name, substitute(value, values)])) };
  if ("function" in type) {
    const takes = Object.fromEntries(Object.entries(type.function.takes).map(([name, value]) => [name, substitute(value, values)]));
    return { function: { takes, gives: substitute(type.function.gives, values) } };
  }
  return type;
};

const hasParameter = (type: TypeModel): boolean => JSON.stringify(type).includes('"parameter"');

interface Fields {
  properties?: Record<string, PropertyModel>;
  tag?: string;
  variants?: Record<string, string>;
}

const fieldsOf = (context: Context, type: TypeModel): Fields | undefined => {
  if (!("ref" in type)) return undefined;
  const definition = definitionOf(context, type.ref);
  if (definition === undefined) return undefined;
  if (definition.narrows !== undefined) return fieldsOf(context, substitute(definition.narrows, type.arguments));
  if (definition.properties !== undefined) {
    return { properties: Object.fromEntries(Object.entries(definition.properties).map(([name, property]) => [name, { ...property, type: substitute(property.type, type.arguments) }])) };
  }
  if (definition.variants !== undefined) {
    const variants = Object.fromEntries(Object.entries(definition.variants).map(([name, variant]) => [variant.json ?? name, name]));
    return definition.tag === undefined ? { variants } : { tag: definition.tag };
  }
  return undefined;
};

const access = (name: string): string => (/^[A-Za-z_$][\w$]*$/.test(name) ? `.${name}` : `[${quote(name)}]`);

const path = (scope: Scope, node: { path: string[]; type: TypeModel }): Compiled => {
  const [first = "", ...rest] = node.path;
  const base = scope.names.get(first) ?? { code: first, type: node.type };
  let type = base.type;
  for (const name of rest) {
    const property = fieldsOf(scope.context, type)?.properties?.[name];
    if (property?.required !== true) return { code: `(rt.read(${base.code}, ${`[${rest.map(quote).join(", ")}]`}) as ${typeText(scope.context, node.type)})`, type: node.type };
    type = property.type;
  }
  const code = `${base.code}${rest.map(access).join("")}`;
  const narrowed = "ref" in type && definitionOf(scope.context, type.ref)?.kind === "union" && !same(type, node.type);
  return narrowed ? { code: `(${code} as ${typeText(scope.context, node.type)})`, type: node.type } : { code, type };
};

const same = (left: TypeModel, right: TypeModel): boolean => JSON.stringify(left) === JSON.stringify(right);

const seam = (scope: Scope, compiled: Compiled, target: TypeModel | undefined): string => {
  if (target === undefined || !("ref" in target) || same(compiled.type, target)) return compiled.code;
  if (hasParameter(target)) return "ref" in compiled.type && compiled.type.ref === target.ref ? compiled.code : `(${compiled.code} as never)`;
  return `rt.parseOrFail(${schemaText(scope.context, target)}, ${compiled.code}, ${quote(scope.operation)})`;
};

const compile = (scope: Scope, node: BodyModel, target?: TypeModel): string => seam(scope, expression(scope, node, target), target);

interface Block {
  statements: string[];
  last: BodyModel;
  scope: Scope;
}

const block = (scope: Scope, node: BodyModel): Block => {
  const statements: string[] = [];
  let [current, inner] = [node, scope];
  while ("let" in current) {
    const name = local(inner, current.let);
    const value = expression(inner, current.value);
    statements.push(`const ${name} = ${value.code};`);
    inner = bind(inner, current.let, { code: name, type: value.type });
    current = current.in;
  }
  return { statements, last: current, scope: inner };
};

const object = (scope: Scope, given: Record<string, BodyModel>, properties: Record<string, PropertyModel> | undefined, extra: string[] = []): string => {
  const entries = Object.entries(given).map(([name, value]) => {
    const target = properties?.[name]?.type;
    const code = compile(scope, value, target);
    return code === name ? name : `${key(name)}: ${code}`;
  });
  entries.push(...extra);
  return entries.length === 0 ? "{}" : `{ ${entries.join(", ")} }`;
};

const checked = (scope: Scope, type: TypeModel, code: string): string => {
  if (!("ref" in type) || hasParameter(type)) return code;
  const rules = definitionOf(scope.context, type.ref)?.rules ?? [];
  return rules.some((use) => use.rule !== "urn:urn-smith:core:rule:required-properties") ? `rt.parseOrFail(${schemaText(scope.context, type)}, ${code}, ${quote(scope.operation)})` : code;
};

const isMap = (scope: Scope, type: TypeModel): boolean => "map" in type || ("ref" in type && definitionOf(scope.context, type.ref)?.kind === "map");

const mapsOf = (scope: Scope, root: BodyModel | undefined): string[] => {
  const properties = root === undefined ? {} : (fieldsOf(scope.context, expression(scope, root).type)?.properties ?? {});
  const names = Object.entries(properties).filter(([, property]) => isMap(scope, property.type)).map(([name]) => quote(name));
  const list: TypeModel = { ref: "urn:urn-smith:core:definition:list-of", arguments: { t: { kind: "string" } } };
  return names.length === 0 ? [] : [`maps: rt.parseOrFail(${schemaText(scope.context, list)}, [${names.join(", ")}], ${quote(scope.operation)})`];
};

const call = (scope: Scope, node: { call: string; with: Record<string, BodyModel>; typeArguments?: Record<string, TypeModel>; type: TypeModel }, target: TypeModel | undefined): Compiled => {
  const argument = (name: string): BodyModel | undefined => node.with[name];
  if (node.call === `${CORE}if`) {
    const [condition, then, otherwise] = ["condition", "then", "else"].map(argument);
    if (condition === undefined || then === undefined || otherwise === undefined) return { code: "undefined", type: node.type };
    return { code: `(${compile(scope, condition)} ? ${compile(scope, then, target)} : ${compile(scope, otherwise, target)})`, type: target ?? node.type };
  }
  const [left, right] = ["left", "right"].map(argument);
  const joiner = LAZY[node.call];
  if (joiner !== undefined && left !== undefined && right !== undefined) return { code: `(${compile(scope, left)} ${joiner} ${compile(scope, right)})`, type: node.type };
  const value = argument("value");
  if (node.call === `${CORE}has` && value !== undefined && "path" in value) {
    const [first = "", ...rest] = value.path;
    return { code: `rt.has(${scope.names.get(first)?.code ?? first}, ${`[${rest.map(quote).join(", ")}]`})`, type: node.type };
  }
  if (node.call === `${CORE}variant` && value !== undefined) {
    const union = expression(scope, value);
    const fields = fieldsOf(scope.context, union.type);
    const by = fields?.tag === undefined ? `{ ${Object.entries(fields?.variants ?? {}).map(([json, name]) => `${json}: ${quote(name)}`).join(", ")} }` : quote(fields.tag);
    return { code: `rt.variantOf(${union.code}, ${by})`, type: node.type };
  }
  const maps = node.call === `${CORE}descendants` && argument("maps") === undefined ? mapsOf(scope, argument("root")) : [];
  const operation = operationOf(scope.context, node.call);
  const input = operation?.input ?? { open: "any" as const };
  const output = operation?.outputs[0]?.value;
  const parameters = Object.keys(operation?.typeParameters ?? {});
  const inferred = parameters.map((parameter) => node.typeArguments?.[parameter]);
  const bare = (parameter: string): boolean => Object.values(fieldsOf(scope.context, input)?.properties ?? {}).some((property) => same(property.type, { parameter }));
  const text = (parameter: string, type: TypeModel): string => (bare(parameter) ? fieldsText : typeText)(scope.context, type);
  const explicit = inferred.length > 0 && inferred.every((type) => type !== undefined) ? `<${inferred.map((type, index) => text(parameters[index] ?? "", type ?? node.type)).join(", ")}>` : parameters.length > 0 && !hasParameter(input) ? `<${typeText(scope.context, node.type)}>` : "";
  const code = `${operationName(scope.context, node.call)}${explicit}(${checked(scope, input, object(scope, node.with, fieldsOf(scope.context, input)?.properties, maps))})`;
  return { code, type: output !== undefined && ("ref" in output || !hasParameter(output)) ? output : node.type };
};

const reads = (node: BodyModel, name: string): boolean => {
  if ("path" in node) return node.path[0] === name;
  if ("let" in node) return reads(node.value, name) || (node.let !== name && reads(node.in, name));
  if ("call" in node || "make" in node) return Object.values("call" in node ? node.with : node.properties).some((inner) => reads(inner, name));
  if ("apply" in node) return reads(node.apply, name) || Object.values(node.with).some((inner) => reads(inner, name));
  if ("each" in node) return !Object.values(node.each).includes(name) && reads(node.gives, name);
  return false;
};

const lambda = (scope: Scope, node: { each: Record<string, string>; gives: BodyModel; type: TypeModel }): Compiled => {
  const takes = "function" in node.type ? node.type.function.takes : {};
  let inner = scope;
  const names = Object.entries(node.each).flatMap(([take, name]) => {
    const code = local(inner, name);
    inner = bind(inner, name, { code, type: takes[take] ?? { open: "any" } });
    if (!reads(node.gives, name)) return [];
    return [code === take ? take : `${key(take)}: ${code}`];
  });
  const body = block(inner, node.gives);
  const last = compile(body.scope, body.last);
  const text = body.statements.length === 0 ? last : `{ ${[...body.statements, `return ${last};`].join(" ")} }`;
  return { code: `(${names.length === 0 ? "" : `{ ${names.join(", ")} }`}) => ${text}`, type: node.type };
};

const expression = (scope: Scope, node: BodyModel, target?: TypeModel): Compiled => {
  if ("path" in node) return path(scope, node);
  if ("literal" in node) return { code: valueText(node.literal), type: node.type };
  if ("value" in node && "definition" in node) {
    const code = hasParameter(node.definition) ? `(${valueText(node.value)} as unknown as ${typeText(scope.context, node.definition)})` : `rt.parseOrFail(${schemaText(scope.context, node.definition)}, ${valueText(node.value)}, ${quote(scope.operation)})`;
    return { code, type: node.definition };
  }
  if ("let" in node) {
    const body = block(scope, node);
    const last = expression(body.scope, body.last, target);
    return { code: `(() => { ${[...body.statements, `return ${last.code};`].join(" ")} })()`, type: last.type };
  }
  if ("call" in node) return call(scope, node, target);
  if ("make" in node) {
    const code = object(scope, node.properties, fieldsOf(scope.context, node.make)?.properties);
    return { code: `rt.parseOrFail(${schemaText(scope.context, node.make)}, ${code}, ${quote(scope.operation)})`, type: node.make };
  }
  if ("apply" in node) return { code: `${compile(scope, node.apply)}(${object(scope, node.with, undefined)})`, type: node.type };
  return lambda(scope, node);
};

const finished = (scope: Scope, output: OutputModel, code: string): string =>
  output.rules.length === 0 ? code : `rt.checkOrFail(${[code, quote(scope.operation), ...output.rules.map((use) => ruleCheckText(scope.context, use, "output"))].join(", ")})`;

const valued = (operation: OperationModel): OutputModel[] => operation.outputs.filter((output) => output.value !== undefined);

const resultName = (name: string, operation: OperationModel): string => {
  const parameters = Object.keys(operation.typeParameters);
  return `${pascal(name)}Result${parameters.length === 0 ? "" : `<${parameters.map(pascal).join(", ")}>`}`;
};

const outputType = (context: Context, name: string, operation: OperationModel): string => {
  const [only] = operation.outputs;
  if (operation.outputs.length === 1 && only !== undefined) return only.value === undefined ? "void" : typeText(context, only.value);
  return resultName(name, operation);
};

export const emitOperation = (context: Context, name: string, operation: OperationModel): string[] => {
  const scope: Scope = { context, operation: operation.urn, names: new Map([["input", { code: "input", type: operation.input }]]) };
  const declared = typeParameters(operation.typeParameters);
  const header = `export function ${escaped(camel(name))}${declared}(input: ${fieldsText(context, operation.input)}): ${outputType(context, name, operation)} {`;
  const checks = operation.rules.length === 0 ? [] : [`  rt.checkOrFail(${["input", quote(operation.urn), ...operation.rules.map((use) => ruleCheckText(context, use, "input"))].join(", ")});`];
  const lines: string[] = [];
  const results: string[] = [];
  const [first] = operation.outputs;
  if (operation.body !== "none" && first !== undefined) {
    const body = block(scope, operation.body);
    lines.push(...body.statements.map((statement) => `  ${statement}`), `  return ${finished(scope, first, compile(body.scope, body.last, first.value))};`);
  } else if (operation.outputs.length === 1 && first !== undefined) {
    if (first.value !== undefined) lines.push(`  return ${finished(scope, first, `implementation.${escaped(camel(name))}(input)`)};`);
  } else {
    const members = operation.outputs.map((output) => (output.value === undefined ? `{ output: ${quote(output.name)} }` : `{ output: ${quote(output.name)}; value: ${typeText(context, output.value)} }`));
    results.push(...doc(operation), `export type ${resultName(name, operation).replace(/<.*>$/, declared)} = ${members.join(" | ")};`, "");
    for (const output of operation.outputs) {
      const value = output.value === undefined ? "" : `, value: ${finished(scope, output, `implementation.${escaped(camel(name))}.${escaped(camel(output.name))}(input)`)}`;
      const result = `return { output: ${quote(output.name)}${value} };`;
      lines.push(typeof output.when === "object" ? `  if (${compile(scope, output.when)}) ${result}` : `  ${result}`);
    }
  }
  const used = checks.length > 0 || lines.length > 0 ? header : header.replace("(input: ", "(_input: ");
  return [...results, ...doc(operation), used, ...checks, ...lines, "}", ...picker(scope, name, operation, checks)];
};

const picker = (scope: Scope, name: string, operation: OperationModel, checks: string[]): string[] => {
  if (operation.outputs.length < 2 && checks.length === 0) return [];
  const names = operation.outputs.map((output) => quote(output.name));
  const guarded = operation.outputs.some((output) => typeof output.when === "object");
  const header = `export function ${escaped(`${camel(name)}OutputName`)}${typeParameters(operation.typeParameters)}(${guarded || checks.length > 0 ? "" : "_"}input: ${fieldsText(scope.context, operation.input)}): ${names.join(" | ")} {`;
  const lines = operation.outputs.map((output) => (typeof output.when === "object" ? `  if (${compile(scope, output.when)}) return ${quote(output.name)};` : `  return ${quote(output.name)};`));
  return ["", "/**", ` * The name of the output of ${name} whose guard holds for the input, found without the core`, " *", " * @intent Lets a tool find the output that an input reaches", ` * @see ${operation.urn}`, " */", header, ...checks, ...lines, "}"];
};

export const implementationMembers = (context: Context, operations: [string, OperationModel][]): string[] =>
  operations.flatMap(([name, operation]) => {
    const declared = typeParameters(operation.typeParameters);
    const input = fieldsText(context, operation.input);
    const outputs = valued(operation);
    const [only] = operation.outputs;
    if (operation.outputs.length === 1 && only?.value !== undefined) return [...doc(operation, "  "), `  ${escaped(camel(name))}${declared}(input: ${input}): ${typeText(context, only.value)};`];
    if (outputs.length === 0) return [];
    return [
      ...doc(operation, "  "),
      `  ${escaped(camel(name))}: {`,
      ...outputs.map((output) => `    ${escaped(camel(output.name))}${declared}(input: ${input}): ${output.value === undefined ? "void" : typeText(context, output.value)};`),
      "  };",
    ];
  });

export const implementationInterface = (domain: string): string => `${pascal(domain)}Implementation`;
