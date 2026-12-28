import { Decimal, valueOf } from "../contracts/runtime.ts";
import { closest } from "./closest.ts";
import { listed, nameFor } from "./explain.ts";
import { exampleFor, FIELD_EXAMPLES, formAt, LIST_OF, MAP_OF, ruleExample, usesExample, written } from "./forms.ts";
import { LIFECYCLE_RULES } from "./lifecycles.ts";
import { partWithNoForm, passingPattern } from "./patterns.ts";
import { CONTRACT_CHECKING_URN, isRecord, NONE, type ProblemWithoutSeverity } from "./problem.ts";
import { DEFINED_KINDS, KEY_WORDS, PLAIN_KINDS, RULE_WORDS, sectionAt, STRUCTURES, TEXT_FORMATS, TYPE_WORDS, VALUE_WORDS, wordFor } from "./vocabulary.ts";

const SECTIONS = ["definition", "rule", "operation"] as const;

export type Section = (typeof SECTIONS)[number];

export interface AdvisedProblem extends ProblemWithoutSeverity {
  renames?: string;
}

export interface Known {
  file: unknown;
  own: string;
  contracts: string[];
  partsOf: (section: Section) => string[];
  partOf: (urn: string) => unknown;
  versionOf: (contract: string) => unknown;
}

type Advice = Partial<Omit<AdvisedProblem, "path" | "rule">>;

interface Place {
  field: string;
  known: Known;
  keys: string[];
  last: string;
  value: unknown;
  rule: string;
  message: string;
}

const CORE = "urn:urn-smith:core";
const MOST = 80;
const URN = /^urn:/u;
const PARSE_RULES = ["value-fits-type", "known-key"];
const FULL_URN = /^urn:[a-z0-9-]+:[a-z0-9-]+:(definition|rule|operation):[a-z0-9-]+$/u;

const nameOf = (urn: string): string => urn.slice(urn.lastIndexOf(":") + 1);
const namesIn = (value: unknown): string[] => (isRecord(value) ? Object.keys(value) : []);
const itemsOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const allowedOf = (names: string[]): string => names.join(", ");

const at = (file: unknown, keys: string[]): unknown => keys.reduce<unknown>((holder, key) => (Array.isArray(holder) ? holder[Number(key)] : valueOf(holder, key)), file);

const isScalar = (value: unknown): boolean => ["string", "boolean"].includes(typeof value) || value instanceof Decimal || value === null;

const shown = (value: unknown): string => {
  if (Array.isArray(value)) return "a list";
  if (isRecord(value)) return `a map with ${listed(namesIn(value))}`;
  const text = value === null || value === undefined ? "nothing" : String(value);
  return text.length > MOST ? `${text.slice(0, MOST)}...` : text;
};

const inPlaceOf = (name: string, given: string): string => `Write ${name} in place of ${given}`;

const nearestPart = (given: string, urns: string[]): string | undefined => {
  if (URN.test(given) && !FULL_URN.test(given)) return undefined;
  const name = closest(nameOf(given), urns.map(nameOf));
  return urns.find((urn) => nameOf(urn) === name);
};

const urnOfType = (type: unknown): string => (isRecord(type) ? namesIn(type)[0]! : String(type));

const parametersOf = ({ partOf }: Known, urn: string): string[] => {
  const input = valueOf(partOf(String(valueOf(partOf(urn), "check"))), "input");
  return namesIn(valueOf(partOf(urnOfType(input)), "properties")).filter((name) => !["value", "input", "output"].includes(name));
};

const rulesFor = ({ partsOf, partOf }: Known, kind: unknown): string[] =>
  partsOf("rule").filter((urn) => !PARSE_RULES.includes(nameOf(urn)) && (kind === undefined || itemsOf(valueOf(partOf(urn), "applies-to")).includes(kind)));

const ruleChoice = (known: Known, kind: unknown, fix: string): Advice => {
  const rules = rulesFor(known, kind);
  return rules.length === 0 ? { fix: `Remove this rule, or declare a rule that applies to ${String(kind)}` } : { allowed: allowedOf(rules), fix };
};

const kindAt = (known: Known, keys: string[]): unknown => {
  if (keys[0] === "operations") return keys[2] === "outputs" ? "output" : "operation";
  const kind = known.partsOf("definition").reduce<unknown>((type) => (isKind(type) ? type : valueOf(known.partOf(urnOfType(type)), "type")), at(known.file, [...keys.slice(0, 2), "type"]));
  return isKind(kind) ? kind : undefined;
};

const isKind = (type: unknown): boolean => [...PLAIN_KINDS, ...DEFINED_KINDS].includes(String(type));

const isField = ({ length, 0: section }: string[]): boolean => [1, 3, 6].includes(length) || section === "contract";

const isRuleUse = (keys: string[]): boolean => keys[0] !== "rules" && keys.at(-3) === "rules";

const ownPart = ({ known, keys }: Place): string => `${known.own}:${keys[0]!.slice(0, -1)}:${keys[1]!}`;

const wantedRule = ({ partsOf }: Known, given: string): string | undefined => {
  const word = wordFor(RULE_WORDS, nameOf(given));
  return word === undefined ? nearestPart(given, partsOf("rule").filter((urn) => !PARSE_RULES.includes(nameOf(urn)))) : `${CORE}:rule:${word}`;
};

