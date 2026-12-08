import { Decimal } from "./decimal.ts";
import { type Definition, isRecord, LANGUAGE, type Problem, type Rule, STANDARD } from "./check.ts";

const WORDS = "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*";
const RESERVED = ["boolean", "decimal", "string", "object", "array", "map", "union", "none", "always", "otherwise", "function", "any"];
const KINDS = RESERVED.slice(0, 7);
const PART_URN = `urn:${WORDS}:${WORDS}:(definition|rule|operation):${WORDS}`;
const VERSION = "(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)";
const STANDARD_RULE = "urn:urn-forge:standard:rule:";

const broken = (holds: boolean, path: string, rule: string, message: string): Problem[] => (holds ? [] : [{ path, rule, message }]);

const minLength = (count: number): Rule<string> => (value, path) => broken([...value].length >= count, path, `${STANDARD}:min-length`, `Must have at least ${count} characters`);
const maxLength = (count: number): Rule<string> => (value, path) => broken([...value].length <= count, path, `${STANDARD}:max-length`, `Must have at most ${count} characters`);
const pattern = (regex: string): Rule<string> => (value, path) => broken(new RegExp(`^(?:${regex})$`, "u").test(value), path, `${STANDARD}:pattern`, `Must match ${regex}`);
const oneOf = (choices: string[]): Rule<string> => (value, path) => broken(choices.includes(value), path, `${STANDARD}:enum`, `Must be one of ${choices.join(", ")}`);
const notReserved: Rule<string> = (value, path) => broken(!RESERVED.includes(value), path, `${LANGUAGE}:rule:not-reserved`, "Must not be a kind or one of none, always, otherwise, function and any");
const minEntries = (count: number): Rule<Record<string, unknown>> => (value, path) => broken(Object.keys(value).length >= count, path, `${STANDARD}:min-entries`, `Must have at least ${count} entries`);
const oneEntry: Rule<Record<string, unknown>> = (value, path) => broken(Object.keys(value).length === 1, path, `${LANGUAGE}:rule:one-entry`, "Must be one name with its value");
const minItems = (count: number): Rule<unknown[]> => (value, path) => broken(value.length >= count, path, `${STANDARD}:min-items`, `Must have at least ${count} items`);
const uniqueItems: Rule<unknown[]> = (value, path) => broken(new Set(value.map((item) => JSON.stringify(item))).size === value.length, path, `${STANDARD}:unique-items`, "Must not have an item two times");

const SIDES = [["minimum", "exclusive-minimum"], ["maximum", "exclusive-maximum"], ["min-length"], ["max-length"], ["min-items"], ["max-items"], ["min-entries"], ["max-entries"]];
const MEASURES = [
  { lower: ["minimum", "exclusive-minimum"], upper: ["maximum", "exclusive-maximum"], parameter: "bound" },
  { lower: ["min-length"], upper: ["max-length"], parameter: "count" },
  { lower: ["min-items"], upper: ["max-items"], parameter: "count" },
  { lower: ["min-entries"], upper: ["max-entries"], parameter: "count" },
];

const ruleName = (use: unknown): string => (isRecord(use) ? (Object.keys(use).sort()[0] ?? "") : "");
const named = (uses: unknown[], names: string[]): unknown[] => uses.filter((use) => names.some((name) => ruleName(use) === `${STANDARD_RULE}${name}`));
const argumentNumber = (use: unknown, parameter: string): Decimal | undefined => {
  const found = isRecord(use) ? use[ruleName(use)] : undefined;
  const argument = isRecord(found) ? found[parameter] : undefined;
  return argument instanceof Decimal ? argument : undefined;
};

const oneBoundPerSide: Rule<unknown[]> = (value, path) =>
  broken(SIDES.every((side) => named(value, side).length <= 1), path, `${LANGUAGE}:rule:one-bound-per-side`, "Must have at most one lower and one upper bound for each measure");

