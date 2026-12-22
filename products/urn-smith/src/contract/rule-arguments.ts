import { freeKeyCheck, freeKeyRule } from "../contracts/contract-checking.generated.ts";
import { fill, valueOf } from "../contracts/runtime.ts";
import { NONE, isRecord, CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { createTypes, entries, type FindPart, keys, kindsOf, type InferredType, UNKNOWN } from "./types.ts";

const MESSAGES = new Map([
  ["rule-arguments", "Must give each parameter that the check of the rule needs, with a value of its type, and no other"],
  ["listed-place", "Must use the rule only at a place that its applies-to lists and that its check can read"],
] as const);

const ONE_OF_CHOICES = "urn:urn-smith:core:rule:one-of-choices";

interface Place {
  at: string;
  name: string;
  reserved: Record<string, InferredType>;
  uses: unknown;
}

export const checkRuleArguments = (own: string, file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const problems: ProblemWithoutSeverity[] = [];
  const reported = new Set<string>();
  const report = (path: string, rule: Parameters<typeof MESSAGES.get>[0]): void => {
    if (reported.has(`${path} ${rule}`)) return;
    reported.add(`${path} ${rule}`);
    problems.push({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message: MESSAGES.get(rule) ?? "" });
  };
  const types = createTypes(find);
  const { reset, variable, prune, typeOf, members, required, kindOf, unify, literal } = types;

  const rigid = (parameters: unknown): Record<string, InferredType> => Object.fromEntries(entries(parameters).map(([name, kinds]) => [name, { k: "param", name, kinds: kindsOf(kinds) } as InferredType]));

  const checkUse = (place: Place, index: number, use: unknown): void => {
    for (const [urn, given] of entries(use)) {
      const at = `${place.at}/rules/${index}/${urn}`;
      const rule = find(urn);
      const declared = valueOf(rule, "check");
      if (declared === "none") {
        report(at, "listed-place");
        continue;
      }
      const check = typeof declared === "string" ? find(declared) : undefined;
      if (rule === undefined || check === undefined) continue;
      const places = valueOf(rule, "applies-to");
      const appliesTo = Array.isArray(places) ? places.map((item) => String(item)) : [];
      if (place.name !== "" && !appliesTo.includes(place.name)) report(at, "listed-place");
      reset();
      const vars = Object.fromEntries(entries(valueOf(check, "type-parameters")).map(([name, kinds]) => [name, variable(kindsOf(kinds))]));
      const input = prune(typeOf(valueOf(check, "input"), vars));
      if (input.k !== "def" || input.kind !== "object") continue;
      const properties = members(input, "properties");
      const fits = Object.entries(place.reserved).every(([name, type]) => {
        const wanted = properties.get(name);
        return wanted !== undefined && unify(wanted, type);
      });
      if (!fits) {
        report(at, "listed-place");
        continue;
      }
      const args = given === NONE ? {} : given;
      if (!isRecord(args)) continue;
      const choices = urn === ONE_OF_CHOICES ? valueOf(args, "choices") : undefined;
      (Array.isArray(choices) ? choices : []).forEach((choice, position) => {
        if (typeof choice === "string" && !freeKeyCheck({ value: choice })) problems.push({ path: `${at}/choices/${position}`, rule: freeKeyRule.urn, message: fill(freeKeyRule.message, {}) });
      });
      const parameters = [...properties.keys()].filter((name) => !(name in place.reserved));
      for (const [name, value] of Object.entries(args)) {
        const wanted = properties.get(name);
        if (wanted === undefined || !parameters.includes(name)) report(`${at}/${name}`, "rule-arguments");
        else for (const mismatch of literal(wanted, value, `${at}/${name}`)) report(mismatch.path, "rule-arguments");
      }
      if (required(input).some((name) => parameters.includes(name) && !(name in args))) report(at, "rule-arguments");
    }
  };

  const checkPlace = (place: Place): void => {
    (Array.isArray(place.uses) ? place.uses : []).forEach((use, index) => checkUse(place, index, use));
  };

  for (const [name, definition] of entries(valueOf(file, "definitions"))) {
    if (!isRecord(definition)) continue;
    const scope = rigid(valueOf(definition, "type-parameters"));
    const urn = `${own}:definition:${name}`;
    const parameters = keys(valueOf(definition, "type-parameters"));
    const value = prune(typeOf(parameters.length === 0 ? urn : { [urn]: Object.fromEntries(parameters.map((parameter) => [parameter, parameter])) }, scope));
    checkPlace({ at: `/definitions/${name}`, name: value.k === "unknown" || value.k === "param" ? "" : kindOf(value), reserved: { value }, uses: valueOf(definition, "rules") });
  }

  for (const [name, operation] of entries(valueOf(file, "operations"))) {
    if (!isRecord(operation)) continue;
    const scope = rigid(valueOf(operation, "type-parameters"));
    const input = typeOf(valueOf(operation, "input"), scope);
    const at = `/operations/${name}`;
    checkPlace({ at, name: "operation", reserved: { input }, uses: valueOf(operation, "rules") });
    const outputs = valueOf(operation, "outputs");
    (Array.isArray(outputs) ? outputs : []).forEach((output, index) => {
      for (const [outputName, fields] of entries(output)) {
        if (!isRecord(fields)) continue;
        const value = valueOf(fields, "value");
        const output = value === NONE ? UNKNOWN : typeOf(value, scope);
        checkPlace({ at: `${at}/outputs/${index}/${outputName}`, name: "output", reserved: { input, output }, uses: valueOf(fields, "rules") });
      }
    });
  }
  return problems;
};

const RESERVED = new Map([
  ["operation", ["input"]],
  ["output", ["input", "output"]],
]);
const PARAMETER = /\{([^{}]*)\}/gu;

export const checkMessageParameters = (file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const { typeOf, prune, members, variable } = createTypes(find);
  return entries(valueOf(file, "rules")).flatMap(([name, rule]) => {
    const declared = valueOf(rule, "check");
    if (!isRecord(rule) || typeof declared !== "string") return [];
    const check = find(declared);
    if (check === undefined) return [];
    const vars = Object.fromEntries(entries(valueOf(check, "type-parameters")).map(([parameter, kinds]) => [parameter, variable(kindsOf(kinds))]));
    const input = prune(typeOf(valueOf(check, "input"), vars));
    if (input.k !== "def" || input.kind !== "object") return [];
    const appliesTo = valueOf(rule, "applies-to");
    const places = Array.isArray(appliesTo) ? appliesTo.map((item) => String(item)) : [];
    const reserved = places.flatMap((place) => RESERVED.get(place) ?? ["value"]);
    const parameters = [...members(input, "properties").keys()].filter((parameter) => !reserved.includes(parameter));
    return ["failure-message", "fix"].flatMap((field) => {
      const text = valueOf(rule, field);
      const named = typeof text === "string" ? [...text.matchAll(PARAMETER)].map(([, parameter = ""]) => parameter) : [];
      return named.every((parameter) => parameters.includes(parameter))
        ? []
        : [{ path: `/rules/${name}/${field}`, rule: `${CONTRACT_CHECKING_URN}:rule:message-parameters`, message: "Must name in braces only parameters of the rule" }];
    });
  });
};