const ruleAdvice = ({ known, keys, last }: Place): Advice => {
  const wanted = wantedRule(known, last);
  const told = { message: "Must be the URN of a rule that exists", found: last };
  const format = wordFor(TEXT_FORMATS, nameOf(last).replace(/^is-/u, ""));
  if (wanted !== undefined) return { ...told, fix: inPlaceOf(wanted, last) };
  if (WHOLE.test(nameOf(last))) return { ...told, fix: `Write ${CORE}:rule:at-most-fraction-digits in place of ${last}, as the example does`, example: ruleExample(`${CORE}:rule:at-most-fraction-digits`, ["digits"], Decimal.of("0")) };
  if (format !== undefined) return { ...told, fix: `Write ${CORE}:rule:standard-format in place of ${last}, as the example does`, example: ruleExample(`${CORE}:rule:standard-format`, ["format"], format) };
  return { ...told, ...ruleChoice(known, kindAt(known, keys), "Write one of the allowed URNs, or declare a rule under rules") };
};

const operationAdvice = (place: Place): Advice => {
  const { known, value, last, field, keys } = place;
  const given = String(value);
  const urns = known.partsOf("operation").filter((urn) => urn !== ownPart(place));
  const ofRule = `${known.own}:operation:${keys[1]!}-check`;
  const wanted = nearestPart(given, urns) ?? urns.find((urn) => urn === ofRule);
  const message = field === "when" ? "Must be always, otherwise or the URN of an operation that exists" : "Must be the URN of an operation that exists";
  if (wanted !== undefined) return { message, fix: inPlaceOf(wanted, given) };
  const inputs = (urn: string): string => JSON.stringify(valueOf(known.partOf(urn), "input"));
  const fitting = urns.filter((urn) => inputs(urn) === inputs(ownPart(place)));
  if (fitting.length > 0) return { message, allowed: allowedOf(["always", "otherwise", ...fitting]), fix: fitting.length === 1 ? `Write ${fitting[0]!}, or declare an operation with the same input and one output, a boolean` : "Write one of the allowed values" };
  const input = field === "check" ? "whose input has the property value" : `with the input of ${keys[1]!}`;
  return { message, fix: `Declare an operation ${input} and one output, a boolean, then write its URN here`, example: `${last}: ${known.own}:operation:${field === "check" ? `${keys[1]!}-check` : "is-refused"}` };
};

const kindAdvice = (kind: string, given: string): Advice => {
  if (kind === "array") return { fix: "Write the list with the type of its items, as the example does", example: LIST_OF };
  if (kind === "map") return { fix: "Write the map with the type of its values, as the example does", example: MAP_OF };
  return { fix: `Declare a definition with type: ${kind} under definitions, and write its URN in place of ${given}` };
};

const ruledAdvice = (type: string, given: string, field: string, rule: string, example: string): Advice => {
  if (field === "type") return { fix: `Write ${type} in place of ${given}, and add the rule ${rule}`, example };
  return { fix: `Declare a definition with type: ${type} and the rule ${rule}, and write its URN in place of ${given}`, example: [`type: ${type}`, example].join("\n") };
};

const WHOLE = /^(?:big)?int(?:eger)?$|^long$|^whole-?number$/iu;

const wholeAdvice = (given: string, field: string): Advice => ruledAdvice("decimal", given, field, "at-most-fraction-digits", ruleExample(`${CORE}:rule:at-most-fraction-digits`, ["digits"], Decimal.of("0")));

const textAdvice = (given: string, field: string): Advice => {
  const format = wordFor(TEXT_FORMATS, given);
  if (format !== undefined) return ruledAdvice("string", given, field, "standard-format", ruleExample(`${CORE}:rule:standard-format`, ["format"], format));
  if (given !== "enum") return { fix: inPlaceOf("string", given) };
  return { fix: "Write string in place of enum, and list the choices in the rule one-of-choices", example: ruleExample(`${CORE}:rule:one-of-choices`, ["choices"]) };
};

const typeAdvice = (place: Place): Advice => {
  const { known, keys, last, field, value } = place;
  const given = typeof value === "string" ? value : last;
  if (given === NONE) return { message: "Must be a type, and none is not one", found: NONE, fix: `Write the type of ${last}, as the example does`, example: ["properties", "variants"].includes(keys.at(-2)!) ? `${last}: string` : (FIELD_EXAMPLES.get(last) ?? `${last}: string`) };
  const urns = known.partsOf("definition").filter((urn) => urn !== ownPart(place));
  const own = urns.filter((urn) => urn.startsWith(`${known.own}:`));
  const parameters = namesIn(at(known.file, [...keys.slice(0, 2), "type-parameters"]));
  const kinds = field === "type" ? [...PLAIN_KINDS, ...DEFINED_KINDS] : PLAIN_KINDS;
  const message = "Must be a type that exists";
  const exact = urns.find((urn) => nameOf(urn) === nameOf(given));
  const word = exact === undefined ? (wordFor(TYPE_WORDS, given) ?? closest(given, [...PLAIN_KINDS, ...DEFINED_KINDS, ...parameters])) : undefined;
  if (word === "string") return { message, ...textAdvice(given, field) };
  if (WHOLE.test(given)) return { message, ...wholeAdvice(given, field) };
  if (word !== undefined) return kinds.includes(word) || parameters.includes(word) ? { message, fix: inPlaceOf(word, given) } : { message, ...kindAdvice(word, given) };
  const wanted = exact ?? nearestPart(given, urns);
  if (wanted !== undefined) return { message, fix: inPlaceOf(wanted, given) };
  return { message, allowed: allowedOf([...kinds, ...parameters, ...own]), fix: "Write one of the allowed types, or declare a definition and write its URN" };
};

const structuredAdvice = ({ value }: Place): Advice => kindAdvice(urnOfType(value), urnOfType(value));

