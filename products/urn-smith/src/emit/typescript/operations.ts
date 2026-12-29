import { type OperationModel, type OutputModel, type TypeModel } from "../../model/model.ts";
import { refusingConditions, stateChangesOf, transitionsIn } from "../../model/state-changes.ts";
import { stateTags } from "./state-tags.ts";
import { type Context, doc, fieldsText, hasParsedForm, jsonText, parsedName, quote, ruleCheckText, schemaText, typeParameters, typeText, uncheckedText } from "./context.ts";
import { camel, escaped, functionName, outputNameFunction, partName, pascal, resultName } from "./names.ts";

const valued = (operation: OperationModel): OutputModel[] => operation.outputs.filter((output) => output.value !== undefined);

const resultType = (name: string, operation: OperationModel): string => {
  const parameters = Object.keys(operation.typeParameters);
  return `${resultName(name)}${parameters.length === 0 ? "" : `<${parameters.map(pascal).join(", ")}>`}`;
};

const outputType = (context: Context, name: string, operation: OperationModel): string => {
  const [only] = operation.outputs;
  if (operation.outputs.length === 1 && only !== undefined) return only.value === undefined ? "void" : typeText(context, only.value);
  return resultType(name, operation);
};

interface Edge {
  schema: string;
  cast: string;
  lines: string[];
}

const edgeOf = (context: Context, operation: OperationModel, type: TypeModel, name: string, text: string): Edge => {
  const schema = schemaText(context, type, (parameter) => jsonText(operation.typeParameters[parameter]));
  if ("kind" in type || ("ref" in type && Object.keys(type.arguments).length === 0)) return { schema, cast: "", lines: [] };
  return { schema: name, cast: ` as unknown as ${text}`, lines: [`const ${name} = ${schema};`, ""] };
};

const checkLines = (context: Context, operation: OperationModel): string[] =>
  operation.rules.length === 0 ? [] : [`  rt.checkOrFail(${["input", quote(operation.urn), ...operation.rules.map((use) => ruleCheckText(context, use, "input"))].join(", ")});`];

const literal = (value: string | string[] | { from: string[]; to: string[] }[]): string => {
  if (typeof value === "string") return quote(value);
  return `[${value.map((item) => (typeof item === "string" ? quote(item) : `{ from: ${literal(item.from)}, to: ${literal(item.to)} }`)).join(", ")}]`;
};

const stateText = (context: Context, name: string, operation: OperationModel, output: OutputModel, given: string): string =>
  stateChangesOf(context.byUrn, context.model, operation, output.value).reduce((value, { lifecycle, before }) => {
    const change = operation.outputs.length === 1 ? functionName(name) : `${functionName(name)}.${camel(output.name)}`;
    const rule = { operation: operation.urn, lifecycle: lifecycle.urn, property: lifecycle.stateProperty, change };
    const text = (fields: Record<string, Parameters<typeof literal>[0]>): string => `{ ${Object.entries(fields).map(([field, item]) => `${field}: ${literal(item)}`).join(", ")} }`;
    if (before.from === "nothing") return `rt.firstStateOrFail(${value}, ${text({ ...rule, initial: lifecycle.initial })})`;
    const transitions = transitionsIn(lifecycle, operation.urn);
    if (before.from === "among") return `rt.someStateOrFail(${value}, input, ${text({ ...rule, initial: lifecycle.initial, transitions })})`;
    const refuse = refusingConditions(context.byUrn, context.model, operation).map((condition) => functionName(partName(condition).name));
    const held = before.from === "input" ? "input" : `input[${quote(before.name)}]`;
    return `rt.nextStateOrFail(${value}, ${held}, ${text({ ...rule, refuse, transitions })})`;
  }, given);

const operationDoc = (context: Context, operation: OperationModel, indent = ""): string[] => doc(operation, indent, stateTags(context.byUrn, context.model, operation));

const PARSED_NOTE = " * The same operation for an input that is already parsed, which only the generated code calls";

