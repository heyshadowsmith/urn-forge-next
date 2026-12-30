import { Decimal, valueOf } from "../contracts/runtime.ts";
import { closest, nearestTold } from "./closest.ts";
import { listed, nameFor } from "./explain.ts";
import { formAt } from "./forms.ts";
import { LIFECYCLE_RULES } from "./lifecycles.ts";
import { partWithNoForm, passingPattern } from "./patterns.ts";
import { CONTRACT_CHECKING_URN, isRecord, NONE, type ProblemWithoutSeverity } from "./problem.ts";
import { DEFINED_KINDS, KEY_WORDS, PLAIN_KINDS, RULE_WORDS, sectionAt, STRUCTURES, TEXT_FORMATS, TYPE_WORDS, VALUE_WORDS, wordFor } from "./vocabulary.ts";

const SECTIONS = ["definition", "rule", "operation"] as const;

export type Section = (typeof SECTIONS)[number];

export interface ToldProblem extends ProblemWithoutSeverity {
  renames?: string | undefined;
}

export interface Known {
  file: unknown;
  own: string;
  contracts: string[];
  partsOf: (section: Section) => string[];
  partOf: (urn: string) => unknown;
  versionOf: (contract: string) => unknown;
}

type Told = Partial<Omit<ToldProblem, "path" | "rule">>;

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
const allowedOf = (names: string[]): { allowed?: string } => (names.length === 0 ? {} : { allowed: names.join(", ") });

const at = (file: unknown, keys: string[]): unknown => keys.reduce<unknown>((holder, key) => (Array.isArray(holder) ? holder[Number(key)] : valueOf(holder, key)), file);

const isScalar = (value: unknown): boolean => ["string", "boolean"].includes(typeof value) || value instanceof Decimal || value === null;

const shown = (value: unknown): string => {
  if (Array.isArray(value)) return "a list";
  if (isRecord(value)) return `a map with ${listed(namesIn(value))}`;
  const text = value === null ? "nothing" : String(value);
  return text.length > MOST ? `${text.slice(0, MOST)}...` : text;
};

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

const kindAt = (known: Known, keys: string[]): unknown => {
  if (keys[0] === "operations") return keys[2] === "outputs" ? "output" : "operation";
  const kind = known.partsOf("definition").reduce<unknown>((type) => (isKind(type) ? type : valueOf(known.partOf(urnOfType(type)), "type")), at(known.file, [...keys.slice(0, 2), "type"]));
  return isKind(kind) ? kind : undefined;
};

const isKind = (type: unknown): boolean => [...PLAIN_KINDS, ...DEFINED_KINDS].includes(String(type));

const isField = ({ length, 0: section }: string[]): boolean => [1, 3, 6].includes(length) || section === "contract";

const isRuleUse = (keys: string[]): boolean => keys[0] !== "rules" && keys.at(-3) === "rules";

const ownPart = ({ known, keys }: Place): string => `${known.own}:${keys[0]!.slice(0, -1)}:${keys[1]!}`;

const nearestRule = ({ partsOf }: Known, given: string): string | undefined => {
  const word = wordFor(RULE_WORDS, nameOf(given));
  if (word !== undefined) return `${CORE}:rule:${word}`;
  if (WHOLE.test(nameOf(given))) return `${CORE}:rule:at-most-fraction-digits`;
  if (wordFor(TEXT_FORMATS, nameOf(given).replace(/^is-/u, "")) !== undefined) return `${CORE}:rule:standard-format`;
  return nearestPart(given, partsOf("rule").filter((urn) => !PARSE_RULES.includes(nameOf(urn))));
};

const ruleTold = ({ known, keys }: Place, given: string): Told => {
  const nearest = nearestRule(known, given);
  const message = "Must be the URN of a rule that exists";
  return { message, found: given, ...(nearest === undefined ? allowedOf(rulesFor(known, kindAt(known, keys))) : { nearest }) };
};

const operationTold = (place: Place): Told => {
  const { known, value, field, keys } = place;
  const urns = known.partsOf("operation").filter((urn) => urn !== ownPart(place));
  const ofRule = `${known.own}:operation:${keys[1]!}-check`;
  const nearest = nearestPart(String(value), urns) ?? urns.find((urn) => urn === ofRule);
  const message = field === "when" ? "Must be always, otherwise or the URN of an operation that exists" : "Must be the URN of an operation that exists";
  if (nearest !== undefined) return { message, nearest };
  const inputs = (urn: string): string => JSON.stringify(valueOf(known.partOf(urn), "input"));
  return { message, ...allowedOf(field === "when" ? ["always", "otherwise", ...urns.filter((urn) => inputs(urn) === inputs(ownPart(place)))] : []) };
};

