import { Decimal } from "../contracts/runtime.ts";
import { isRecord } from "./problem.ts";
import { DEFINED_KINDS, PLAIN_KINDS } from "./vocabulary.ts";

export interface Form {
  form: string;
  example: string;
}

const lines = (...text: string[]): string => text.join("\n");

const DEFINITION = lines("order-code:", "  description: The code of an order", "  intent: Names one order", "  type: string", "  type-parameters: none", "  rules: none");
const RULES = lines("rules:", "  - urn:urn-smith:core:rule:at-most-characters:", "      count: 200");
const OUTPUTS = lines("outputs:", "  - result:", "      value: decimal", "      rules: none", "      when: always");
const OPERATION = lines("total:", "  description: The sum of the lines", "  intent: Gives each program the same total", "  type-parameters: none", "  input: urn:acme:shop:definition:order", ...OUTPUTS.split("\n").map((line) => `  ${line}`), "  rules: none");
const RULE = lines(
  "paid-with-payment:",
  "  description: An order that is paid has a payment",
  "  intent: Keeps an order with no payment from being paid",
  "  applies-to:",
  "    - object",
  "  check: urn:acme:shop:operation:paid-with-payment-check",
  "  failure-message: An order that is paid must have a payment",
  "  fix: Add the payment to the order",
  "  severity: error",
);

const TRANSITIONS = lines("transitions:", "  - urn:acme:shop:operation:pay:", "      from:", "        - open", "      to:", "        - paid");
const LIFECYCLE = lines(
  "order:",
  "  description: The states of an order",
  "  intent: Shows each way that an order can change",
  "  subject: urn:acme:shop:definition:order",
  "  state-property: status",
  "  initial:",
  "    - open",
  "  final:",
  "    - paid",
  ...TRANSITIONS.split("\n").map((line) => `  ${line}`),
);

const FORMS: [string, Form][] = [
  ["", { form: "a map of the sections contract, uses, definitions, rules and operations, and lifecycles when the contract has one", example: lines("contract:", "  namespace: acme", "  domain: shop", "  version: 1.0.0", "  description: The orders of a shop", "  intent: Prices each order in the same way", "uses: none", "definitions: none", "rules: none", "operations: none") }],
  ["contract", { form: "a map of the five fields of the header", example: lines("contract:", "  namespace: acme", "  domain: shop", "  version: 1.0.0", "  description: The orders of a shop", "  intent: Prices each order in the same way") }],
  ["uses", { form: "none, or a map from the URN of each contract to its version", example: lines("uses:", "  urn:urn-smith:core: 0.1.0") }],
  ["definitions", { form: "none, or a map from the name of each definition to its fields", example: lines("definitions:", ...DEFINITION.split("\n").map((line) => `  ${line}`)) }],
  ["definitions *", { form: "a map of the fields of a definition", example: DEFINITION }],
  ["definitions * properties", { form: "a map from the name of each property to its type", example: lines("properties:", "  code: string", "  total: decimal") }],
  ["definitions * variants", { form: "a map from the name of each variant to an object definition", example: lines("variants:", "  card: urn:acme:shop:definition:card-payment", "  cash: urn:acme:shop:definition:cash-payment") }],
  ["rules", { form: "none, or a map from the name of each rule to its fields", example: lines("rules:", ...RULE.split("\n").map((line) => `  ${line}`)) }],
  ["rules *", { form: "a map of the fields of a rule", example: RULE }],
  ["rules * applies-to", { form: "a list of the kinds that the rule applies to", example: lines("applies-to:", "  - object") }],
  ["operations", { form: "none, or a map from the name of each operation to its fields", example: lines("operations:", ...OPERATION.split("\n").map((line) => `  ${line}`)) }],
  ["operations *", { form: "a map of the fields of an operation", example: OPERATION }],
  ["operations * outputs", { form: "a list of outputs, each with a dash and its name", example: OUTPUTS }],
  ["operations * outputs *", { form: "one output: its name, with a map of value, rules and when", example: OUTPUTS }],
  ["operations * outputs * *", { form: "a map of value, rules and when", example: OUTPUTS }],
  ["lifecycles", { form: "none, or a map from the name of each lifecycle to its fields", example: lines("lifecycles:", ...LIFECYCLE.split("\n").map((line) => `  ${line}`)) }],
  ["lifecycles *", { form: "a map of the fields of a lifecycle", example: LIFECYCLE }],
  ["lifecycles * initial", { form: "a list of states, each with a dash", example: lines("initial:", "  - open") }],
  ["lifecycles * final", { form: "none, or a list of states, each with a dash", example: lines("final:", "  - paid") }],
  ["lifecycles * transitions", { form: "a list of transitions, each with a dash and the URN of its operation", example: TRANSITIONS }],
  ["lifecycles * transitions *", { form: "one transition: the URN of an operation, with a map of from and to", example: TRANSITIONS }],
  ["lifecycles * transitions * *", { form: "a map of from and to", example: TRANSITIONS }],
  ["lifecycles * transitions * * from", { form: "a list of states, each with a dash", example: lines("from:", "  - open") }],
  ["lifecycles * transitions * * to", { form: "a list of states, each with a dash", example: lines("to:", "  - paid") }],
  ["* * type-parameters", { form: "none, or a map from the name of each type parameter to any or to a list of kinds", example: lines("type-parameters:", "  t: any") }],
  ["* * type-parameters *", { form: "any, or a list of kinds", example: lines("type-parameters:", "  t: any") }],
  ["** rules", { form: "none, or a list of rule uses, each with a dash", example: RULES }],
  ["** rules *", { form: "one rule use: the URN of a rule with a colon, then its arguments or none", example: lines(RULES, "  - urn:urn-smith:core:rule:distinct-items: none") }],
  ["** rules * *", { form: "none, or a map from the name of each parameter of the rule to its value", example: RULES }],
];

