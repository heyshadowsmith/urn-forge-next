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

export const escaped = (name: string): string => (RESERVED.has(name) ? `${name}_` : name);

export const fieldsName = (definition: string): string => `${pascal(definition)}Fields`;

export const schemaName = (definition: string, generic: boolean): string => `${(generic ? camel : pascal)(definition)}Schema`;

export const ruleName = (rule: string): string => `${camel(rule)}Rule`;

export const functionName = (operation: string): string => escaped(camel(operation));

export const resultName = (operation: string): string => `${pascal(operation)}Result`;

export const outputNameFunction = (operation: string): string => `${camel(operation)}OutputName`;

export const implementationInterface = (domain: string): string => `${pascal(domain)}Implementation`;
