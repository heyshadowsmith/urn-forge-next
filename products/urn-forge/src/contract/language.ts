import { type Definition, LANGUAGE, type Problem, type Rule, STANDARD } from "./check.ts";

const WORDS = "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*";
const RESERVED = ["boolean", "decimal", "string", "object", "array", "map", "union", "none", "always", "otherwise", "function", "any"];
const KINDS = RESERVED.slice(0, 7);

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
  version: text([pattern("(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)")]),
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
  "type-expression": { kind: "union", variants: { string: "name", object: "type-application" } },
  "type-application": map("name", "type-arguments", [oneEntry]),
  "type-arguments": map("name", "type-argument"),
  "type-argument": { kind: "union", variants: { string: "name", object: "type-arguments" } },
  "type-parameters": map("part-name", "kind-limit"),
  "kind-limit": { kind: "union", variants: { string: "any-kind", array: "kinds" } },
  "any-kind": text([oneOf(["any"])]),
  kinds: { kind: "array", items: "kind", rules: [minItems(1), uniqueItems] },
  kind: text([oneOf(KINDS)]),
  properties: map("name", "type-expression", [minEntries(1)]),
  variants: map("name", "type-expression", [minEntries(2)]),
  "contract-urn": text([pattern(`urn:${WORDS}:${WORDS}`)]),
  "rule-uses": { kind: "array", items: "rule-use", rules: [] },
};

