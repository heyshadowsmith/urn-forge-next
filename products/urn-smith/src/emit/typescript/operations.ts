import type { OperationModel, OutputModel, RuleUseModel, TypeModel } from "../../model/model.ts";
import { stateChangesOf, transitionsIn } from "../../model/state-changes.ts";
import { stateTags } from "./state-tags.ts";
import { angled, type Context, doc, fieldsText, hasParsedForm, jsonText, pairs, parsedName, quote, ruleCheckText, schemaText, typeParameters, typeText, uncheckedText } from "./context.ts";
import { camel, escaped, functionName, outputNameFunction, pascal, resultName } from "./names.ts";

export const valuedOutputs = ({ outputs }: OperationModel): { name: string; value: TypeModel }[] => outputs.flatMap(({ name, value }) => (value === undefined ? [] : [{ name, value }]));

const onlyOutput = ({ outputs }: OperationModel): OutputModel | undefined => (outputs.length === 1 ? outputs[0] : undefined);

const outputType = (context: Context, name: string, operation: OperationModel): string => {
  const only = onlyOutput(operation);
  if (only === undefined) return `${resultName(name)}${angled(Object.keys(operation.typeParameters).map(pascal))}`;
  return only.value === undefined ? "void" : typeText(context, only.value);
};

const guardOf = (context: Context, { when }: OutputModel): string => (typeof when === "object" ? `if (${parsedName(context, when.operation)}(input)) ` : "");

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

const checksText = (context: Context, rules: RuleUseModel[], place: "input" | "output"): string => `[${rules.map((use) => ruleCheckText(context, use, place)).join(", ")}]`;

const literal = (value: string | string[] | { from: string[]; to: string[] }[]): string => {
  if (typeof value === "string") return quote(value);
  return `[${value.map((item) => (typeof item === "string" ? quote(item) : `{ from: ${literal(item.from)}, to: ${literal(item.to)} }`)).join(", ")}]`;
};

const stateText = (context: Context, operation: OperationModel, output: OutputModel, given: string): string =>
  stateChangesOf(context.byUrn, context.model, operation, output.value).reduce((value, { lifecycle, before }) => {
    const rule = { operation: operation.urn, lifecycle: lifecycle.urn, property: lifecycle.stateProperty };
    const text = (fields: Record<string, Parameters<typeof literal>[0]>): string => `{ ${pairs(fields, literal)} }`;
    if (before.from === "nothing") return `rt.firstStateOrFail(${value}, ${text({ ...rule, initial: lifecycle.initial })})`;
    const transitions = transitionsIn(lifecycle, operation.urn);
    if (before.from === "among") return `rt.someStateOrFail(${value}, input, ${text({ ...rule, initial: lifecycle.initial, transitions })})`;
    const held = before.from === "input" ? "input" : `input[${quote(before.name)}]`;
    return `rt.nextStateOrFail(${value}, ${held}, ${text({ ...rule, transitions })})`;
  }, given);

const operationDoc = (context: Context, operation: OperationModel, indent = ""): string[] => doc(operation, indent, stateTags(context.byUrn, context.model, operation));

const PARSED_NOTE = " * The same operation for an input that is already parsed, which only the generated code calls";

