import { checkReferences } from "./checks/references.ts";
import { checkRules } from "./checks/rules.ts";
import { checkStructure } from "./checks/structure.ts";
import { type Contract, parseContract } from "./load/parse.ts";
import { checkSchema } from "./schema/check.ts";

export interface Finding {
  file: string;
  path: string;
  rule: string;
  message: string;
}

const parsed = (file: string, text: string): { contract: Contract } | { finding: Finding } => {
  try {
    return { contract: parseContract(file, text) };
  } catch (error) {
    return { finding: { file, path: "", rule: "load", message: error instanceof Error ? error.message : String(error) } };
  }
};

export const validate = (file: string, text: string): Finding[] => {
  const result = parsed(file, text);
  if ("finding" in result) return [result.finding];
  const { contract } = result;
  const schema = checkSchema(contract).map((finding): Finding => ({ file, path: finding.path, rule: finding.keyword, message: finding.message }));
  if (schema.length > 0) return schema;
  return [...checkStructure(contract), ...checkReferences(contract), ...checkRules(contract)].map((finding): Finding => ({ file, path: finding.path, rule: `check ${finding.check}`, message: finding.message }));
};

export const format = (finding: Finding): string => `${finding.file}#${finding.path} ${finding.rule}: ${finding.message}`;
