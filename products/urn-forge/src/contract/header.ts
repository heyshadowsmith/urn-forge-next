import { parse } from "yaml";

export interface Problem {
  path: string;
  rule: string;
  message: string;
}

type Check = (value: string) => Problem["message"] | undefined;

interface Text {
  kind: "string";
  rules: [string, Check][];
}

interface Fields {
  kind: "object";
  properties: Record<string, string>;
}

const LANGUAGE = "urn:urn-forge:contract-language";
const STANDARD = "urn:urn-forge:standard:rule";
const WORDS = /^[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*$/u;
const SUFFIX = ".contract.yaml";

const minLength = (count: number): [string, Check] => [`${STANDARD}:min-length`, (value) => ([...value].length >= count ? undefined : `Must have at least ${count} characters`)];
const maxLength = (count: number): [string, Check] => [`${STANDARD}:max-length`, (value) => ([...value].length <= count ? undefined : `Must have at most ${count} characters`)];
const pattern = (regex: RegExp, text: string): [string, Check] => [`${STANDARD}:pattern`, (value) => (regex.test(value) ? undefined : `Must match ${text}`)];
const oneOf = (choices: string[]): [string, Check] => [`${STANDARD}:enum`, (value) => (choices.includes(value) ? undefined : `Must be one of ${choices.join(", ")}`)];

const DEFINITIONS: Record<string, Text | Fields> = {
  "domain-contract": { kind: "object", properties: { contract: "contract-header", uses: "uses", definitions: "definitions", rules: "rule-declarations", operations: "operations" } },
  "contract-header": { kind: "object", properties: { namespace: "namespace", domain: "name", version: "version", description: "text", intent: "text", compatibility: "compatibility" } },
  compatibility: { kind: "object", properties: { callers: "callers" } },
  namespace: { kind: "string", rules: [minLength(2), maxLength(32), pattern(WORDS, "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*")] },
  name: { kind: "string", rules: [maxLength(63), pattern(WORDS, "[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*")] },
  version: { kind: "string", rules: [pattern(/^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/u, "(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)")] },
  text: { kind: "string", rules: [pattern(/^[^\n\r]*[^ \t\n\r][^\n\r]*$/u, "[^\\n\\r]*[^ \\t\\n\\r][^\\n\\r]*")] },
  callers: { kind: "string", rules: [oneOf(["ignore-unknown", "refuse-unknown"])] },
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

const check = (name: string, value: unknown, path: string): Problem[] => {
  const definition = DEFINITIONS[name];
  if (definition === undefined) return [];
  const wrongKind = { path, rule: `${LANGUAGE}:definition:${name}`, message: `Must be a value of ${name}` };
  if (definition.kind === "string") {
    if (typeof value !== "string") return [wrongKind];
    return definition.rules.flatMap(([rule, test]) => {
      const message = test(value);
      return message === undefined ? [] : [{ path, rule, message }];
    });
  }
  if (!isRecord(value)) return [wrongKind];
  const fields = Object.keys(definition.properties);
  const missing = fields.filter((field) => !(field in value)).map((field) => ({ path: `${path}/${field}`, rule: `${STANDARD}:required`, message: `Must have ${field}` }));
  const unknown = Object.keys(value).filter((key) => !fields.includes(key)).map((key) => ({ path: `${path}/${key}`, rule: wrongKind.rule, message: `Must not have ${key}` }));
  const inner = Object.entries(definition.properties).flatMap(([field, type]) => (field in value ? check(type, value[field], `${path}/${field}`) : []));
  return [...missing, ...unknown, ...inner];
};

const domainOf = (contract: unknown): unknown => (isRecord(contract) && isRecord(contract["contract"]) ? contract["contract"]["domain"] : undefined);

export const checkContractFile = (fileName: string, text: string): Problem[] => {
  const stem = fileName.slice(fileName.lastIndexOf("/") + 1, -SUFFIX.length);
  if (!fileName.endsWith(SUFFIX) || stem === "") return [{ path: "", rule: `${LANGUAGE}:rule:contract-file-name`, message: `Must be named <domain>${SUFFIX}` }];
  const contract: unknown = parse(text, { schema: "core" });
  if (!isRecord(contract)) return [{ path: "", rule: `${LANGUAGE}:definition:domain-contract`, message: "Must be a value of domain-contract" }];
  const problems = check("domain-contract", contract, "");
  const domain = domainOf(contract);
  if (typeof domain === "string" && domain !== stem) problems.push({ path: "/contract/domain", rule: `${LANGUAGE}:rule:domain-matches-file`, message: `Must be ${stem}, the name of the file` });
  return problems;
};