const referenceAdvice = (place: Place): Advice => {
  const { known, keys, last, field, value } = place;
  if (keys[0] === "lifecycles") return lifecycleAdvice(place);
  const given = isRuleUse(keys) ? last : String(value);
  const name = nameFor(nameOf(given)) ?? "order-line";
  if (name !== nameOf(given) && known.partOf(given) !== undefined) return { message: `Must end with lowercase words joined by hyphens, such as ${name}`, fix: inPlaceOf(`${given.slice(0, -nameOf(given).length)}${name}`, given) };
  if (isRuleUse(keys)) return ruleAdvice(place);
  return field === "check" || field === "when" ? operationAdvice(place) : typeAdvice(place);
};

const lifecycleAdvice = ({ known, last, value }: Place): Advice => {
  const [given, section] = last === "subject" ? [String(value), "definition" as const] : [last, "operation" as const];
  const urns = known.partsOf(section).filter((urn) => urn.startsWith(`${known.own}:`));
  const message = section === "definition" ? "Must be the URN of a definition that exists" : "Must be the URN of an operation of this contract";
  const wanted = nearestPart(given, urns);
  if (wanted !== undefined) return { message, found: given, fix: inPlaceOf(wanted, given) };
  if (urns.length === 0) return { message, found: given, fix: `Declare the ${section} under ${section}s, and write its URN here` };
  return { message, found: given, allowed: allowedOf(urns), fix: `Write the URN of one of the allowed ${section}s in place of ${given}` };
};

const REFERENCES = ["check", "when", "input", "items", "keys", "values", "value", "type"];

const versionFor = (given: string): string => {
  const parts = given.trim().replace(/^v/iu, "").split(".");
  return parts.length <= 3 && parts.every((part) => /^\d{1,9}$/u.test(part)) ? [...parts, "0", "0"].slice(0, 3).map((part) => Number(part)).join(".") : "";
};

const patternAdvice = (place: Place): Advice => {
  const { keys, last, field, message, known } = place;
  const isReference = keys[0] === "lifecycles" || isRuleUse(keys) || REFERENCES.includes(last) || ["properties", "variants"].includes(keys.at(-2)!);
  if (isReference) return referenceAdvice(place);
  if (message.startsWith("Key ")) return { message: "Must be the URN of a contract", found: last, fix: "Write urn, the namespace and the domain of the contract, joined by colons", example: usesExample(CORE, known.versionOf(CORE)) };
  if (known.versionOf(last) !== undefined) return versionAdvice(place);
  if (field === "version" || keys[0] === "uses") {
    const version = versionFor(String(place.value));
    const told = { message: "Must be a version of three numbers joined by points", example: `${last}: ${version || "1.0.0"}` };
    return version === "" ? { ...told, fix: "Write a version such as 1.0.0" } : { ...told, fix: `Write ${version}` };
  }
  if (field === "identifies") return { message: "Must be the URN of a contract", ...identifiesAdvice(place) };
  return { message: "Must be the URN of a part", fix: `Write the URN of a part, such as ${known.own}:definition:order` };
};

const requiredExample = (value: unknown): string => {
  const names = itemsOf(value).map((each) => String(each));
  return ruleExample(`${CORE}:rule:required-properties`, ["properties"], names.length === 0 ? ["code"] : names);
};

const removed = (last: string, value: unknown): Advice | undefined =>
  new Map<string, Advice>([
    ["optional", { fix: "Remove optional, because a property is optional until the rule required-properties names it" }],
    ["nullable", { fix: "Remove nullable, because a property is optional until the rule required-properties names it" }],
    ["required", { fix: "Remove required, and name the properties in the rule required-properties under rules", example: requiredExample(value) }],
    ["body", { message: "Must not have a body, because a contract holds no implementation", fix: "Remove body, and write the logic of the operation in the implementation" }],
  ]).get(last);

const keyAdvice = ({ known, keys, last, value }: Place): Advice => {
  const parent = keys.slice(0, -1);
  const { name, keys: allowed } = sectionAt(parent);
  const holder = at(known.file, parent);
  const missing = allowed.filter((key) => valueOf(holder, key) === undefined);
  const message = `Must not be here, because ${name} has no key ${last}`;
  const gone = removed(last, value);
  if (gone !== undefined) return { message, ...gone };
  const word = wordFor(KEY_WORDS, last);
  const wanted = missing.find((key) => key === word) ?? closest(last, missing);
  if (wanted !== undefined) return { message, fix: `Rename ${last} to ${wanted}`, renames: wanted };
  const rule = parent[0] === "definitions" ? wordFor(RULE_WORDS, last) : undefined;
  if (rule === undefined) return { message, allowed: allowedOf(allowed), fix: `Remove ${last}` };
  const urn = `${CORE}:rule:${rule}`;
  const given = rule === "matches-pattern" ? passingPattern(String(value)) : value;
  return { message, fix: `Remove ${last}, and use the rule ${rule} under rules`, example: ruleExample(urn, parametersOf(known, urn), given) };
};

const entriesAdvice = (place: Place): Advice => {
  const { value, message } = place;
  return { message: message.replace("entries", "variants"), found: `only ${listed(namesIn(value))}`, fix: "Add another variant, or use the type of the variant in place of the union", example: fieldExample(place, "variants") };
};

const listedAdvice = ({ known, message }: Place): Advice => {
  const contract = /urn:[^ ]+/u.exec(message)![0];
  const version = known.versionOf(contract);
  const near = closest(nameOf(contract), known.contracts.map(nameOf));
  const meant = known.contracts.find((urn) => nameOf(urn) === near);
  if (version === undefined && meant !== undefined) return { message: `Must be a contract that exists, and ${contract} is not one`, fix: inPlaceOf(meant, contract) };
  return version === undefined ? {} : { fix: `Add ${contract}: ${String(version)} to uses`, example: usesExample(contract, version) };
};

