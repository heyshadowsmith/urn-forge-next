import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import * as v from "valibot";
import { parse } from "yaml";
import { ClauseFactsSchema, clauseProblems, type ListedPlaceFields } from "./clause-check.generated.ts";
import { contractFiles, sitesIn } from "./sites.ts";

export const LIST = "tools/clause-check/without-clause.yaml";
const CHOICES = "urn:urn-smith:core:rule:one-of-choices";

interface Definition {
  properties?: Record<string, unknown>;
  rules?: "none" | Record<string, { choices: string[] }>[];
}

interface Contract {
  contract: { namespace: string; domain: string };
  definitions: "none" | Record<string, Definition>;
  rules: "none" | Record<string, unknown>;
  operations: "none" | Record<string, unknown>;
}

const partsOf = <Part>(section: "none" | Record<string, Part>): Record<string, Part> => (section === "none" ? {} : section);

const contractAt = (path: string): Contract => parse(readFileSync(path, "utf8")) as Contract;

const urnOf = ({ contract: { namespace, domain } }: Contract): string => `urn:${namespace}:${domain}`;

const clausesOf = (contract: Contract): string[] =>
  [["rule", contract.rules] as const, ["operation", contract.operations] as const].flatMap(([kind, section]) => Object.keys(partsOf(section)).map((name) => `${urnOf(contract)}:${kind}:${name}`));

const shortNamesOf = (contract: Contract): string[] => {
  const definitions = partsOf(contract.definitions);
  const named = Object.values(definitions).map(({ properties }) => properties?.["rule"]);
  return Object.entries(definitions)
    .filter(([name]) => named.includes(`${urnOf(contract)}:definition:${name}`))
    .flatMap(([, { rules }]) => (Array.isArray(rules) ? rules.flatMap((rule) => rule[CHOICES]?.choices ?? []) : []));
};

export const placesIn = (text: string): ListedPlaceFields[] => Object.entries((parse(text) ?? {}) as Record<string, string[]>).flatMap(([path, codes]) => codes.map((code) => ({ path, code })));

const listAt = (root: string, base: string): ListedPlaceFields[] | undefined => {
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const start = git("merge-base", base, "HEAD").trim();
  return git("ls-tree", "--name-only", start, "--", LIST) === "" ? undefined : placesIn(git("show", `${start}:${LIST}`));
};

export const problemsOf = (root: string, base: string | undefined): string[] => {
  const contracts = contractFiles(root).map((path) => ({ path, contract: contractAt(path) }));
  const list = join(root, LIST);
  const before = base === undefined ? undefined : listAt(root, base);
  const facts = {
    sites: sitesIn(root).map((site) => ({ ...site })),
    clauses: contracts.flatMap(({ contract }) => clausesOf(contract)),
    "short-names": contracts.map(({ path, contract }) => ({ folder: relative(root, dirname(path)), names: shortNamesOf(contract) })),
    listed: existsSync(list) ? placesIn(readFileSync(list, "utf8")) : [],
    ...(before === undefined ? {} : { "listed-before": before }),
  };
  return clauseProblems(v.parse(ClauseFactsSchema, facts)).map(({ rule, path, line, message }) => `${path}${line === undefined ? "" : `:${line.toString()}`} ${rule}: ${message}`);
};
