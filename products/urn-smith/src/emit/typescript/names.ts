const words = (name: string): string[] => name.split(/[^A-Za-z0-9]+/).filter((word) => word !== "");

export const pascal = (name: string): string =>
  words(name)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join("");

export const camel = (name: string): string => {
  const text = pascal(name);
  return `${text.charAt(0).toLowerCase()}${text.slice(1)}`;
};

export interface PartName {
  contract: string;
  namespace: string;
  domain: string;
  section: string;
  name: string;
}

export const partName = (urn: string): PartName => {
  const [, namespace = "", domain = "", section = "", name = ""] = urn.split(":");
  return { contract: `urn:${namespace}:${domain}`, namespace, domain, section, name };
};

const RESERVED = new Set(
  "await break case catch class const continue debugger default delete do else enum export extends false finally for function if implements import in instanceof interface let new null package private protected public return static super switch this throw true try typeof var void while with yield".split(" "),
);

const WORDS = new Set([...RESERVED, "arguments", "eval", "infer", "keyof", "readonly", "unique"]);

const USED = new Set(["core", "implementation", "input", "rt", "v"]);

export const takenName = (name: string): string | undefined => {
  const text = camel(name);
  if (text === "then") return "Must not give the generated name then, because JavaScript reads a file with a function of that name as a promise";
  if (WORDS.has(text)) return `Must not give the generated name ${text}, which is a word of JavaScript or TypeScript`;
  return USED.has(text) ? `Must not give the generated name ${text}, which generated files already use` : undefined;
};

export const escaped = (name: string): string => (RESERVED.has(name) ? `${name}_` : name);

export const fieldsName = (definition: string): string => `${pascal(definition)}Fields`;

export const uncheckedName = (definition: string): string => `Unchecked${pascal(definition)}`;

export const schemaName = (definition: string, generic: boolean): string => `${(generic ? camel : pascal)(definition)}Schema`;

export const ruleName = (rule: string): string => `${camel(rule)}Rule`;

export const functionName = (operation: string): string => camel(operation);

export const resultName = (operation: string): string => `${pascal(operation)}Result`;

export const outputNameFunction = (operation: string): string => `${camel(operation)}OutputName`;

export const implementationInterface = (domain: string): string => `${pascal(domain)}Implementation`;

export interface NamedParts {
  domain: string;
  definitions: { name: string; generic: boolean; object: boolean }[];
  rules: string[];
  operations: { name: string; outputs: number; valued: boolean; ruled: boolean }[];
}

export interface GeneratedName {
  text: string;
  space: "type" | "value";
  kind: "domain" | "definition" | "rule" | "operation";
  part: string;
  own?: true;
}

export const generatedNames = (parts: NamedParts): GeneratedName[] => {
  const written = parts.operations.some(({ valued }) => valued);
  return [
    ...(written ? [{ text: implementationInterface(parts.domain), space: "type", kind: "domain", part: parts.domain } as const] : []),
    ...parts.definitions.flatMap(({ name, generic, object }): GeneratedName[] => {
      const at = { kind: "definition", part: name } as const;
      return [
        { ...at, text: pascal(name), space: "type", own: true },
        { ...at, text: uncheckedName(name), space: "type" },
        ...(object ? [{ ...at, text: fieldsName(name), space: "type" } as const] : []),
        { ...at, text: schemaName(name, generic), space: "value" },
      ];
    }),
    ...parts.rules.map((name): GeneratedName => ({ text: ruleName(name), space: "value", kind: "rule", part: name })),
    ...parts.operations.flatMap(({ name, outputs, ruled }): GeneratedName[] => {
      const at = { kind: "operation", part: name } as const;
      return [
        { ...at, text: functionName(name), space: "value", own: true },
        ...(outputs > 1 ? [{ ...at, text: resultName(name), space: "type" } as const] : []),
        ...(outputs > 1 || ruled ? [{ ...at, text: outputNameFunction(name), space: "value" } as const] : []),
      ];
    }),
  ];
};