const boundsInOrder: Rule<unknown[]> = (value, path) =>
  broken(
    MEASURES.every(({ lower, upper, parameter }) =>
      named(value, lower).every((low) =>
        named(value, upper).every((high) => {
          const [from, to] = [argumentNumber(low, parameter), argumentNumber(high, parameter)];
          const strict = [low, high].some((use) => ruleName(use).startsWith(`${STANDARD_RULE}exclusive-`));
          return from !== undefined && to !== undefined && from.compare(to) < (strict ? 0 : 1);
        }),
      ),
    ),
    path,
    `${LANGUAGE}:rule:bounds-in-order`,
    "Must have each lower bound at most its upper bound, and below it when either is exclusive",
  );

const firstEntry = (entry: unknown): [string, unknown] | undefined => {
  if (!isRecord(entry)) return undefined;
  const [key] = Object.keys(entry).sort();
  return key === undefined ? undefined : [key, entry[key]];
};

const guardWord = (entry: unknown): string | undefined => {
  const found = firstEntry(entry);
  if (found === undefined || !isRecord(found[1])) return undefined;
  const when = found[1]["when"];
  if (typeof when === "string") return when;
  return isRecord(when) ? "" : undefined;
};

const guardsInOrder: Rule<unknown[]> = (value, path) =>
  broken(
    value.length === 1
      ? guardWord(value[0]) === "always"
      : value.every((entry, position) => guardWord(entry) === (position === value.length - 1 ? "otherwise" : "")),
    path,
    `${LANGUAGE}:rule:guards-in-order`,
    "A single output has the guard always; with more, each has a body and only the last has otherwise",
  );

const bodyGivesResult: Rule<Record<string, unknown>> = (value, path) => {
  const outputs = value["outputs"];
  const holds = !isRecord(value["body"]) || (Array.isArray(outputs) && outputs.length === 1 && firstEntry(outputs[0])?.[0] === "result" && guardWord(outputs[0]) === "always");
  return broken(holds, path, `${LANGUAGE}:rule:body-gives-result`, "An operation with a body must have exactly one output, named result, with the guard always");
};

const structure =
  (kind: string, rule: string, keys: string[], only: string[], message: string): Rule<Record<string, unknown>> =>
  (value, path) =>
    broken(value["type"] === kind ? keys.every((key) => key in value) : [...keys, ...only].every((key) => !(key in value)), path, `${LANGUAGE}:rule:${rule}`, message);

const text = (rules: Rule<string>[]): Definition => ({ kind: "string", rules });
const object = (properties: Record<string, string>, required: string[], rules: Rule<Record<string, unknown>>[] = []): Definition => ({ kind: "object", properties, required, rules });
const map = (keys: string, values: string, rules: Rule<Record<string, unknown>>[] = []): Definition => ({ kind: "map", keys, values, rules });