const guardFor = ({ known, keys }: Place): string => {
  const outputs = itemsOf(at(known.file, keys.slice(0, 3)));
  if (outputs.length < 2) return "always";
  return Number(keys[3]) === outputs.length - 1 ? "otherwise" : `${known.own}:operation:is-refused`;
};

const missingAdvice = (place: Place): Advice => {
  const { last, field, keys } = place;
  const example = field === "when" ? `when: ${guardFor(place)}` : (FIELD_EXAMPLES.get(last) ?? formAt([last])!.example);
  return { message: `Must have ${last}, because ${sectionAt(keys.slice(0, -1)).name} needs it`, fix: `Add ${last}, as the example does`, example };
};

const oneTypeAdvice = ({ known, keys, value }: Place): Advice => {
  const given = keys.at(-1)!;
  const generic = nearestPart(given, known.partsOf("definition").filter((urn) => namesIn(valueOf(known.partOf(urn), "type-parameters")).length > 0));
  const written_ = at(known.file, keys.slice(0, -1));
  if (generic !== undefined) return { message: "Must be the URN of a definition with its type arguments", found: given, fix: `Write ${generic} in place of ${given}, with each type parameter and its type`, example: `${generic}:\n  ${namesIn(valueOf(known.partOf(generic), "type-parameters"))[0]!}: ${String(value)}` };
  const isType = isKind(value) || known.partOf(String(value)) !== undefined;
  const type = isKind(given) ? given : isType && (namesIn(written_).length === 1 || given === "type") ? String(value) : undefined;
  return { message: "Must be one type, and not a map with other names", found: `a map with ${listed(namesIn(written_))}`, fix: type === undefined ? "Declare a definition with these properties, and write its URN in place of the map" : `Write ${keys.at(-2)!}: ${type}, on one line, in place of the map` };
};

const ruleUseAdvice = (place: Place): Advice => {
  const { known, value } = place;
  if (typeof value === "string") {
    const loaded = known.versionOf(value.split(":rule:")[0]!) !== undefined || value.startsWith(`${known.own}:`);
    if (FULL_URN.test(value) && loaded && known.partOf(value) === undefined) {
      const wanted = wantedRule(known, value);
      const told = ruleAdvice({ ...place, last: value });
      if (wanted === undefined) return { example: "", ...told };
      return { ...told, fix: `${inPlaceOf(wanted, value)}, as the example does`, example: ruleExample(wanted, parametersOf(known, wanted)) };
    }
    const urn = FULL_URN.test(value) ? value : nearestPart(value, known.partsOf("rule"));
    if (urn === undefined) return {};
    const parameters = parametersOf(known, urn);
    return { fix: `Write a colon after the URN, then ${parameters.length === 0 ? "none" : `a value for ${listed(parameters)}`}`, example: ruleExample(urn, parameters) };
  }
  const urns = namesIn(value).filter((urn) => URN.test(urn));
  if (urns.length === 0) return {};
  return { fix: "Write a dash before each rule", example: ["rules:", ...urns.flatMap((urn) => written({ [urn]: valueOf(value, urn) }, "    ").map((line, index) => (index === 0 ? `  - ${line.trim()}` : line)))].join("\n") };
};

const EMPTY_TEXTS = new Map([
  ["description", "Write what this part is or does, in one line"],
  ["intent", "Write why this part exists, in one line"],
]);

const choicesAdvice = ({ known, keys, value }: Place): Advice => {
  const type = String(valueOf(at(known.file, keys.slice(0, -1)), "type"));
  const [retyped, choices] = PLAIN_KINDS.includes(type) ? ["", value] : [`Write type: string in place of type: ${type}. `, itemsOf(value).map((each) => String(each))];
  return { message: "Must be the type of the values of a map, and not a list of choices", found: "a list", fix: `${retyped}Remove values, and list the choices in the rule one-of-choices`, example: ruleExample(`${CORE}:rule:one-of-choices`, ["choices"], choices) };
};

const formAdvice = (place: Place): Advice => {
  const { keys, value, last, field, known, message } = place;
  if (message.startsWith("Must not have type arguments")) return oneTypeAdvice(place);
  const form = formAt(keys);
  if (field === "when" && value === true) return { message: "Must be always, otherwise or the URN of an operation", fix: `Write ${guardFor(place)} in place of true` };
  if (last === "values" && Array.isArray(value) && value.every(isScalar)) return choicesAdvice(place);
  if (message.startsWith("Must be the name of a type")) return { found: shown(value), example: `${last}: string` };
  if (message.startsWith("Must be a map that gives")) return { found: shown(value), example: [`${keys.at(-2)!}:`, `  ${last}:`, ...namesIn(valueOf(known.partOf(last), "type-parameters")).map((name) => `    ${name}: string`)].join("\n") };
  if (field === "when" && isRecord(value)) return { found: shown(value), example: `when: ${known.own}:operation:is-refused` };
  const text = value === null ? EMPTY_TEXTS.get(field) : undefined;
  if (text !== undefined) return { message: `Must not be empty, because ${field} needs a value`, fix: text, example: FIELD_EXAMPLES.get(field)! };
  if (message.startsWith("Must be a string")) return { fix: isScalar(value) && value !== null ? `Write "${String(value)}" with quotes` : "Write one text" };
  if (form === undefined) {
    const use = keys.find((key) => FULL_URN.test(key));
    return use === undefined ? {} : { found: shown(value), example: ruleExample(use, parametersOf(known, use)) };
  }
  const told = { message: `Must be ${form.form}`, found: shown(value), fix: "Write it in the form of the example", example: exampleFor(form, keys, value) };
  if (field === "properties") return { ...told, fix: `Write each property as the example does, or use ${CORE}:definition:map-of for a value whose keys are not known` };
  if (keys.at(-2) === "rules") {
    const { example, ...use } = { ...told, ...ruleUseAdvice(place) };
    return example === "" ? use : { ...use, example };
  }
  if (keys[0] === "lifecycles" || known.partOf(last) === undefined) return told;
  const parameters = parametersOf(known, last);
  if (parameters.length === 0) return { ...told, fix: "Write none, because the rule takes no parameters", example: ruleExample(last, []) };
  return { ...told, fix: `Give a value for ${listed(parameters)}`, example: ruleExample(last, parameters, value) };
};

