const FORMS: [string, string][] = [
  ["", "a map of the sections contract, uses, definitions, rules and operations, and lifecycles when the contract has one"],
  ["contract", "a map of the five fields of the header"],
  ["uses", "none, or a map from the URN of each contract to its version"],
  ["definitions", "none, or a map from the name of each definition to its fields"],
  ["definitions *", "a map of the fields of a definition"],
  ["definitions * properties", "a map from the name of each property to its type"],
  ["definitions * variants", "a map from the name of each variant to an object definition"],
  ["rules", "none, or a map from the name of each rule to its fields"],
  ["rules *", "a map of the fields of a rule"],
  ["rules * applies-to", "a list of the kinds that the rule applies to"],
  ["operations", "none, or a map from the name of each operation to its fields"],
  ["operations *", "a map of the fields of an operation"],
  ["operations * outputs", "a list of outputs, each with a dash and its name"],
  ["operations * outputs *", "one output: its name, with a map of value, rules and when"],
  ["operations * outputs * *", "a map of value, rules and when"],
  ["lifecycles", "none, or a map from the name of each lifecycle to its fields"],
  ["lifecycles *", "a map of the fields of a lifecycle"],
  ["lifecycles * initial", "a list of states, each with a dash"],
  ["lifecycles * final", "none, or a list of states, each with a dash"],
  ["lifecycles * transitions", "a list of transitions, each with a dash and the URN of its operation"],
  ["lifecycles * transitions *", "one transition: the URN of an operation, with a map of from and to"],
  ["lifecycles * transitions * *", "a map of from and to"],
  ["lifecycles * transitions * * from", "a list of states, each with a dash"],
  ["lifecycles * transitions * * to", "a list of states, each with a dash"],
  ["* * type-parameters", "none, or a map from the name of each type parameter to any or to a list of kinds"],
  ["* * type-parameters *", "any, or a list of kinds"],
  ["** rules", "none, or a list of rule uses, each with a dash"],
  ["** rules *", "one rule use: the URN of a rule with a colon, then its arguments or none"],
  ["** rules * *", "none, or a map from the name of each parameter of the rule to its value"],
];

const fits = (pattern: string, keys: string[]): boolean => {
  const parts = pattern.split(" ").filter((part) => part !== "");
  const open = parts[0] === "**";
  const wanted = open ? parts.slice(1) : parts;
  if (!(open ? [2, 5] : [0]).includes(keys.length - wanted.length)) return false;
  const given = keys.slice(-wanted.length);
  return wanted.every((part, index) => part === "*" || part === given[index]);
};

export const formAt = (keys: string[]): string | undefined => FORMS.find(([pattern]) => fits(pattern, keys))?.[1];