export const CONTRACT_LANGUAGE: Record<string, Definition> = {
  "domain-contract": object({ contract: "contract-header", uses: "uses", definitions: "definitions", rules: "rule-declarations", operations: "operations" }, ["contract", "uses", "definitions", "rules", "operations"]),
  "contract-header": object(
    { namespace: "namespace", domain: "name", version: "version", description: "text", intent: "text", compatibility: "compatibility" },
    ["namespace", "domain", "version", "description", "intent", "compatibility"],
  ),
  compatibility: object({ callers: "callers" }, ["callers"]),
  namespace: text([minLength(2), maxLength(32), pattern(WORDS)]),
  name: text([maxLength(63), pattern(WORDS)]),
  "part-name": text([maxLength(63), pattern(WORDS), notReserved]),
  version: text([pattern(VERSION)]),
  text: text([pattern("[^\\n\\r]*[^ \\t\\n\\r][^\\n\\r]*")]),
  callers: text([oneOf(["ignore-unknown", "refuse-unknown"])]),
  deprecated: { kind: "boolean" },
  definitions: map("part-name", "definition"),
  definition: object(
    {
      description: "text",
      intent: "text",
      type: "type-expression",
      "type-parameters": "type-parameters",
      properties: "properties",
      items: "type-expression",
      keys: "type-expression",
      values: "type-expression",
      variants: "variants",
      tag: "name",
      identifier: "name",
      identifies: "contract-urn",
      rules: "rule-uses",
      deprecated: "deprecated",
    },
    ["description", "intent", "type", "type-parameters", "rules"],
    [
      structure("object", "structure-of-an-object", ["properties"], ["identifier"], "An object needs properties, and only an object has properties or an identifier"),
      structure("array", "structure-of-an-array", ["items"], [], "An array needs items, and only an array has items"),
      structure("map", "structure-of-a-map", ["keys", "values"], [], "A map needs keys and values, and only a map has keys or values"),
      structure("union", "structure-of-a-union", ["variants"], ["tag"], "A union needs variants, and only a union has variants or a tag"),
    ],
  ),
  "type-expression": { kind: "union", variants: { string: "type-name", object: "type-application" } },
  "type-application": map("type-name", "type-arguments", [oneEntry]),
  "type-arguments": map("type-name", "type-argument"),
  "type-argument": { kind: "union", variants: { string: "type-name", object: "type-arguments" } },
  "type-name": text([pattern(`${WORDS}|${PART_URN}`)]),
  "type-parameters": map("part-name", "kind-limit"),
  "kind-limit": { kind: "union", variants: { string: "any-kind", array: "kinds" } },
  "any-kind": text([oneOf(["any"])]),
  kinds: { kind: "array", items: "kind", rules: [minItems(1), uniqueItems] },
  kind: text([oneOf(KINDS)]),
  properties: map("name", "type-expression", [minEntries(1)]),
  variants: map("name", "type-expression", [minEntries(2)]),
  "contract-urn": text([pattern(`urn:${WORDS}:${WORDS}`)]),
  uses: map("contract-urn", "version"),
  "part-urn": text([pattern(PART_URN)]),
  "rule-declarations": map("part-name", "rule-declaration"),
  "rule-declaration": object(
    { description: "text", intent: "text", "applies-to": "places", check: "part-urn", "failure-message": "text", fix: "text", severity: "severity", deprecated: "deprecated" },
    ["description", "intent", "applies-to", "check", "failure-message", "fix", "severity"],
  ),
  places: { kind: "array", items: "place", rules: [minItems(1), uniqueItems] },
  place: text([oneOf([...KINDS, "operation", "output"])]),
  severity: text([oneOf(["error", "warning"])]),
  operations: map("part-name", "operation"),
  operation: object(
    { description: "text", intent: "text", "type-parameters": "type-parameters", input: "type-expression", outputs: "outputs", rules: "rule-uses", body: "body-or-none", deprecated: "deprecated" },
    ["description", "intent", "type-parameters", "input", "outputs", "rules", "body"],
    [bodyGivesResult],
  ),
  outputs: { kind: "array", items: "output-entry", rules: [minItems(1), guardsInOrder] },
  "output-entry": map("name", "output", [oneEntry]),
  output: object({ value: "type-expression", rules: "rule-uses", when: "guard" }, ["value", "rules", "when"]),
  guard: { kind: "union", variants: { string: "guard-word", object: "body" } },
  "guard-word": text([oneOf(["always", "otherwise"])]),
  "body-or-none": { kind: "union", variants: { string: "none-word", object: "body" } },
  "none-word": text([oneOf(["none"])]),
  body: map("body-key", "tree", [oneEntry]),
  "body-key": text([pattern(`${WORDS}|${PART_URN}`)]),
  tree: { kind: "union", variants: { object: "tree-map", string: "string", number: "decimal", boolean: "boolean", array: "tree-list" } },
  "tree-map": map("body-key", "tree"),
  "tree-list": { kind: "array", items: "tree", rules: [] },
  "rule-uses": { kind: "array", items: "rule-use", rules: [oneBoundPerSide, boundsInOrder] },
  "rule-use": map("part-urn", "arguments", [oneEntry]),
  arguments: map("name", "argument"),
  argument: { kind: "union", variants: { string: "string", number: "decimal", boolean: "boolean", array: "argument-list", object: "arguments" } },
  string: text([]),
  decimal: { kind: "decimal" },
  boolean: { kind: "boolean" },
  "argument-list": { kind: "array", items: "argument", rules: [] },
};

