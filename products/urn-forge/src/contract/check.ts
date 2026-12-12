import { Decimal } from "../emit/domain/runtime.ts";

export interface Problem {
  path: string;
  rule: string;
  message: string;
}

export const LANGUAGE = "urn:urn-forge:contract-checking";
export const EMPTY = "none";
export const STANDARD = "urn:urn-forge:core:rule";

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Decimal);
