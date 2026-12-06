import { Ajv2020, type ErrorObject } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import schema from "../../contracts/capability-domain-contract.meta.v1.json" with { type: "json" };
import type { Contract } from "../load/parse.ts";

export interface SchemaFinding {
  path: string;
  keyword: string;
  message: string;
}

const ajv = new Ajv2020({ allErrors: true, strictTypes: false });
addFormats(ajv);
const validate = ajv.compile(schema);

const withNumbers = (value: unknown): unknown => {
  if (typeof value === "bigint") return Number(value);
  if (Array.isArray(value)) return value.map(withNumbers);
  if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withNumbers(item)]));
  return value;
};

const pathOf = (error: ErrorObject): string => {
  const name = error.keyword === "required" ? error.params.missingProperty : error.keyword === "additionalProperties" ? error.params.additionalProperty : undefined;
  return typeof name === "string" ? `${error.instancePath}/${name}` : error.instancePath;
};

export const checkSchema = (contract: Contract): SchemaFinding[] =>
  validate(withNumbers(contract)) ? [] : (validate.errors ?? []).map((error) => ({ path: pathOf(error), keyword: error.keyword, message: error.message ?? error.keyword }));