const WHOLE = /^(?:big)?int(?:eger)?$|^long$|^whole-?number$/iu;

const LIBRARY = new Map([
  ["array", `${CORE}:definition:list-of`],
  ["map", `${CORE}:definition:map-of`],
]);

const typeTold = (place: Place): Told => {
  const { known, keys, last, field, value } = place;
  const given = typeof value === "string" ? value : last;
  if (given === NONE) return { message: "Must be a type, and none is not one", found: NONE };
  const urns = known.partsOf("definition").filter((urn) => urn !== ownPart(place));
  const own = urns.filter((urn) => urn.startsWith(`${known.own}:`));
  const parameters = namesIn(at(known.file, [...keys.slice(0, 2), "type-parameters"]));
  const kinds = field === "type" ? [...PLAIN_KINDS, ...DEFINED_KINDS] : PLAIN_KINDS;
  const message = "Must be a type that exists";
  const exact = urns.find((urn) => nameOf(urn) === nameOf(given));
  const word = exact === undefined ? (wordFor(TYPE_WORDS, given) ?? closest(given, [...PLAIN_KINDS, ...DEFINED_KINDS, ...parameters])) : undefined;
  if (word !== undefined && !kinds.includes(word) && !parameters.includes(word)) {
    const generic = LIBRARY.get(word);
    return { message, nearest: generic ?? `a definition with the type ${word}` };
  }
  const nearest = word ?? exact ?? nearestPart(given, urns);
  return nearest === undefined ? { message, ...allowedOf([...kinds, ...parameters, ...own]) } : { message, nearest };
};

const referenceTold = (place: Place): Told => {
  const { known, keys, last, field, value } = place;
  if (keys[0] === "lifecycles") return lifecycleTold(place);
  const given = isRuleUse(keys) ? last : String(value);
  const name = nameFor(nameOf(given)) ?? "order-line";
  if (name !== nameOf(given) && known.partOf(given) !== undefined) return { message: `Must end with lowercase words joined by hyphens, such as ${name}` };
  if (isRuleUse(keys)) return ruleTold(place, last);
  return field === "check" || field === "when" ? operationTold(place) : typeTold(place);
};

const lifecycleTold = ({ known, last, value }: Place): Told => {
  const [given, section] = last === "subject" ? [String(value), "definition" as const] : [last, "operation" as const];
  const urns = known.partsOf(section).filter((urn) => urn.startsWith(`${known.own}:`));
  const message = section === "definition" ? "Must be the URN of a definition that exists" : "Must be the URN of an operation of this contract";
  const nearest = nearestPart(given, urns);
  return { message, found: given, ...(nearest === undefined ? allowedOf(urns) : { nearest }) };
};

const REFERENCES = ["check", "when", "input", "items", "keys", "values", "value", "type"];

const patternTold = (place: Place): Told => {
  const { keys, last, field, message, known } = place;
  const isReference = keys[0] === "lifecycles" || isRuleUse(keys) || REFERENCES.includes(last) || ["properties", "variants"].includes(keys.at(-2)!);
  if (isReference) return referenceTold(place);
  if (message.startsWith("Key ")) return { message: "Must be the URN of a contract", found: last };
  const version = known.versionOf(last);
  if (version !== undefined) return { message: `Must be the version of ${last} that is given, ${String(version)}` };
  if (field === "version" || keys[0] === "uses") return { message: "Must be a version of three numbers joined by points, such as 1.0.0" };
  if (field === "identifies") return { message: "Must be the URN of a contract" };
  return { message: "Must be the URN of a part" };
};

const GONE = new Map([
  ["optional", "a property is optional until the rule required-properties names it"],
  ["nullable", "a property is optional until the rule required-properties names it"],
  ["required", "the rule required-properties names the required properties"],
]);

