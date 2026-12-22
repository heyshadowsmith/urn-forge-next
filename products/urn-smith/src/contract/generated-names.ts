import { valueOf } from "../contracts/runtime.ts";
import { camel, type GeneratedName, generatedNames, type NamedParts, partName, pascal, takenName } from "../emit/typescript/names.ts";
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

const RULE = `${CONTRACT_CHECKING_URN}:rule:free-generated-name`;

export const takenNameProblems = (path: string, name: string): ProblemWithoutSeverity[] => {
  const message = takenName(name);
  return message === undefined ? [] : [{ path, rule: RULE, message }];
};

const alsoGiven = (text: string, source: string): string => `Must not give the generated name ${text}, which the ${source} also gives`;

export const checkGeneratedNames = (contract: Record<string, unknown>): ProblemWithoutSeverity[] => {
  const parts = namedParts(contract);
  const names = generatedNames(parts);
  const problem = ({ kind, part, text }: GeneratedName, source: string): ProblemWithoutSeverity => ({ path: `/${kind}s/${part}`, rule: RULE, message: alsoGiven(text, source) });
  const parameters = ["definitions", "operations"].flatMap((section) =>
    entries(valueOf(contract, section)).flatMap(([part, given]) => entries(valueOf(given, "type-parameters")).map(([name]) => [`/${section}/${part}/type-parameters/${name}`, name] as const)),
  );
  const domains = new Map(entries(valueOf(contract, "uses")).map(([urn]) => [camel(partName(urn).domain), urn]));
  return [
    ...(parts.domain === "core" ? [] : takenNameProblems("/contract/domain", parts.domain)),
    ...parts.operations.flatMap(({ name }) => takenNameProblems(`/operations/${name}`, name)),
    ...parameters.flatMap(([path, name]) => {
      const other = names.find(({ space, text }) => space === "type" && text === pascal(name));
      return other === undefined ? takenNameProblems(path, name) : [{ path, rule: RULE, message: alsoGiven(other.text, `${other.kind} ${other.part}`) }];
    }),
    ...names.flatMap((name) => {
      if (name.space === "value" && takenName(name.part) === undefined && domains.has(name.text)) return [problem(name, `domain of ${String(domains.get(name.text))}`)];
      const other = name.own ? names.find((each) => each !== name && each.space === name.space && each.text === name.text) : undefined;
      return other === undefined ? [] : [problem(name, `${other.kind} ${other.part}`)];
    }),
  ];
};