const relatedTypes = ({ known, keys }: Place): string[] => {
  const name = keys[1]!;
  const one = name.replace(/s$/u, "");
  return known.partsOf("definition").filter((urn) => nameOf(urn) !== name && (nameOf(urn) === one || nameOf(urn).endsWith(`-${one}`)));
};

const fieldExample = (place: Place, field: string): string => {
  const related = relatedTypes(place);
  if (field === "items" && related[0] !== undefined) return `items: ${related[0]}`;
  if (field !== "variants" || related.length < 2) return FIELD_EXAMPLES.get(field)!;
  return ["variants:", ...related.map((urn) => `  ${nameOf(urn).slice(0, -place.keys[1]!.length - 1)}: ${urn}`)].join("\n");
};

const variantAdvice = ({ known, keys, last, message }: Place): Advice => {
  if (!message.startsWith("Must be an object definition")) return {};
  const name = `${last}-${keys[1]!}`;
  const urn = known.partsOf("definition").find((part) => part === `${known.own}:definition:${name}`);
  return urn === undefined ? {} : { fix: `Write ${last}: ${urn}` };
};

const structureAdvice = (place: Place): Advice => {
  const { rule, value, message } = place;
  if (message.startsWith("Must not have ")) return {};
  const own = shown(valueOf(value, "type"));
  const { kind, needs, takes } = STRUCTURES.get(rule)!;
  const has = (field: string): boolean => valueOf(value, field) !== undefined;
  const others = [...STRUCTURES.values()].filter((other) => other.needs.every(has));
  const other = others.length === 1 ? others[0]!.kind : undefined;
  if (other !== undefined && other !== own) return { message: `Must have the type ${other}, because it has ${listed(others[0]!.needs)}`, found: `type: ${own}`, fix: `Write type: ${other} in place of type: ${own}` };
  if (own !== kind) {
    const extra = listed(takes.filter(has));
    return { message: `Must not have ${extra}, because its type is ${own}`, found: `type: ${own}`, fix: `Remove ${extra}` };
  }
  const missing = needs.filter((field) => !has(field));
  return { message: `Must have ${listed(missing)}, because its type is ${kind}`, fix: `Add ${listed(missing)}, as the example does`, example: missing.map((field) => fieldExample(place, field)).join("\n") };
};

const COUNTERPARTS = new Map(["least", "most"].map((side) => [side, new Map([["decimal", "bound"], ["string", "characters"], ["array", "items"], ["map", "entries"]])] as const));

const checkAdvice = (place: Place, kind: string): Advice => {
  const { known, keys, last } = place;
  const check = String(valueOf(known.partOf(last), "check"));
  const part = at(known.file, keys.slice(0, 2));
  const given = valueOf(at(known.file, keys.slice(0, 5)), "value");
  const wanted: Record<string, unknown> = keys[0] === "definitions" ? { value: ownPart(place) } : { input: valueOf(part, "input"), ...(kind === "output" ? { output: given } : {}) };
  const input = urnOfType(valueOf(known.partOf(check), "input"));
  const properties = valueOf(known.partOf(input), "properties");
  const names = namesIn(wanted);
  const hasEach = names.every((name) => valueOf(properties, name) !== undefined);
  const gets = hasEach ? listed(names.map((name) => `${name} as ${urnOfType(valueOf(properties, name))}`)) : shown(properties ?? input);
  return { message: `Must be a rule whose check gets ${listed(names)}, with the types of this place`, found: `${check} gets ${gets}`, fix: `Declare an object with the properties of the example, name ${listed(names)} in its required-properties, and write its URN as the input of ${check}`, example: written({ properties: wanted }, "").join("\n") };
};

const placeAdvice = (place: Place): Advice => {
  const { known, keys, last } = place;
  const kind = String(kindAt(known, keys));
  const places = itemsOf(valueOf(known.partOf(last), "applies-to")).map((each) => String(each));
  const side = String(/-(least|most)-/u.exec(nameOf(last))?.[1]);
  const counterpart = COUNTERPARTS.get(side)?.get(kind);
  const told = { message: `Must be a rule for ${kind}, and this rule is for ${listed(places)}`, found: last };
  if (counterpart !== undefined) {
    const urn = `${CORE}:rule:at-${side}-${counterpart}`;
    return { ...told, fix: `Write ${urn} in place of ${last}`, example: ruleExample(urn, parametersOf(known, urn), Object.values<unknown>(Object(at(known.file, keys)))[0]) };
  }
  if (places.includes(kind)) return checkAdvice(place, kind);
  return { ...told, ...ruleChoice(known, kind, "Use one of the allowed rules, or use this rule at another place") };
};

const NUMBER = /^-?[0-9]+(\.[0-9]+)?$/u;

const numberAdvice = (known: Known, urn: string, name: string, given: unknown): Advice => {
  const number = String(given).replace(/[,_\s]/gu, "");
  return NUMBER.test(number) ? { found: `"${String(given)}"`, fix: `Write ${number} for ${name}, with no quotes` } : { fix: `Write a number for ${name}`, example: ruleExample(urn, parametersOf(known, urn)) };
};

const CHOICES = "Must be one of ";