export const emitOperation = (context: Context, name: string, operation: OperationModel): string[] => {
  const call = functionName(name);
  const declared = typeParameters(operation.typeParameters);
  const inputType = fieldsText(context, operation.input);
  const result = outputType(context, name, operation);
  const input = edgeOf(context, operation, operation.input, `${call}$input`, inputType);
  const parsed = `rt.received(${input.schema}, input, ${quote(operation.urn)})${input.cast}`;
  const checksName = `${call}$checks`;
  const schemas = [...input.lines, ...(operation.rules.length === 0 ? [] : [`const ${checksName} = ${checksText(context, operation.rules, "input")};`, ""])];
  const finished = (output: OutputModel, value: TypeModel, code: string): string => {
    const edge = edgeOf(context, operation, value, `${call}$output$${camel(output.name)}`, typeText(context, value));
    schemas.push(...edge.lines);
    const given = `rt.returned(${[edge.schema, code, quote(operation.urn), ...(output.rules.length === 0 ? [] : [`() => ${checksText(context, output.rules, "output")}`])].join(", ")})${edge.cast}`;
    return stateText(context, operation, output, given);
  };
  const lines: string[] = [];
  const results: string[] = [];
  const only = onlyOutput(operation);
  if (only !== undefined) {
    if (only.value !== undefined) lines.push(`  return ${finished(only, only.value, `implementation.${call}(input)`)};`);
  } else {
    const members = operation.outputs.map((output) => (output.value === undefined ? `{ output: ${quote(output.name)} }` : `{ output: ${quote(output.name)}; value: ${typeText(context, output.value)} }`));
    results.push(...doc(operation), `export type ${resultName(name)}${declared} = ${members.join(" | ")};`, "");
    for (const output of operation.outputs) {
      const value = output.value === undefined ? "" : `, value: ${finished(output, output.value, `implementation.${call}.${escaped(camel(output.name))}(input)`)}`;
      lines.push(`  ${guardOf(context, output)}return { output: ${quote(output.name)}${value} };`);
    }
  }
  const checks = operation.rules.length === 0 ? [] : [`  rt.checkOrFail(input, ${quote(operation.urn)}, ...${checksName});`];
  const body = [...checks, ...lines];
  const header = (suffix: string): string => `export function ${call}${suffix}${declared}(input: ${inputType}): ${result} {`;
  const about = operationDoc(context, operation);
  const functions = hasParsedForm(context, operation.urn)
    ? [...about, header(""), `  return ${call}$(${parsed});`, "}", "", "/**", PARSED_NOTE, " *", ` * @see ${operation.urn}`, " */", header("$"), ...body, "}"]
    : [...about, header(""), body.length === 0 ? `  ${parsed};` : `  input = ${parsed};`, ...body, "}"];
  return [...results, ...schemas, ...functions, ...picker(context, name, operation, { parsed, checks, inputType })];
};

const picker = (context: Context, name: string, operation: OperationModel, { parsed, checks, inputType }: { parsed: string; checks: string[]; inputType: string }): string[] => {
  if (operation.outputs.length < 2 && checks.length === 0) return [];
  const names = operation.outputs.map((output) => quote(output.name));
  const header = `export function ${outputNameFunction(name)}${typeParameters(operation.typeParameters)}(input: ${inputType}): ${names.join(" | ")} {`;
  const lines = operation.outputs.map((output) => `  ${guardOf(context, output)}return ${quote(output.name)};`);
  const first = operation.outputs.some(({ when }) => typeof when === "object") || checks.length > 0 ? `  input = ${parsed};` : `  ${parsed};`;
  return ["", "/**", ` * The name of the output of ${name} whose guard holds for the input`, " *", " * @intent Lets a tool find the output that an input reaches", ` * @see ${operation.urn}`, " */", header, first, ...checks, ...lines, "}"];
};

export const implementationMembers = (context: Context, operations: [string, OperationModel][]): string[] =>
  operations.flatMap(([name, operation]) => {
    const outputs = valuedOutputs(operation);
    if (outputs.length === 0) return [];
    const signature = (value: TypeModel): string => `${typeParameters(operation.typeParameters)}(input: ${fieldsText(context, operation.input)}): ${uncheckedText(context, value)};`;
    const members = operation.outputs.length === 1 ? outputs.map(({ value }) => `  ${functionName(name)}${signature(value)}`) : [`  ${functionName(name)}: {`, ...outputs.map((output) => `    ${escaped(camel(output.name))}${signature(output.value)}`), "  };"];
    return [...operationDoc(context, operation, "  "), ...members];
  });