const keyTold = ({ known, keys, last }: Place): Told => {
  const parent = keys.slice(0, -1);
  const { name, keys: allowed } = sectionAt(parent);
  const holder = at(known.file, parent);
  const gone = GONE.get(last);
  if (last === "body") return { message: "Must not have a body, because a contract holds no implementation" };
  if (gone !== undefined) return { message: `Must not be here, because ${gone}` };
  const missing = allowed.filter((key) => valueOf(holder, key) === undefined);
  const message = `Must not be here, because ${name} has no key ${last}`;
  const word = wordFor(KEY_WORDS, last);
  const nearest = missing.find((key) => key === word) ?? closest(last, missing);
  if (nearest !== undefined) return { message, nearest, renames: nearest };
  const rule = parent[0] === "definitions" ? wordFor(RULE_WORDS, last) : undefined;
  return rule === undefined ? { message, ...allowedOf(allowed) } : { message, nearest: `the rule ${CORE}:rule:${rule}` };
};

const entriesTold = ({ value, message }: Place): Told => ({ message: message.replace("entries", "variants"), found: `only ${listed(namesIn(value))}` });

const listedTold = ({ known, message }: Place): Told => {
  const contract = /urn:[^ ]+/u.exec(message)![0];
  const version = known.versionOf(contract);
  if (version !== undefined) return { message: `Must list ${contract} in uses with its version, ${String(version)}` };
  const near = closest(nameOf(contract), known.contracts.map(nameOf));
  const nearest = known.contracts.find((urn) => nameOf(urn) === near);
  return nearest === undefined ? {} : { message: `Must be a contract that exists, and ${contract} is not one`, nearest };
};

const missingTold = ({ last, keys }: Place): Told => ({ message: `Must have ${last}, because ${sectionAt(keys.slice(0, -1)).name} needs it` });

const oneTypeTold = ({ known, keys }: Place): Told => {
  const given = keys.at(-1)!;
  const nearest = nearestPart(given, known.partsOf("definition").filter((urn) => namesIn(valueOf(known.partOf(urn), "type-parameters")).length > 0));
  if (nearest !== undefined) return { message: "Must be the URN of a definition with its type arguments", found: given, nearest };
  return { message: "Must be one type, and not a map with other names", found: `a map with ${listed(namesIn(at(known.file, keys.slice(0, -1))))}` };
};

const formTold = (place: Place): Told => {
  const { keys, value, last, field, known, message } = place;
  if (value === undefined) return {};
  if (message.startsWith("Must not have type arguments")) return oneTypeTold(place);
  if (last === "values" && Array.isArray(value) && value.every(isScalar)) return { message: "Must be the type of the values of a map, and not a list of choices", found: "a list" };
  if (value === null && ["description", "intent"].includes(field)) return { message: `Must not be empty, because ${field} needs a value` };
  const form = formAt(keys);
  if (form === undefined) return { found: shown(value) };
  if (keys.at(-2) === "rules" && typeof value === "string" && FULL_URN.test(value)) {
    const loaded = known.versionOf(value.split(":rule:")[0]!) !== undefined || value.startsWith(`${known.own}:`);
    if (loaded && known.partOf(value) === undefined) return ruleTold(place, value);
  }
  return { message: `Must be ${form}`, found: shown(value) };
};

const variantTold = ({ known, keys, last, message }: Place): Told => {
  if (!message.startsWith("Must be an object definition")) return {};
  const nearest = known.partsOf("definition").find((part) => part === `${known.own}:definition:${last}-${keys[1]!}`);
  return nearestTold(nearest);
};

const structureTold = ({ rule, value, message }: Place): Told => {
  if (message.startsWith("Must not have ")) return {};
  const own = shown(valueOf(value, "type"));
  const { kind, needs, takes } = STRUCTURES.get(rule)!;
  const has = (field: string): boolean => valueOf(value, field) !== undefined;
  const [other, ...others] = [...STRUCTURES.values()].filter((each) => each.needs.every(has));
  if (other !== undefined && others.length === 0 && other.kind !== own) return { message: `Must have the type ${other.kind}, because it has ${listed(other.needs)}`, found: `type: ${own}` };
  if (own !== kind) return { message: `Must not have ${listed(takes.filter(has))}, because its type is ${own}`, found: `type: ${own}` };
  return { message: `Must have ${listed(needs.filter((field) => !has(field)))}, because its type is ${kind}` };
};

const COUNTERPARTS = new Map(["least", "most"].map((side) => [side, new Map([["decimal", "bound"], ["string", "characters"], ["array", "items"], ["map", "entries"]])] as const));

