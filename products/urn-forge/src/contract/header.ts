import { checkValue, isRecord, LANGUAGE, type Problem } from "./check.ts";
import { CONTRACT_LANGUAGE } from "./language.ts";
import { readYaml } from "./read.ts";
import { checkReferences } from "./references.ts";

export type { Problem };

const SUFFIX = ".contract.yaml";

const domainOf = (contract: unknown): unknown => (isRecord(contract) && isRecord(contract["contract"]) ? contract["contract"]["domain"] : undefined);

export const checkContractFile = (fileName: string, text: string): Problem[] => {
  const stem = fileName.slice(fileName.lastIndexOf("/") + 1, -SUFFIX.length);
  if (!fileName.endsWith(SUFFIX) || stem === "") return [{ path: "", rule: `${LANGUAGE}:rule:contract-file-name`, message: `Must be named <domain>${SUFFIX}` }];
  const { value: contract, problems: unread } = readYaml(text);
  if (unread.length > 0) return unread;
  if (!isRecord(contract)) return [{ path: "", rule: `${LANGUAGE}:definition:domain-contract`, message: "Must be a value of domain-contract" }];
  const shape = checkValue(CONTRACT_LANGUAGE, "domain-contract", contract, "");
  const problems = shape.length > 0 ? shape : checkReferences(contract);
  const domain = domainOf(contract);
  if (typeof domain === "string" && domain !== stem) problems.push({ path: "/contract/domain", rule: `${LANGUAGE}:rule:domain-matches-file`, message: `Must be ${stem}, the name of the file` });
  return problems;
};
