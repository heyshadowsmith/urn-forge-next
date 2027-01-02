import { freeKeyCheck, freeKeyRule } from "../contracts/contract-checking.generated.ts";
import { define, parse, ruleCheck, string, valueOf } from "../contracts/runtime.ts";
import { CHOICES } from "../model/parts.ts";
import { NONE, problem, type ProblemWithoutSeverity } from "./problem.ts";
import { brokenRules, parametersIn } from "./argument-rules.ts";
import { listed } from "./explain.ts";
import { isAllowedPattern } from "./patterns.ts";
import { chainOf, closed } from "./chain.ts";
import { createTypes, entries, type FindPart, keys, list, matches, requiredOf, outputsOf, type Scope, scopeOf, usesIn } from "./types.ts";

const KINDS_OF_ONE_VALUE = ["string", "decimal", "boolean", "array", "map", "union"];
const REGEX = "urn:urn-smith:core:definition:regex";
const FreeTextSchema = define<string>(freeKeyRule.urn, string(), ruleCheck(freeKeyRule, freeKeyCheck, {}));

interface Place {
  at: string;
  kinds: string[];
  reserved: Scope;
  part: unknown;
}

export const checkRuleArguments = (own: string, file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const { typeOf, definition, members, mismatches } = createTypes(find);
  const refused = (path: string, message: string): ProblemWithoutSeverity => problem(path, "rule-arguments", message);

  const checkUse = ({ kinds, reserved }: Place, urn: string, given: unknown, at: string): ProblemWithoutSeverity[] => {
    const rule = find(urn);
    const declared = valueOf(rule, "check");
    const elsewhere = [problem(at, "listed-place", "Must use the rule only at a place that its applies-to lists and that its check can read")];
    if (declared === NONE) return elsewhere;
    const check = find(String(declared));
    const input = typeOf(valueOf(check, "input"), scopeOf(check, "variable"));
    if (input.kind !== "object") return KINDS_OF_ONE_VALUE.includes(input.kind) ? elsewhere : [];
    const properties = members(input, "properties");
    const bound: Scope = new Map();
    const fits = [...reserved].every(([name, type]) => properties.has(name) && matches(properties.get(name)!, type, bound));
    const misplaced = fits && kinds.every((kind) => list(valueOf(rule, "applies-to")).includes(kind)) ? [] : elsewhere;
    if (!fits) return misplaced;
    const parameters = new Map([...properties].filter(([name]) => !reserved.has(name)));
    const declaredTypes = valueOf(find(input.name), "properties");
    const shape = chainOf(find, valueOf(check, "input"));
    const missing = listed(requiredOf(find(input.name)).filter((name) => parameters.has(name) && !keys(given).includes(name)));
    const takes = parameters.size === 0 ? "no parameters" : `only ${listed([...parameters.keys()])}`;
    return [
      ...misplaced,
      ...list(valueOf(valueOf({ [urn]: given }, CHOICES), "choices")).flatMap((choice, position) =>
        Object.values(valueOf(parse(FreeTextSchema, String(choice)), "issues") ?? []).map(({ rule, message }: { rule: string; message: string }) => ({ path: `${at}/choices/${position}`, rule, message })),
      ),
      ...entries(given).flatMap(([name, value]) => {
        const wanted = parameters.get(name);
        if (wanted === undefined) return [refused(`${at}/${name}`, `Must not give ${name}, because the rule takes ${takes}`)];
        const wrong = mismatches(wanted, value, `${at}/${name}`, bound);
        if (wrong.length > 0) return wrong.map(({ at: path, message }) => refused(path, `${message} for the parameter ${name}`));
        return brokenRules(find, closed(valueOf(valueOf(shape.part, "properties"), name), shape.scope), value, `${at}/${name}`).map(({ path, message }) => refused(path, message));
      }),
      ...entries(given).flatMap(([name, value]) => (valueOf(declaredTypes, name) === REGEX && !isAllowedPattern(String(value)) ? [problem(`${at}/${name}`, "i-regexp-pattern", "Must be an I-Regexp (RFC 9485) with at most 2000 steps")] : [])),
      ...(missing === "" ? [] : [refused(at, `Must give ${missing}, which the rule needs`)]),
    ];
  };

  const checkPlace = (place: Place): ProblemWithoutSeverity[] =>
    usesIn(place.part).flatMap(({ urn, given, path }) => checkUse(place, urn, given, `${place.at}/${path}`));

  return [
    ...entries(valueOf(file, "definitions")).flatMap(([name, part]) => {
      const value = definition(`${own}:definition:${name}`, scopeOf(part, "parameter"));
      return checkPlace({ at: `/definitions/${name}`, kinds: value.kinds, reserved: new Map([["value", value]]), part });
    }),
    ...entries(valueOf(file, "operations")).flatMap(([name, operation]) => {
      const scope = scopeOf(operation, "parameter");
      const input = typeOf(valueOf(operation, "input"), scope);
      const at = `/operations/${name}`;
      return [
        ...checkPlace({ at, kinds: ["operation"], reserved: new Map([["input", input]]), part: operation }),
        ...outputsOf(operation).flatMap(({ fields, path }) => checkPlace({ at: `${at}/${path}`, kinds: ["output"], reserved: new Map([["input", input], ["output", typeOf(valueOf(fields, "value"), scope)]]), part: fields })),
      ];
    }),
  ];
};

const RESERVED = new Map([
  ["operation", ["input"]],
  ["output", ["input", "output"]],
]);

export const checkMessageParameters = (file: Record<string, unknown>, find: FindPart): ProblemWithoutSeverity[] => {
  const { typeOf, members } = createTypes(find);
  return entries(valueOf(file, "rules")).flatMap(([name, rule]) => {
    const check = find(String(valueOf(rule, "check")));
    const input = typeOf(valueOf(check, "input"), scopeOf(check, "variable"));
    if (input.kind !== "object") return [];
    const reserved = Object.values<unknown>(Object(valueOf(rule, "applies-to"))).flatMap((place) => RESERVED.get(String(place)) ?? ["value"]);
    const parameters = [...members(input, "properties").keys()].filter((parameter) => !reserved.includes(parameter));
    const named = parametersIn(valueOf(rule, "failure-message"));
    return named.every((parameter) => parameters.includes(parameter))
      ? []
      : [problem(`/rules/${name}/failure-message`, "message-parameters", "Must name in braces only parameters of the rule")];
  });
};