const argumentAdvice = (place: Place): Advice => {
  const { known, keys, last, value, message } = place;
  const used = keys.findIndex((key) => FULL_URN.test(key));
  const urn = keys[used]!;
  const parameters = parametersOf(known, urn);
  const given = namesIn(at(known.file, keys.slice(0, used + 1)));
  if (message.startsWith("Must not give ")) {
    const missing = parameters.filter((name) => !given.includes(name));
    if (parameters.length === 0) return { fix: "Write none in place of the arguments, as the example does", example: ruleExample(urn, []) };
    if (missing.length === 0) return {};
    return { fix: `Rename ${last} to ${missing[0]!}`, renames: missing[0]! };
  }
  if (message.startsWith("Must give ")) return { example: ruleExample(urn, parameters) };
  if (message.startsWith("Must be a list")) return { found: shown(value), fix: `Write ${last} as a list, with a dash before each item`, example: ruleExample(urn, [last], isRecord(value) ? Object.keys(value) : typeof value === "string" ? value.split(/,\s*/u) : [shown(value)]) };
  const parameter = keys[used + 1]!;
  const properties = /^Must be one of the properties (.*) for the parameter/u.exec(message)?.[1]?.split(", ");
  if (properties !== undefined) return { message: `Must be a property that ${parameter} has`, found: last, allowed: allowedOf(properties), fix: `Rename ${last} to a property that ${parameter} has, or remove it` };
  const absent = /^Must have (.*) for the parameter/u.exec(message)?.[1];
  if (absent !== undefined) return { fix: `Add ${absent} with a value to ${parameter}` };
  if (message.startsWith("Must be a string")) return { found: shown(value), fix: isScalar(value) ? `Write "${String(value)}", with quotes` : `Write one text in place of ${shown(value)}` };
  if (message.startsWith("Must be true or false")) return { fix: `Write true or false in place of ${shown(value)}` };
  if (message.startsWith("Must be a map")) return { fix: `Write ${last} as a map, with one entry on each line`, example: `${last}:\n  <name>: ${shown(value)}` };
  if (message.startsWith("Must be a decimal")) return numberAdvice(known, urn, last, value);
  if (message.endsWith("two times")) {
    const twice = String(itemsOf(value).map((each) => String(each)).find((item, index, items) => items.indexOf(item) !== index));
    return { found: `${twice}, two times`, fix: `Remove one ${twice} from ${last}` };
  }
  return message.includes(CHOICES) ? choiceAdvice(place) : { fix: `Change ${last} so that it keeps the rule that the message names` };
};

const choiceAdvice = ({ value, message }: Place): Advice => {
  const choices = message.split(CHOICES)[1]!.split(", ");
  const given = String(value);
  const word = wordFor(VALUE_WORDS, given);
  const kind = wordFor(TYPE_WORDS, given);
  const wanted = choices.find((choice) => choice === word || choice === kind) ?? closest(given, choices);
  return { message: "Must be one of the allowed values", allowed: allowedOf(choices), fix: wanted === undefined ? `Write one of the allowed values in place of ${given}` : inPlaceOf(wanted, given) };
};

const guardsAdvice = ({ value }: Place): Advice => {
  const outputs = itemsOf(value).flatMap((output) => Object.entries<unknown>(Object(output)).map(([name, fields]) => ({ name, when: String(valueOf(fields, "when")) })));
  const last = outputs.at(-1)!;
  const found = outputs.map(({ name, when }) => `${name} when ${when}`).join(", ");
  if (outputs.length === 1) return { message: "Must have the guard always, because it is the only output", found, fix: `Write when: always for ${last.name}` };
  const loose = outputs.slice(0, -1).filter(({ when }) => !URN.test(when)).map(({ name }) => name);
  const fixes = [...(loose.length === 0 ? [] : [`write the URN of an operation as the guard of ${listed(loose)}`]), ...(last.when === "otherwise" ? [] : [`write when: otherwise for ${last.name}`])].join(", and ");
  return { message: "Must have an operation as the guard of each output but the last, and otherwise as the guard of the last", found, fix: `${fixes.charAt(0).toUpperCase()}${fixes.slice(1)}` };
};

const reservedAdvice = ({ last }: Place): Advice => ({ fix: `Write another name in place of ${last}, such as builder` });

const patternFix = ({ value }: Place): Advice => {
  const pattern = passingPattern(String(value));
  if (pattern !== undefined) return { message: "Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \\d or \\w", fix: `Write ${JSON.stringify(pattern)}` };
  const part = partWithNoForm(String(value));
  return part === undefined ? {} : { message: `Must be an I-Regexp (RFC 9485), which has no ${part}`, fix: `Write the pattern without ${part}, or check that part with a rule of your own` };
};

const CAN_BE_NONE = ["uses", "definitions", "rules", "operations", "lifecycles", "final", "type-parameters"];

const argumentsAdvice = ({ known, keys, last, value }: Place): Advice => {
  const urn = URN.test(last) ? last : String(value);
  const wanted = namesIn(valueOf(known.partOf(urn), "type-parameters"));
  if (isKind(last)) return { fix: `Write only ${last}, with no type arguments` };
  if (wanted.length === 0) return { fix: `Write only ${urn}, with no type arguments` };
  const given = namesIn(value);
  const [missing, extra] = [wanted.filter((name) => !given.includes(name)), given.filter((name) => !wanted.includes(name))];
  const types = Object.fromEntries(wanted.map((name, index) => [name, valueOf(value, name) ?? valueOf(value, String(extra[index])) ?? "string"]));
  const example = written({ [URN.test(last) ? keys.at(-2)! : last]: { [urn]: types } }, "").join("\n");
  return missing.length === 1 && extra.length === 1 ? { fix: `Rename ${extra[0]!} to ${missing[0]!}`, example } : { example };
};