const checkTold = ({ known, keys, last }: Place, kind: string): Told => {
  const check = String(valueOf(known.partOf(last), "check"));
  const names = keys[0] === "definitions" ? ["value"] : ["input", ...(kind === "output" ? ["output"] : [])];
  const input = urnOfType(valueOf(known.partOf(check), "input"));
  const properties = valueOf(known.partOf(input), "properties");
  const hasEach = names.every((name) => valueOf(properties, name) !== undefined);
  const gets = hasEach ? listed(names.map((name) => `${name} as ${urnOfType(valueOf(properties, name))}`)) : shown(properties ?? input);
  return { message: `Must be a rule whose check gets ${listed(names)}, with the types of this place`, found: `${check} gets ${gets}` };
};

const placeTold = (place: Place): Told => {
  const { known, keys, last } = place;
  const kind = String(kindAt(known, keys));
  const places = itemsOf(valueOf(known.partOf(last), "applies-to")).map((each) => String(each));
  if (places.includes(kind)) return checkTold(place, kind);
  const side = String(/-(least|most)-/u.exec(nameOf(last))?.[1]);
  const counterpart = COUNTERPARTS.get(side)?.get(kind);
  const told = { message: `Must be a rule for ${kind}, and this rule is for ${listed(places)}`, found: last };
  return { ...told, ...(counterpart === undefined ? allowedOf(rulesFor(known, kind)) : { nearest: `${CORE}:rule:at-${side}-${counterpart}` }) };
};

const CHOICES = "Must be one of ";

const argumentTold = (place: Place): Told => {
  const { known, keys, last, value, message } = place;
  const used = keys.findIndex((key) => FULL_URN.test(key));
  if (message.startsWith("Must not give ")) {
    const given = namesIn(at(known.file, keys.slice(0, used + 1)));
    const [missing] = parametersOf(known, keys[used]!).filter((name) => !given.includes(name));
    return { found: last, renames: missing };
  }
  const parameter = keys[used + 1]!;
  const properties = /^Must be one of the properties (.*) for the parameter/u.exec(message)?.[1]?.split(", ");
  if (properties !== undefined) return { message: `Must be a property that ${parameter} has`, found: last, ...allowedOf(properties) };
  if (["Must be a list", "Must be a string", "Must be a map", "Must be true or false"].some((start) => message.startsWith(start))) return { found: shown(value) };
  if (message.startsWith("Must be a decimal")) return { found: typeof value === "string" ? `"${value}"` : shown(value) };
  if (message.endsWith("two times")) return { found: `${String(itemsOf(value).map((each) => String(each)).find((item, index, items) => items.indexOf(item) !== index))}, two times` };
  return message.includes(CHOICES) ? choiceTold(place) : {};
};

const choiceTold = ({ value, message }: Place): Told => {
  const choices = message.split(CHOICES)[1]!.split(", ");
  const given = String(value);
  const word = wordFor(VALUE_WORDS, given);
  const kind = wordFor(TYPE_WORDS, given);
  const nearest = choices.find((choice) => choice === word || choice === kind) ?? closest(given, choices);
  return { message: "Must be one of the allowed values", ...allowedOf(choices), ...nearestTold(nearest) };
};

const guardsTold = ({ value }: Place): Told => {
  const outputs = itemsOf(value).flatMap((output) => Object.entries<unknown>(Object(output)).map(([name, fields]) => `${name} when ${String(valueOf(fields, "when"))}`));
  const message = outputs.length === 1 ? "Must have the guard always, because it is the only output" : "Must have an operation as the guard of each output but the last, and otherwise as the guard of the last";
  return { message, found: outputs.join(", ") };
};

const patternRead = ({ value }: Place): Told => {
  const nearest = passingPattern(String(value));
  if (nearest !== undefined) return { message: "Must be an I-Regexp (RFC 9485), which matches the whole text and has no ^, $, \\d or \\w", nearest };
  const part = partWithNoForm(String(value));
  return part === undefined ? {} : { message: `Must be an I-Regexp (RFC 9485), which has no ${part}` };
};

const CAN_BE_NONE = ["uses", "definitions", "rules", "operations", "lifecycles", "final", "type-parameters"];

const emptyTold = ({ keys, last, field }: Place): Told => {
  if (keys[0] !== "rules" && keys.at(-4) === "rules") return { message: `Must not be empty, because the rule needs ${last}` };
  if (CAN_BE_NONE.includes(field)) return { message: "Must be none when it is empty" };
  const form = formAt(keys);
  if (form !== undefined) return { message: `Must be ${form}` };
  if (keys[0] !== "uses" && URN.test(last)) return { message: "Must be a map that gives each type parameter its type" };
  return { message: Number.isNaN(Number(last)) ? `Must not be empty, because ${last} needs a value` : "Must not be empty" };
};

