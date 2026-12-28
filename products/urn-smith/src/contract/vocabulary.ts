export const DEFINED_KINDS = ["object", "array", "map", "union"];
export const PLAIN_KINDS = ["string", "decimal", "boolean"];

const HEADER = ["namespace", "domain", "version", "description", "intent"];
const DEFINITION = ["description", "intent", "type", "type-parameters", "properties", "items", "keys", "values", "variants", "identifier", "identifies", "deprecated", "rules"];
const RULE = ["description", "intent", "applies-to", "check", "failure-message", "fix", "severity", "deprecated"];
const OPERATION = ["description", "intent", "type-parameters", "input", "outputs", "rules", "deprecated"];
const OUTPUT = ["value", "rules", "when"];
const FILE = ["contract", "uses", "definitions", "rules", "operations", "lifecycles"];
const LIFECYCLE = ["description", "intent", "subject", "state-property", "initial", "final", "transitions"];
const TRANSITION = ["from", "to"];

export interface Section {
  name: string;
  keys: string[];
}

export const sectionAt = ([section, , , , output]: string[]): Section => {
  if (section === undefined) return { name: "a contract file", keys: FILE };
  if (section === "contract") return { name: "the header of a contract", keys: HEADER };
  if (section === "definitions") return { name: "a definition", keys: DEFINITION };
  if (section === "rules") return { name: "a rule", keys: RULE };
  if (section === "lifecycles") return output === undefined ? { name: "a lifecycle", keys: LIFECYCLE } : { name: "a transition", keys: TRANSITION };
  if (output !== undefined) return { name: "an output", keys: OUTPUT };
  return { name: "an operation", keys: OPERATION };
};

export interface Structure {
  kind: string;
  needs: string[];
  takes: string[];
}

export const STRUCTURES = new Map<string, Structure>([
  ["structure-of-an-object", { kind: "object", needs: ["properties"], takes: ["properties", "identifier"] }],
  ["structure-of-an-array", { kind: "array", needs: ["items"], takes: ["items"] }],
  ["structure-of-a-map", { kind: "map", needs: ["keys", "values"], takes: ["keys", "values"] }],
  ["structure-of-a-union", { kind: "union", needs: ["variants"], takes: ["variants"] }],
]);

const words = (pairs: Record<string, string>): Map<string, string> => new Map(Object.entries(pairs).flatMap(([name, others]) => others.split(" ").map((other) => [other, name] as const)));

export const KEY_WORDS = words({
  description: "summary title doc desc",
  intent: "purpose why reason goal",
  "type-parameters": "generics typeparams",
  properties: "fields props members attributes",
  items: "element elements itemtype",
  values: "valuetype additionalproperties",
  variants: "oneof anyof cases options",
  "applies-to": "on target appliesto",
  check: "condition predicate when",
  "failure-message": "message error",
  fix: "solution remedy hint",
  severity: "level",
  input: "inputs parameters params arguments args",
  outputs: "output result results returns",
  value: "type returns",
  when: "if guard condition",
  namespace: "org organization company",
  domain: "name id",
  uses: "imports dependencies requires",
  definitions: "types schemas models",
  operations: "functions methods actions",
  lifecycles: "statemachines states workflows machines",
  subject: "record entity aggregate type definition",
  "state-property": "state status statefield property field",
  initial: "start starts initialstate initialstates",
  final: "end ends terminal finalstate finalstates",
  transitions: "moves edges events",
  from: "before source sources",
  to: "after target targets",
});

export const TYPE_WORDS = words({
  string: "str text char varchar enum uuid guid date datetime timestamp time email uri url",
  decimal: "number integer int float double numeric money long bigint",
  boolean: "bool flag",
  array: "list set collection sequence",
  map: "dict dictionary record hash",
  object: "struct class interface entity",
  union: "oneof anyof variant either",
});

export const RULE_WORDS = words({
  "one-of-choices": "enum choices oneof in",
  "at-least-bound": "minimum min minvalue gte greaterthanorequal",
  "more-than-bound": "exclusiveminimum gt greaterthan positive",
  "at-most-bound": "maximum max maxvalue lte lessthanorequal",
  "less-than-bound": "exclusivemaximum lt lessthan",
  "at-most-fraction-digits": "precision scale decimals maxdecimalplaces decimalplaces maxfractiondigits",
  "multiple-of-factor": "multipleof step",
  "at-least-characters": "minlength",
  "at-most-characters": "maxlength",
  "matches-pattern": "pattern regex regexp matches",
  "standard-format": "format",
  "at-least-items": "minitems notempty",
  "at-most-items": "maxitems",
  "distinct-items": "uniqueitems unique",
  "at-least-entries": "minproperties",
  "at-most-entries": "maxproperties",
  "required-properties": "required",
});

export const TEXT_FORMATS = words({ date: "date", "date-time": "datetime timestamp", time: "time", uuid: "uuid guid", email: "email", uri: "uri url" });

export const VALUE_WORDS = words({ error: "critical fatal high blocker", warning: "warn low medium info" });

export const wordFor = (words_: Map<string, string>, given: string): string | undefined => words_.get(given.toLowerCase().replace(/[^a-z0-9]/gu, ""));
