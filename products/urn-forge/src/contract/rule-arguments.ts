import { EMPTY, isRecord, LANGUAGE, type Problem } from "./check.ts";
import { createTypes, entries, type Find, keys, kindsOf, type Type, UNKNOWN } from "./types.ts";

const MESSAGES = {
  "rule-arguments": "Must give each parameter that the check of the rule needs, with a value of its type, and no other",
  "applies-to": "Must use the rule only at a place that its applies-to lists and that its check can read",
};

interface Place {
  at: string;
  name: string;
  reserved: Record<string, Type>;
  uses: unknown;
}

export const checkRuleArguments = (own: string, file: Record<string, unknown>, find: Find): Problem[] => {
  const problems: Problem[] = [];
  const reported = new Set<string>();
  const report = (path: string, rule: keyof typeof MESSAGES): void => {
    if (reported.has(`${path} ${rule}`)) return;
    reported.add(`${path} ${rule}`);
    problems.push({ path, rule: `${LANGUAGE}:rule:${rule}`, message: MESSAGES[rule] });
  };
  const types = createTypes(find);
  const { reset, variable, prune, typeOf, members, required, kindOf, unify, literal } = types;

  const rigid = (parameters: unknown): Record<string, Type> => Object.fromEntries(entries(parameters).map(([name, kinds]) => [name, { k: "param", name, kinds: kindsOf(kinds) } as Type]));

  const checkUse = (place: Place, index: number, use: unknown): void => {
    for (const [urn, given] of entries(use)) {
      const at = `${place.at}/rules/${index}/${urn}`;
      const rule = find(urn);
      if (rule?.["check"] === "none") {
        report(at, "applies-to");
        continue;
      }
      const check = typeof rule?.["check"] === "string" ? find(rule["check"]) : undefined;
      if (rule === undefined || check === undefined) continue;
      const appliesTo = Array.isArray(rule["applies-to"]) ? rule["applies-to"].map(String) : [];
      if (place.name !== "" && !appliesTo.includes(place.name)) report(at, "applies-to");
      reset();
      const vars = Object.fromEntries(entries(check["type-parameters"]).map(([name, kinds]) => [name, variable(kindsOf(kinds))]));
      const input = prune(typeOf(check["input"], vars));
      if (input.k !== "def" || input.kind !== "object") continue;
      const properties = members(input, "properties");
      const fits = Object.entries(place.reserved).every(([name, type]) => {
        const wanted = properties[name];
        return wanted !== undefined && unify(wanted, type);
      });
      if (!fits) {
        report(at, "applies-to");
        continue;
      }
      const args = given === EMPTY ? {} : given;
      if (!isRecord(args)) continue;
      const parameters = Object.keys(properties).filter((name) => !(name in place.reserved));
      for (const [name, value] of Object.entries(args)) {
        const wanted = properties[name];
        if (wanted === undefined || !parameters.includes(name)) report(`${at}/${name}`, "rule-arguments");
        else for (const mismatch of literal(wanted, value, `${at}/${name}`)) report(mismatch.path, "rule-arguments");
      }
      if (required(input).some((name) => parameters.includes(name) && !(name in args))) report(at, "rule-arguments");
    }
  };

  const checkPlace = (place: Place): void => {
    (Array.isArray(place.uses) ? place.uses : []).forEach((use, index) => checkUse(place, index, use));
  };

  for (const [name, definition] of entries(file["definitions"])) {
    if (!isRecord(definition)) continue;
    const scope = rigid(definition["type-parameters"]);
    const urn = `${own}:definition:${name}`;
    const parameters = keys(definition["type-parameters"]);
    const value = prune(typeOf(parameters.length === 0 ? urn : { [urn]: Object.fromEntries(parameters.map((parameter) => [parameter, parameter])) }, scope));
    checkPlace({ at: `/definitions/${name}`, name: value.k === "unknown" || value.k === "param" ? "" : kindOf(value), reserved: { value }, uses: definition["rules"] });
  }

  for (const [name, operation] of entries(file["operations"])) {
    if (!isRecord(operation)) continue;
    const scope = rigid(operation["type-parameters"]);
    const input = typeOf(operation["input"], scope);
    const at = `/operations/${name}`;
    checkPlace({ at, name: "operation", reserved: { input }, uses: operation["rules"] });
    (Array.isArray(operation["outputs"]) ? operation["outputs"] : []).forEach((output, index) => {
      for (const [outputName, fields] of entries(output)) {
        if (!isRecord(fields)) continue;
        const output = fields["value"] === EMPTY ? UNKNOWN : typeOf(fields["value"], scope);
        checkPlace({ at: `${at}/outputs/${index}/${outputName}`, name: "output", reserved: { input, output }, uses: fields["rules"] });
      }
    });
  }
  return problems;
};

const RESERVED: Record<string, string[]> = { operation: ["input"], output: ["input", "output"] };
const PARAMETER = /\{([^{}]*)\}/gu;

export const checkMessageParameters = (file: Record<string, unknown>, find: Find): Problem[] => {
  const { typeOf, prune, members, variable } = createTypes(find);
  return entries(file["rules"]).flatMap(([name, rule]) => {
    if (!isRecord(rule) || typeof rule["check"] !== "string") return [];
    const check = find(rule["check"]);
    if (check === undefined) return [];
    const vars = Object.fromEntries(entries(check["type-parameters"]).map(([parameter, kinds]) => [parameter, variable(kindsOf(kinds))]));
    const input = prune(typeOf(check["input"], vars));
    if (input.k !== "def" || input.kind !== "object") return [];
    const places = Array.isArray(rule["applies-to"]) ? rule["applies-to"].map(String) : [];
    const reserved = places.flatMap((place) => RESERVED[place] ?? ["value"]);
    const parameters = Object.keys(members(input, "properties")).filter((parameter) => !reserved.includes(parameter));
    return ["failure-message", "fix"].flatMap((field) => {
      const text = rule[field];
      const named = typeof text === "string" ? [...text.matchAll(PARAMETER)].map((match) => match[1] ?? "") : [];
      return named.every((parameter) => parameters.includes(parameter))
        ? []
        : [{ path: `/rules/${name}/${field}`, rule: `${LANGUAGE}:rule:message-parameters`, message: "Must name in braces only parameters of the rule" }];
    });
  });
};
