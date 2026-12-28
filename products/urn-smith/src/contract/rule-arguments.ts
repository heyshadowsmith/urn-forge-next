import { freeKeyCheck, freeKeyRule } from "../contracts/contract-checking.generated.ts";
import { define, parse, ruleCheck, string, valueOf } from "../contracts/runtime.ts";
import { NONE, CONTRACT_CHECKING_URN, type ProblemWithoutSeverity } from "./problem.ts";
import { brokenRules } from "./argument-rules.ts";
import { listed } from "./explain.ts";
import { isAllowedPattern } from "./patterns.ts";
import { chainOf, closed } from "./chain.ts";
import { createTypes, entries, type FindPart, keys, matches, requiredOf, type Scope, scopeOf } from "./types.ts";

const MESSAGES = new Map([
  ["listed-place", "Must use the rule only at a place that its applies-to lists and that its check can read"],
  ["i-regexp-pattern", "Must be an I-Regexp (RFC 9485) with at most 2000 steps"],
] as const);

const KINDS_OF_ONE_VALUE = ["string", "decimal", "boolean", "array", "map", "union"];
const REGEX = "urn:urn-smith:core:definition:regex";
const ONE_OF_CHOICES = "urn:urn-smith:core:rule:one-of-choices";
const FreeTextSchema = define<string>(freeKeyRule.urn, string(), ruleCheck(freeKeyRule, freeKeyCheck, {}));

interface Place {
  at: string;
  kinds: string[];
  reserved: Scope;
  uses: unknown;
}

export const checkRuleArguments = (own: string, file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const { typeOf, definition, members, mismatches } = createTypes(find);
  const problem = (path: string, rule: Parameters<typeof MESSAGES.get>[0]): ProblemWithoutSeverity => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:${rule}`, message: MESSAGES.get(rule)! });

  const checkUse = ({ kinds, reserved }: Place, urn: string, given: unknown, at: string): ProblemWithoutSeverity[] => {
    const rule = find(urn);
    const declared = valueOf(rule, "check");
    if (declared === NONE) return [problem(at, "listed-place")];
    const check = find(String(declared));
    const input = typeOf(valueOf(check, "input"), scopeOf(check, "variable"));
    if (input.kind !== "object") return KINDS_OF_ONE_VALUE.includes(input.kind) ? [problem(at, "listed-place")] : [];
    const properties = members(input, "properties");
    const bound: Scope = new Map();
    const places = Object.values<unknown>(Object(valueOf(rule, "applies-to")));
    const fits = [...reserved].every(([name, type]) => properties.has(name) && matches(properties.get(name)!, type, bound));
    const misplaced = fits && kinds.every((kind) => places.includes(kind)) ? [] : [problem(at, "listed-place")];
    if (!fits) return misplaced;
    const parameters = new Map([...properties].filter(([name]) => !reserved.has(name)));
    const declaredTypes = valueOf(find(input.name), "properties");
    const shape = chainOf(find, valueOf(check, "input"));
    const missing = listed(requiredOf(find(input.name)).filter((name) => parameters.has(name) && !keys(given).includes(name)));
    const takes = parameters.size === 0 ? "no parameters" : `only ${listed([...parameters.keys()])}`;
    const refused = (path: string, message: string, fix: string): ProblemWithoutSeverity => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:rule-arguments`, message, fix });
    return [
      ...misplaced,
      ...Object.values(valueOf(valueOf({ [urn]: given }, ONE_OF_CHOICES), "choices") ?? []).flatMap((choice, position) =>
        Object.values(valueOf(parse(FreeTextSchema, String(choice)), "issues") ?? []).map(({ rule, message }: { rule: string; message: string }) => ({ path: `${at}/choices/${position}`, rule, message })),
      ),
      ...entries(given).flatMap(([name, value]) => {
        const wanted = parameters.get(name);
        if (wanted === undefined) return [refused(`${at}/${name}`, `Must not give ${name}, because the rule takes ${takes}`, `Remove ${name}`)];
        const wrong = mismatches(wanted, value, `${at}/${name}`, bound);
        if (wrong.length > 0) return wrong.map(({ at: path, message }) => refused(path, `${message} for the parameter ${name}`, `Change the value of ${name}`));
        return brokenRules(find, closed(valueOf(valueOf(shape.part, "properties"), name), shape.scope), value, `${at}/${name}`).map(({ path, message }) => ({ path, rule: `${CONTRACT_CHECKING_URN}:rule:rule-arguments`, message }));
      }),
      ...entries(given).flatMap(([name, value]) => (valueOf(declaredTypes, name) === REGEX && !isAllowedPattern(String(value)) ? [problem(`${at}/${name}`, "i-regexp-pattern")] : [])),
      ...(missing === "" ? [] : [refused(at, `Must give ${missing}, which the rule needs`, `Add ${missing} with a value`)]),
    ];
  };

  const checkPlace = (place: Place): ProblemWithoutSeverity[] => {
    const uses = Array.isArray(place.uses) ? place.uses : [];
    return uses.flatMap((use, index) => entries(use).flatMap(([urn, given]) => checkUse(place, urn, given, `${place.at}/rules/${index}/${urn}`)));
  };

  return [
    ...entries(valueOf(file, "definitions")).flatMap(([name, part]) => {
      const value = definition(`${own}:definition:${name}`, scopeOf(part, "parameter"));
      return checkPlace({ at: `/definitions/${name}`, kinds: value.kinds, reserved: new Map([["value", value]]), uses: valueOf(part, "rules") });
    }),
    ...entries(valueOf(file, "operations")).flatMap(([name, operation]) => {
      const scope = scopeOf(operation, "parameter");
      const input = typeOf(valueOf(operation, "input"), scope);
      const at = `/operations/${name}`;
      const outputs = Object.values<unknown>(Object(valueOf(operation, "outputs")));
      return [
        ...checkPlace({ at, kinds: ["operation"], reserved: new Map([["input", input]]), uses: valueOf(operation, "rules") }),
        ...outputs.flatMap((output, index) =>
          entries(output).flatMap(([outputName, fields]) =>
            checkPlace({ at: `${at}/outputs/${index}/${outputName}`, kinds: ["output"], reserved: new Map([["input", input], ["output", typeOf(valueOf(fields, "value"), scope)]]), uses: valueOf(fields, "rules") }),
          ),
        ),
      ];
    }),
  ];
};

const RESERVED = new Map([
  ["operation", ["input"]],
  ["output", ["input", "output"]],
]);
const PARAMETER = /\{([^{}]*)\}/gu;

export const checkMessageParameters = (file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const { typeOf, members } = createTypes(find);
  return entries(valueOf(file, "rules")).flatMap(([name, rule]) => {
    const check = find(String(valueOf(rule, "check")));
    const input = typeOf(valueOf(check, "input"), scopeOf(check, "variable"));
    if (input.kind !== "object") return [];
    const reserved = Object.values<unknown>(Object(valueOf(rule, "applies-to"))).flatMap((place) => RESERVED.get(String(place)) ?? ["value"]);
    const parameters = [...members(input, "properties").keys()].filter((parameter) => !reserved.includes(parameter));
    return ["failure-message", "fix"].flatMap((field) => {
      const named = [...String(valueOf(rule, field)).matchAll(PARAMETER)].map(([, parameter = ""]) => parameter);
      return named.every((parameter) => parameters.includes(parameter))
        ? []
        : [{ path: `/rules/${name}/${field}`, rule: `${CONTRACT_CHECKING_URN}:rule:message-parameters`, message: "Must name in braces only parameters of the rule" }];
    });
  });
};
