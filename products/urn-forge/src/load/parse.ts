import { parse } from "yaml";

export type Contract = Record<string, unknown>;

const FORMATS = [
  [".domain-contract.yaml", "core"],
  [".domain-contract.json", "json"],
] as const;

export const parseContract = (name: string, text: string): Contract => {
  const format = FORMATS.find(([suffix]) => name.endsWith(suffix));
  if (format === undefined) throw new Error(`${name} is not a contract file: its name must end in .domain-contract.yaml or .domain-contract.json`);
  const value: unknown = parse(text, { intAsBigInt: true, schema: format[1] });
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(`${name} does not hold a mapping`);
  return value as Contract;
};
