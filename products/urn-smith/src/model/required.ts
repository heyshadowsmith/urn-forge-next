import type { RuleUseModel, ValueModel } from "./model.ts";
import { REQUIRED } from "./parts.ts";

const strings = (value: ValueModel | undefined): string[] => (value !== undefined && "list" in value ? value.list.flatMap((item) => ("string" in item ? [item.string] : [])) : []);

export const requiredNames = (rules: RuleUseModel[]): string[] => rules.flatMap((use) => (use.rule === REQUIRED ? strings(use.arguments["properties"]) : []));
