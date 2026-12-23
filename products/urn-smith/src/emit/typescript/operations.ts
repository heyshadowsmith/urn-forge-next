import type { OperationModel, OutputModel } from "../../model/model.ts";
import { type Context, doc, fieldsText, operationName, quote, ruleCheckText, typeParameters, typeText } from "./context.ts";
import { camel, escaped, functionName, outputNameFunction, pascal, resultName } from "./names.ts";

const finished = (context: Context, operation: string, output: OutputModel, code: string): string =>
  output.rules.length === 0 ? code : `rt.checkOrFail(${[code, quote(operation), ...output.rules.map((use) => ruleCheckText(context, use, "output"))].join(", ")})`;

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

export const emitOperation = (context: Context, name: string, operation: OperationModel): string[] => {
  const declared = typeParameters(operation.typeParameters);
  const header = `export function ${functionName(name)}${declared}(input: ${fieldsText(context, operation.input)}): ${outputType(context, name, operation)} {`;
  const checks = operation.rules.length === 0 ? [] : [`  rt.checkOrFail(${["input", quote(operation.urn), ...operation.rules.map((use) => ruleCheckText(context, use, "input"))].join(", ")});`];
  const lines: string[] = [];
  const results: string[] = [];
  const [first] = operation.outputs;
  if (operation.outputs.length === 1 && first !== undefined) {
    if (first.value !== undefined) lines.push(`  return ${finished(context, operation.urn, first, `implementation.${functionName(name)}(input)`)};`);
  } else {
    const members = operation.outputs.map((output) => (output.value === undefined ? `{ output: ${quote(output.name)} }` : `{ output: ${quote(output.name)}; value: ${typeText(context, output.value)} }`));
    results.push(...doc(operation), `export type ${resultName(name)}${declared} = ${members.join(" | ")};`, "");
    for (const output of operation.outputs) {
      const value = output.value === undefined ? "" : `, value: ${finished(context, operation.urn, output, `implementation.${functionName(name)}.${escaped(camel(output.name))}(input)`)}`;
      const result = `return { output: ${quote(output.name)}${value} };`;
      lines.push(typeof output.when === "object" ? `  if (${operationName(context, output.when.operation)}(input)) ${result}` : `  ${result}`);
    }
  }
  const used = checks.length > 0 || lines.length > 0 ? header : header.replace("(input: ", "(_input: ");
  return [...results, ...doc(operation), used, ...checks, ...lines, "}", ...picker(context, name, operation, checks)];
};

const picker = (context: Context, name: string, operation: OperationModel, checks: string[]): string[] => {
  if (operation.outputs.length < 2 && checks.length === 0) return [];
  const names = operation.outputs.map((output) => quote(output.name));
  const guarded = operation.outputs.some((output) => typeof output.when === "object");
  const header = `export function ${outputNameFunction(name)}${typeParameters(operation.typeParameters)}(${guarded || checks.length > 0 ? "" : "_"}input: ${fieldsText(context, operation.input)}): ${names.join(" | ")} {`;
  const lines = operation.outputs.map((output) => (typeof output.when === "object" ? `  if (${operationName(context, output.when.operation)}(input)) return ${quote(output.name)};` : `  return ${quote(output.name)};`));
  return ["", "/**", ` * The name of the output of ${name} whose guard holds for the input`, " *", " * @intent Lets a tool find the output that an input reaches", ` * @see ${operation.urn}`, " */", header, ...checks, ...lines, "}"];
};

export const implementationMembers = (context: Context, operations: [string, OperationModel][]): string[] =>
  operations.flatMap(([name, operation]) => {
    const declared = typeParameters(operation.typeParameters);
    const input = fieldsText(context, operation.input);
    const outputs = valued(operation);
    const [only] = operation.outputs;
    if (operation.outputs.length === 1 && only?.value !== undefined) return [...doc(operation, "  "), `  ${functionName(name)}${declared}(input: ${input}): ${typeText(context, only.value)};`];
    if (outputs.length === 0) return [];
    return [
      ...doc(operation, "  "),
      `  ${functionName(name)}: {`,
      ...outputs.map((output) => `    ${escaped(camel(output.name))}${declared}(input: ${input}): ${output.value === undefined ? "void" : typeText(context, output.value)};`),
      "  };",
    ];
  });