const fits = (pattern: string, keys: string[]): boolean => {
  const parts = pattern.split(" ").filter((part) => part !== "");
  const open = parts[0] === "**";
  const wanted = open ? parts.slice(1) : parts;
  if (!(open ? [2, 5] : [0]).includes(keys.length - wanted.length)) return false;
  const given = keys.slice(-wanted.length);
  return wanted.every((part, index) => part === "*" || part === given[index]);
};

export const formAt = (keys: string[]): Form | undefined => FORMS.find(([pattern]) => fits(pattern, keys))?.[1];

export const FIELD_EXAMPLES = new Map([
  ["namespace", "namespace: acme"],
  ["domain", "domain: shop"],
  ["version", "version: 1.0.0"],
  ["description", "description: The code of an order"],
  ["intent", "intent: Names one order in each program"],
  ["type", "type: string"],
  ["type-parameters", "type-parameters: none"],
  ["rules", "rules: none"],
  ["uses", "uses: none"],
  ["definitions", "definitions: none"],
  ["operations", "operations: none"],
  ["applies-to", lines("applies-to:", "  - object")],
  ["check", "check: urn:acme:shop:operation:paid-with-payment-check"],
  ["failure-message", "failure-message: An order that is paid must have a payment"],
  ["fix", "fix: Add the payment to the order"],
  ["severity", "severity: error"],
  ["input", "input: urn:acme:shop:definition:order"],
  ["outputs", OUTPUTS],
  ["value", "value: decimal"],
  ["when", "when: always"],
  ["properties", lines("properties:", "  code: string", "  total: decimal")],
  ["identifier", "identifier: code"],
  ["identifies", "identifies: urn:acme:shop:definition:order"],
  ["items", "items: string"],
  ["keys", "keys: string"],
  ["values", "values: decimal"],
  ["variants", lines("variants:", "  card: urn:acme:shop:definition:card-payment", "  cash: urn:acme:shop:definition:cash-payment")],
  ["subject", "subject: urn:acme:shop:definition:order"],
  ["state-property", "state-property: status"],
  ["initial", lines("initial:", "  - open")],
  ["final", lines("final:", "  - paid")],
  ["transitions", TRANSITIONS],
  ["from", lines("from:", "  - open")],
  ["to", lines("to:", "  - paid")],
]);

export const LIST_OF = lines("lines:", "  urn:urn-smith:core:definition:list-of:", "    t: string");
export const MAP_OF = lines("prices:", "  urn:urn-smith:core:definition:map-of:", "    t: decimal");

const scalar = (value: unknown): string => {
  const text = String(value);
  return typeof value === "string" && /^$|^[^A-Za-z0-9/]|: | #|^[0-9.-]+$|^(?:true|false|null)$/u.test(text) ? JSON.stringify(text) : text;
};

export const written = (value: unknown, indent: string): string[] => {
  const inner = `${indent}  `;
  const isNested = (item: unknown): boolean => Array.isArray(item) || isRecord(item);
  if (Array.isArray(value)) return value.flatMap((item) => (isNested(item) ? written(item, inner).map((line, index) => (index === 0 ? `${indent}- ${line.trim()}` : line)) : [`${indent}- ${scalar(item)}`]));
  return Object.entries<unknown>(Object(value)).flatMap(([key, item]) => {
    if (!isNested(item)) return [`${indent}${key}: ${scalar(item)}`];
    const below = written(item, inner);
    return below.length === 0 ? [`${indent}${key}: none`] : [`${indent}${key}:`, ...below];
  });
};

const SAMPLES = new Map<string, unknown>([
  ["choices", ["open", "paid"]],
  ["properties", ["code"]],
  ["pattern", "[A-Z]{3}[0-9]{4}"],
  ["format", "date"],
  ["digits", 2],
]);

const isLike = (sample: unknown, given: unknown): boolean => (Array.isArray(sample) ? Array.isArray(given) : typeof sample === "string" ? typeof given === "string" : given instanceof Decimal);

const sampleOf = (name: string): unknown => SAMPLES.get(name) ?? 10;

export const ruleExample = (urn: string, parameters: string[], given?: unknown): string => {
  const values = Object.fromEntries(parameters.map((name) => [name, isLike(sampleOf(name), given) ? given : sampleOf(name)]));
  return lines("rules:", ...(parameters.length === 0 ? [`  - ${urn}: none`] : [`  - ${urn}:`, ...written(values, "      ")]));
};

export const usesExample = (contract: string, version: unknown): string => lines("uses:", `  ${contract}: ${String(version)}`);

export const exampleFor = ({ example }: Form, keys: string[], value: unknown): string => {
  const [first = "", ...rest] = example.split("\n");
  const name = String(keys.at(-1));
  if (name === "applies-to" && [...DEFINED_KINDS, ...PLAIN_KINDS].includes(String(value))) return lines(first, `  - ${String(value)}`);
  return keys.length === 2 ? lines(`${name}:`, ...rest) : example;
};