const emptyAdvice = (place: Place): Advice => {
  const { known, keys, last, field } = place;
  const asExample = "Write it in the form of the example";
  if (keys[0] !== "rules" && keys.at(-4) === "rules") return { message: `Must not be empty, because the rule needs ${last}`, fix: asExample, example: ruleExample(keys.at(-2)!, parametersOf(known, keys.at(-2)!)) };
  if (isRuleUse(keys)) return { message: `Must be ${formAt(keys)!.form}`, fix: asExample, example: ruleExample(last, parametersOf(known, last)) };
  if (CAN_BE_NONE.includes(field)) return { message: "Must be none when it is empty", fix: `Write ${last}: none` };
  const form = formAt(keys);
  if (form !== undefined) return { message: `Must be ${form.form}`, fix: asExample, example: exampleFor(form, keys, "") };
  if (keys[0] !== "uses" && URN.test(last)) return { message: "Must be a map that gives each type parameter its type", fix: asExample, ...argumentsAdvice(place) };
  if (!Number.isNaN(Number(last))) return { message: "Must not be empty", fix: "Write a value, or remove it" };
  const example = keys[0] === "uses" ? usesExample(last, known.versionOf(last) ?? "1.0.0") : ((isField(keys) ? FIELD_EXAMPLES.get(last) : undefined) ?? `${last}: string`);
  return { message: `Must not be empty, because ${last} needs a value`, fix: `Write a value for ${last}, as the example does`, example };
};

const blockAdvice = (place: Place): Advice => {
  const { last, value } = place;
  if ([...namesIn(value), ...itemsOf(value)].length === 0) return { found: Array.isArray(value) ? "[]" : "{}", ...emptyAdvice(place) };
  return { message: "Must be written in block style, one entry on each line", fix: "Write each entry on its own line, as the example does", example: written({ [last]: value }, "").join("\n") };
};

const PARAMETER = /\{([^{}]*)\}/gu;

const messageAdvice = ({ known, keys, value }: Place): Advice => {
  const parameters = parametersOf(known, `${known.own}:rule:${keys[1]!}`);
  const named = [...String(value).matchAll(PARAMETER)].map(([, name = ""]) => name).filter((name) => !parameters.includes(name));
  const braces = listed(named.map((name) => `{${name}}`));
  return { message: `Must not name ${braces}, because the rule takes ${parameters.length === 0 ? "no parameters" : `only ${listed(parameters)}`}`, fix: `Write words in place of ${braces}` };
};

const versionAdvice = ({ known, last, value }: Place): Advice => ({ message: `Must be the version of ${last} that is given`, fix: inPlaceOf(String(known.versionOf(last)), String(value)) });

const boundsAdvice = (place: Place): Advice => {
  const bounds = itemsOf(place.value).flatMap((use) => namesIn(use).filter((urn) => /-(least|most)-|-than-/u.test(nameOf(urn))).map((urn) => {
    const given = valueOf(use, urn);
    return { urn, given: isRecord(given) ? Object.values(given)[0] : given };
  }));
  const found = bounds.map(({ urn, given }) => `${nameOf(urn)} ${shown(given)}`).join(", ");
  const wrong = bounds.find(({ given }) => !(given instanceof Decimal));
  if (wrong === undefined) return { found };
  const parameters = parametersOf(place.known, wrong.urn);
  return { message: `Must give a number to ${nameOf(wrong.urn)}`, ...numberAdvice(place.known, wrong.urn, listed(parameters), wrong.given), found };
};

const partAdvice = ({ known, value, last }: Place): Advice => {
  const given = URN.test(last) ? last : String(value);
  const [, namespace, domain, section] = given.split(":");
  const others = SECTIONS.filter((each) => each === section).flatMap((each) => known.partsOf(each)).filter((urn) => urn.startsWith(`urn:${String(namespace)}:${String(domain)}:`) && valueOf(known.partOf(urn), "deprecated") !== true);
  return { allowed: allowedOf(others), fix: `Write the part that replaces ${given}, which the description of the parts tells` };
};

const identifiesAdvice = ({ known, value }: Place): Advice => {
  const [contract] = known.partsOf("definition").flatMap((urn) => (valueOf(known.partOf(urn), "identifier") === undefined || urn.startsWith(`${known.own}:`) ? [] : [urn.replace(/:definition:.*$/u, "")]));
  return { fix: contract === undefined ? "Remove identifies, or add an identifier to a definition of that contract" : inPlaceOf(contract, String(value)) };
};

const namedPart = ({ keys, last }: Place): Advice => (keys[1] === "domain" ? {} : { fix: `Rename ${last}, such as ${last}-value, here and at each place that names it` });

const domainAdvice = ({ known, value }: Place): Advice => {
  const name = `${String(valueOf(valueOf(known.file, "contract"), "namespace"))}-${String(value)}`;
  return { fix: `Write ${name} in place of ${String(value)}, and rename the file to ${name}.contract.yaml` };
};

