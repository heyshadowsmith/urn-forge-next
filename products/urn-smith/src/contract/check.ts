import { Decimal } from "../emit/domain/runtime.ts";

export interface Problem {
  path: string;
  rule: string;
  message: string;
  fix?: string;
}

export const LANGUAGE = "urn:urn-smith:contract-checking";
export const EMPTY = "none";
export const STANDARD = "urn:urn-smith:core:rule";

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Decimal);
