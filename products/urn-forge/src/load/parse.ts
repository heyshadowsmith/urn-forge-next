import * as v from "valibot";
import { parse } from "yaml";
import { detectFormat } from "./parser.core.ts";
import { ParserFileNameSchema } from "./parser.gen.ts";

export type Contract = Record<string, unknown>;

const SCHEMAS: Record<string, "core" | "json"> = { yaml: "core", json: "json" };

export const parseContract = (name: string, text: string): Contract => {
  const schema = SCHEMAS[detectFormat(v.parse(ParserFileNameSchema, name))];
  if (schema === undefined) throw new Error(`${name} is not a contract file: its name must end in .domain-contract.yaml or .domain-contract.json`);
  const value: unknown = parse(text, { intAsBigInt: true, schema });
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(`${name} does not hold a mapping`);
  return value as Contract;
};