const ADVICE = new Map<string, (place: Place) => Advice>([
  ["known-part", referenceAdvice],
  ["type-with-structure", structuredAdvice],
  ["right-section", referenceAdvice],
  ["matches-pattern", patternAdvice],
  ["listed-contract", listedAdvice],
  ["known-key", keyAdvice],
  ["required-properties", missingAdvice],
  ["value-fits-type", formAdvice],
  ["one-entry", formAdvice],
  ["structure-of-an-object", structureAdvice],
  ["structure-of-an-array", structureAdvice],
  ["structure-of-a-map", structureAdvice],
  ["structure-of-a-union", structureAdvice],
  ["listed-place", placeAdvice],
  ["at-least-entries", entriesAdvice],
  ["distinct-items", ({ value }) => ({ fix: `Remove one ${shown(value)} from the list` })],
  ["bounds-in-order", boundsAdvice],
  ["one-bound-per-side", boundsAdvice],
  ["deprecated-part", partAdvice],
  ["identified-contract", identifiesAdvice],
  ["free-generated-name", namedPart],
  ["free-domain-name", domainAdvice],
  ["loaded-contract", ({ last }) => ({ fix: `Add the file ${nameOf(last)}.contract.yaml, which holds ${last}, to the paths of the command` })],
  ["acyclic-uses", ({ last }) => ({ fix: `Remove ${last} from uses, and move the parts that both contracts need to a third contract` })],
  ["parse-rule-in-core", ({ keys }) => ({ fix: "Write the URN of an operation as check, and the kinds of the values as applies-to", example: `check: urn:acme:shop:operation:${keys[1]!}-check\napplies-to:\n  - object` })],
  ["tagged-variants", variantAdvice],
  ["rule-arguments", argumentAdvice],
  ["one-of-choices", choiceAdvice],
  ["guards-in-order", guardsAdvice],
  ["not-reserved", reservedAdvice],
  ["free-key", reservedAdvice],
  ["i-regexp-pattern", patternFix],
  ["block-style", blockAdvice],
  ["message-parameters", messageAdvice],
  ["type-arguments-match", argumentsAdvice],
  ["pinned-version", versionAdvice],
  ["string-keys", ({ value }) => ({ fix: `Write string in place of ${shown(value)}, and write each key as a text` })],
]);

const QUIET = ["acyclic-uses", "known-key", "required-properties", "block-style", "loaded-contract"];
const FORBIDDEN_KEY = "Must not use the key ";

export const advised = (problem: ProblemWithoutSeverity, known: Known): AdvisedProblem => {
  const keys = problem.path.split("/").slice(1);
  const value = at(known.file, keys);
  const rule = nameOf(problem.rule);
  const { found, message } = problem;
  const last = String(keys.at(-1));
  if (message.startsWith(FORBIDDEN_KEY)) return { ...problem, fix: `Write another key in place of ${last}, such as builder` };
  const isTold = message.includes("lowercase words");
  const shownValue = isScalar(value) && value !== NONE && !QUIET.includes(rule) && !message.startsWith("Key ") ? { found: shown(value) } : {};
  const own = isTold ? {} : ADVICE.get(rule)?.({ known, keys, last, field: isField(keys) ? last : "", value, rule, message });
  return { ...problem, ...shownValue, ...own, ...(found === undefined ? {} : { found }) };
};

const parentOf = (path: string): string => path.slice(0, path.lastIndexOf("/"));

export const withoutFollowOns = <Found extends AdvisedProblem & { fix: string }>(problems: Found[], rulesOf: (problem: Found) => string): Omit<Found, "renames">[] => {
  const own = (rule: string): string => `${CONTRACT_CHECKING_URN}:rule:${rule}`;
  const pathsOf = (rule: string): Set<string> => new Set(problems.flatMap((problem) => (problem.rule === rule ? [problem.path] : [])));
  const renamed = new Set(problems.flatMap(({ path, renames }) => (renames === undefined ? [] : [`${parentOf(path)}/${renames}`, `${parentOf(path)} ${renames}`])));
  const [unnamed, unanswered] = [pathsOf(own("named-contract")), pathsOf(own("rule-check-gives-boolean"))];
  const [unchecked, misgiven] = [pathsOf(own("parse-rule-in-core")), [...pathsOf(own("rule-arguments"))]];
  const [misnamed, keyed] = [pathsOf(own("domain-matches-file")), new Set(problems.flatMap(({ path, message }) => (message.startsWith("Must be the URN of a contract") ? [path] : [])))];
  const unclear = problems.some(({ rule }) => !["named-contract", "loaded-contract", "listed-contract"].some((name) => rule === own(name)));
  const unsettled = problems.some(({ path }) => /^\/(?:definitions|operations)\//u.test(path));
  const broken = new Set(problems.map(({ path }) => /^\/operations\/([^/]+)\/(?:input|outputs\/0\/[^/]+\/value)(?:\/|$)/u.exec(path)?.[1]));
  const told = new Set<string>();
  return problems.flatMap((problem, index) => {
    const found = { ...problem };
    delete found.renames;
    const { rule, path, message } = found;
    const key = `${path} ${found.fix}`;
    const isFollowOn =
      renamed.has(path) ||
      renamed.has(`${path} ${String(/^Must give ([^,]+),/u.exec(message)?.[1])}`) ||
      (rule === own("loaded-contract") && unnamed.has(path)) ||
      (rule === own("listed-place") && (unanswered.has(rulesOf(problems[index]!)) || unchecked.has(parentOf(rulesOf(problems[index]!))))) ||
      (rule !== own("domain-matches-file") && misnamed.has(path)) ||
      (keyed.has(path) && !message.startsWith("Must be the URN of a contract")) ||
      (rule === own("satisfiable-definition") && misgiven.some((given) => given.startsWith(`${path}/`))) ||
      (rule === own("named-contract") && unclear) ||
      (LIFECYCLE_RULES.some((name) => rule === own(name)) && unsettled) ||
      (["rule-check-gives-boolean", "condition-fits-operation"].some((name) => rule === own(name)) && [nameOf(String(found.found)), path.split("/")[2]!].some((name) => broken.has(name))) ||
      (rule === own("listed-contract") && told.has(message)) ||
      (rule.startsWith(own("structure-of-")) && told.has(key));
    told.add(message).add(key);
    return isFollowOn ? [] : [found];
  });
};
