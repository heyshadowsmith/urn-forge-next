import { EMPTY, isRecord, LANGUAGE, type Problem } from "./check.ts";

const KINDS = ["boolean", "decimal", "string", "object", "array", "map", "union"];
const TYPE_FIELDS = ["type", "items", "keys", "values"];
const TYPE_MAPS = ["properties", "variants"];

const problem = (path: string, rule: string, message: string): Problem => ({ path, rule: `${LANGUAGE}:rule:${rule}`, message });
const knownType = (path: string): Problem => problem(path, "known-type", "Must name a kind, a type parameter of this part, a definition of this contract or a used definition");
const argumentsMatch = (path: string): Problem => problem(path, "type-arguments-match", "Must give each type parameter of the definition once, and no other");

const entries = (value: unknown): [string, unknown][] => (isRecord(value) ? Object.entries(value) : []);
const keys = (value: unknown): string[] => (value === EMPTY ? [] : Object.keys(isRecord(value) ? value : {}));

interface Names {
  definitions: Record<string, unknown>;
  used: Map<string, string>;
  parameters: string[];
}

const sameKeys = (given: string[], wanted: string[]): boolean => given.length === wanted.length && wanted.every((key) => given.includes(key));

const resolveName = (names: Names, name: string, given: unknown, path: string): Problem[] => {
  const argumentNames = given === undefined ? [] : keys(given);
  if (name === "function") {
    if (!isRecord(given) || !sameKeys(argumentNames, ["takes", "gives"]) || !(isRecord(given["takes"]) || given["takes"] === EMPTY)) return [argumentsMatch(path)];
    const takes = entries(given["takes"]);
    return [...takes.flatMap(([key, argument]) => resolveArgument(names, argument, `${path}/takes/${key}`)), ...resolveArgument(names, given["gives"], `${path}/gives`)];
  }
  const applied = given === undefined ? [] : entries(given).flatMap(([key, argument]) => resolveArgument(names, argument, `${path}/${key}`));
  const local = names.definitions[name];
  const wanted = names.parameters.includes(name) || KINDS.includes(name) ? [] : isRecord(local) ? keys(local["type-parameters"]) : undefined;
  if (wanted !== undefined) return [...(sameKeys(argumentNames, wanted) ? [] : [argumentsMatch(path)]), ...applied];
  const sort = names.used.get(name);
  if (sort === "definition") return applied;
  if (sort !== undefined) return [problem(path, "type-is-a-definition", "Must name a definition, not a rule or an operation"), ...applied];
  return [knownType(path), ...applied];
};

const resolveArgument = (names: Names, argument: unknown, path: string): Problem[] => {
  if (typeof argument === "string") return resolveName(names, argument, undefined, path);
  return entries(argument).flatMap(([name, given]) => resolveName(names, name, given, `${path}/${name}`));
};

const hiding = (names: Names, taken: string[], path: string): Problem[] =>
  names.parameters.filter((name) => taken.includes(name)).map((name) => problem(`${path}/type-parameters/${name}`, "one-meaning-per-name", "Must not take the name of another part of the contract"));

export const checkTypeNames = (contract: Record<string, unknown>): Problem[] => {
  const definitions = contract["definitions"] === EMPTY ? {} : (contract["definitions"] as Record<string, unknown>);
  const operations = contract["operations"] === EMPTY ? {} : (contract["operations"] as Record<string, unknown>);
  const uses = contract["uses"] === EMPTY ? [] : (contract["uses"] as string[]);
  const used = new Map(uses.map((urn) => [urn.split(":")[4] ?? "", urn.split(":")[3] ?? ""]));
  const taken = [...Object.keys(definitions), ...keys(contract["rules"]), ...Object.keys(operations), ...used.keys()];
  const scope = (part: unknown): Names => ({ definitions, used, parameters: isRecord(part) ? keys(part["type-parameters"]) : [] });
  return [
    ...entries(definitions).flatMap(([name, definition]) => {
      const path = `/definitions/${name}`;
      const names = scope(definition);
      const fields = isRecord(definition) ? definition : {};
      return [
        ...hiding(names, taken, path),
        ...TYPE_FIELDS.filter((field) => field in fields).flatMap((field) => resolveArgument(names, fields[field], `${path}/${field}`)),
        ...TYPE_MAPS.flatMap((field) => entries(fields[field]).flatMap(([key, type]) => resolveArgument(names, type, `${path}/${field}/${key}`))),
      ];
    }),
    ...entries(operations).flatMap(([name, operation]) => {
      const path = `/operations/${name}`;
      const names = scope(operation);
      const fields = isRecord(operation) ? operation : {};
      const outputs = Array.isArray(fields["outputs"]) ? fields["outputs"] : [];
      return [
        ...hiding(names, taken, path),
        ...resolveArgument(names, fields["input"], `${path}/input`),
        ...outputs.flatMap((output, index) =>
          entries(output).flatMap(([outputName, fields]) => {
            const value = isRecord(fields) ? fields["value"] : undefined;
            return value === "none" ? [] : resolveArgument(names, value, `${path}/outputs/${index}/${outputName}/value`);
          }),
        ),
      ];
    }),
  ];
};