export const emitOperation = (context: Context, name: string, operation: OperationModel): string[] => {
  const call = functionName(name);
  const declared = typeParameters(operation.typeParameters);
  const inputType = fieldsText(context, operation.input);
  const result = outputType(context, name, operation);
  const input = edgeOf(context, operation, operation.input, `${call}$input`, inputType);
  const parse = `rt.parseOrFail(${input.schema}, input, ${quote(operation.urn)})`;
  const parsed = `rt.frozen(${parse})${input.cast}`;
  const schemas = [...input.lines];
  const finished = (output: OutputModel, value: TypeModel, code: string): string => {
    const edge = edgeOf(context, operation, value, `${call}$output$${camel(output.name)}`, typeText(context, value));
    schemas.push(...edge.lines);
    const given = `rt.parseOrFail(${edge.schema}, ${code}, ${quote(operation.urn)})${edge.cast}`;
    const ruled = output.rules.length === 0 ? given : `rt.checkOrFail(${[given, quote(operation.urn), ...output.rules.map((use) => ruleCheckText(context, use, "output"))].join(", ")})`;
    return stateText(context, name, operation, output, ruled);
  };
  const lines: string[] = [];
  const results: string[] = [];
  const [first] = operation.outputs;
  if (operation.outputs.length === 1 && first !== undefined) {
    if (first.value !== undefined) lines.push(`  return ${finished(first, first.value, `implementation.${call}(input)`)};`);
  } else {
    const members = operation.outputs.map((output) => (output.value === undefined ? `{ output: ${quote(output.name)} }` : `{ output: ${quote(output.name)}; value: ${typeText(context, output.value)} }`));
    results.push(...doc(operation), `export type ${resultName(name)}${declared} = ${members.join(" | ")};`, "");
    for (const output of operation.outputs) {
      const value = output.value === undefined ? "" : `, value: ${finished(output, output.value, `implementation.${call}.${escaped(camel(output.name))}(input)`)}`;
      const answer = `return { output: ${quote(output.name)}${value} };`;
      lines.push(typeof output.when === "object" ? `  if (${parsedName(context, output.when.operation)}(input)) ${answer}` : `  ${answer}`);
    }
  }
  const checks = checkLines(context, operation);
  const body = [...checks, ...lines];
  const header = (suffix: string): string => `export function ${call}${suffix}${declared}(input: ${inputType}): ${result} {`;
  const about = operationDoc(context, operation);
  const functions = hasParsedForm(context, operation.urn)
    ? [...about, header(""), `  return ${call}$(${parsed});`, "}", "", "/**", PARSED_NOTE, " *", ` * @see ${operation.urn}`, " */", header("$"), ...body, "}"]
    : [...about, header(""), body.length === 0 ? `  ${parse};` : `  input = ${parsed};`, ...body, "}"];
  return [...results, ...schemas, ...functions, ...picker(context, name, operation, { parse, parsed, checks, inputType })];
};

const picker = (context: Context, name: string, operation: OperationModel, { parse, parsed, checks, inputType }: { parse: string; parsed: string; checks: string[]; inputType: string }): string[] => {
  if (operation.outputs.length < 2 && checks.length === 0) return [];
  const names = operation.outputs.map((output) => quote(output.name));
  const guarded = operation.outputs.some((output) => typeof output.when === "object");
  const header = `export function ${outputNameFunction(name)}${typeParameters(operation.typeParameters)}(input: ${inputType}): ${names.join(" | ")} {`;
  const lines = operation.outputs.map((output) => (typeof output.when === "object" ? `  if (${parsedName(context, output.when.operation)}(input)) return ${quote(output.name)};` : `  return ${quote(output.name)};`));
  const first = guarded || checks.length > 0 ? `  input = ${parsed};` : `  ${parse};`;
  return ["", "/**", ` * The name of the output of ${name} whose guard holds for the input`, " *", " * @intent Lets a tool find the output that an input reaches", ` * @see ${operation.urn}`, " */", header, first, ...checks, ...lines, "}"];
};

export const implementationMembers = (context: Context, operations: [string, OperationModel][]): string[] =>
  operations.flatMap(([name, operation]) => {
    const declared = typeParameters(operation.typeParameters);
    const input = fieldsText(context, operation.input);
    const outputs = valued(operation);
    const [only] = operation.outputs;
    if (operation.outputs.length === 1 && only?.value !== undefined) return [...operationDoc(context, operation, "  "), `  ${functionName(name)}${declared}(input: ${input}): ${uncheckedText(context, only.value)};`];
    if (outputs.length === 0) return [];
    return [
      ...operationDoc(context, operation, "  "),
      `  ${functionName(name)}: {`,
      ...outputs.map((output) => `    ${escaped(camel(output.name))}${declared}(input: ${input}): ${output.value === undefined ? "void" : uncheckedText(context, output.value)};`),
      "  };",
    ];
  });