const blockTold = (place: Place): Told => {
  const { value } = place;
  if ([...namesIn(value), ...itemsOf(value)].length > 0) return { message: "Must be written in block style, one entry on each line" };
  return { found: Array.isArray(value) ? "[]" : "{}", ...emptyTold(place) };
};

const PARAMETER = /\{([^{}]*)\}/gu;

const messageTold = ({ known, keys, value }: Place): Told => {
  const parameters = parametersOf(known, `${known.own}:rule:${keys[1]!}`);
  const named = [...String(value).matchAll(PARAMETER)].map(([, name = ""]) => name).filter((name) => !parameters.includes(name));
  return { message: `Must not name ${listed(named.map((name) => `{${name}}`))}, because the rule takes ${parameters.length === 0 ? "no parameters" : `only ${listed(parameters)}`}` };
};

const boundsTold = ({ value }: Place): Told => {
  const bounds = itemsOf(value).flatMap((use) => namesIn(use).filter((urn) => /-(least|most)-|-than-/u.test(nameOf(urn))).map((urn) => {
    const given = valueOf(use, urn);
    return { urn, given: isRecord(given) ? Object.values(given)[0] : given };
  }));
  const found = bounds.map(({ urn, given }) => `${nameOf(urn)} ${shown(given)}`).join(", ");
  const wrong = bounds.find(({ given }) => !(given instanceof Decimal));
  return wrong === undefined ? { found } : { message: `Must give a number to ${nameOf(wrong.urn)}`, found };
};

const partTold = ({ known, value, last }: Place): Told => {
  const [, namespace, domain, section] = (URN.test(last) ? last : String(value)).split(":");
  const others = SECTIONS.filter((each) => each === section).flatMap((each) => known.partsOf(each));
  return allowedOf(others.filter((urn) => urn.startsWith(`urn:${String(namespace)}:${String(domain)}:`) && valueOf(known.partOf(urn), "deprecated") !== true));
};

const TOLD = new Map<string, (place: Place) => Told>([
  ["known-part", referenceTold],
  ["right-section", referenceTold],
  ["matches-pattern", patternTold],
  ["listed-contract", listedTold],
  ["known-key", keyTold],
  ["required-properties", missingTold],
  ["value-fits-type", formTold],
  ["one-entry", formTold],
  ["structure-of-an-object", structureTold],
  ["structure-of-an-array", structureTold],
  ["structure-of-a-map", structureTold],
  ["structure-of-a-union", structureTold],
  ["listed-place", placeTold],
  ["at-least-entries", entriesTold],
  ["bounds-in-order", boundsTold],
  ["one-bound-per-side", boundsTold],
  ["deprecated-part", partTold],
  ["tagged-variants", variantTold],
  ["rule-arguments", argumentTold],
  ["one-of-choices", choiceTold],
  ["guards-in-order", guardsTold],
  ["i-regexp-pattern", patternRead],
  ["block-style", blockTold],
  ["message-parameters", messageTold],
]);

const QUIET = ["acyclic-uses", "known-key", "required-properties", "block-style", "loaded-contract"];
const FORBIDDEN_KEY = "Must not use the key ";

export const withFacts = (problem: ProblemWithoutSeverity, known: Known): ToldProblem => {
  const keys = problem.path.split("/").slice(1);
  const value = at(known.file, keys);
  const rule = nameOf(problem.rule);
  const { found, message } = problem;
  if (message.startsWith(FORBIDDEN_KEY)) return problem;
  const shownValue = isScalar(value) && value !== NONE && !QUIET.includes(rule) && !message.startsWith("Key ") ? { found: shown(value) } : {};
  const last = String(keys.at(-1));
  const own = message.includes("lowercase words") ? {} : TOLD.get(rule)?.({ known, keys, last, field: isField(keys) ? last : "", value, rule, message });
  return { ...problem, ...shownValue, ...own, ...(found === undefined ? {} : { found }) };
};

const parentOf = (path: string): string => path.slice(0, path.lastIndexOf("/"));

export const withoutFollowOns = <Found extends ToldProblem>(problems: Found[], rulesOf: (problem: Found) => string): Omit<Found, "renames">[] => {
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
    const key = `${path} ${message}`;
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
      told.has(key);
    told.add(message).add(key);
    return isFollowOn ? [] : [found];
  });
};
