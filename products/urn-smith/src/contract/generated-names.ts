import { valueOf } from "../contracts/runtime.ts";
import { type GeneratedName, generatedNames, type NamedParts } from "../emit/typescript/names.ts";
import { CONTRACT_CHECKING_URN, isRecord, NONE, type ProblemWithoutSeverity } from "./problem.ts";

const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);

const outputsOf = (operation: unknown): unknown[] => {
  const outputs = valueOf(operation, "outputs");
  return (Array.isArray(outputs) ? outputs : []).flatMap((output) => entries(output).map(([, given]) => given));
};

export const namedParts = (contract: Record<string, unknown>): NamedParts => ({
  domain: String(valueOf(valueOf(contract, "contract"), "domain")),
  definitions: entries(valueOf(contract, "definitions")).map(([name, definition]) => ({
    name,
    generic: entries(valueOf(definition, "type-parameters")).length > 0,
    object: valueOf(definition, "properties") !== undefined,
  })),
  rules: entries(valueOf(contract, "rules")).map(([name]) => name),
  operations: entries(valueOf(contract, "operations")).map(([name, operation]) => {
    const outputs = outputsOf(operation);
    return { name, outputs: outputs.length, valued: outputs.some((output) => valueOf(output, "value") !== NONE), ruled: Array.isArray(valueOf(operation, "rules")), compiled: valueOf(operation, "body") !== NONE };
  }),
});

const problem = ({ kind, part }: GeneratedName, message: string): ProblemWithoutSeverity => ({ path: `/${kind}s/${part}`, rule: `${CONTRACT_CHECKING_URN}:rule:free-generated-name`, message });

export const checkGeneratedNames = (contract: Record<string, unknown>): ProblemWithoutSeverity[] => {
  const names = generatedNames(namedParts(contract));
  return names
    .filter((name) => name.own)
    .flatMap((name) => {
      if (name.space === "value" && name.text === "then") return [problem(name, "Must not give the generated function then, because JavaScript reads a file with that function as a promise")];
      const other = names.find((each) => each !== name && each.space === name.space && each.text === name.text);
      return other === undefined ? [] : [problem(name, `Must not give the generated name ${name.text}, which the ${other.kind} ${other.part} also gives`)];
    });
};
