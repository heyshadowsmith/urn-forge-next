import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import * as v from "valibot";
import { parse } from "yaml";
import { ClauseFactsSchema, clauseProblems, DecisionFactsSchema, decisionProblems, type ListedPlaceFields, type Problems } from "./clause-check.generated.ts";
import { decisionsIn, scriptsIn } from "./decisions.ts";
import { contractFiles, sitesIn } from "./sites.ts";

export const LIST = "tools/clause-check/without-clause.yaml";
export const DECISIONS = "tools/clause-check/decisions.yaml";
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

interface DecisionList {
  allowed?: Record<string, number>;
  reviewed?: { path: string; code: string; reason: string }[];
}

export type Read = (path: string) => string | undefined;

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

const placesIn = (text: string): ListedPlaceFields[] => Object.entries((parse(text) ?? {}) as Record<string, string[]>).flatMap(([path, codes]) => codes.map((code) => ({ path, code })));

const listIn = (text: string): DecisionList => (parse(text) ?? {}) as DecisionList;

const allowedIn = (text: string): { path: string; count: number }[] => Object.entries(listIn(text).allowed ?? {}).map(([path, count]) => ({ path, count }));

export const readFrom = (root: string): Read => (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : undefined);

export const readAtBase = (root: string, base: string): Read => {
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  const start = git("merge-base", base, "HEAD").trim();
  const paths = new Set(git("ls-tree", "-r", "--name-only", start).split("\n"));
  const changed = new Set(git("diff", "--name-only", "--no-renames", start).split("\n"));
  const now = readFrom(root);
  return (path) => (!paths.has(path) ? undefined : changed.has(path) ? git("show", `${start}:${path}`) : now(path));
};

const told = (problems: Problems): string[] => problems.map(({ rule, path, line, message }) => `${path}${line === undefined ? "" : `:${line.toString()}`} ${rule}: ${message}`);

const mapped = <Found>(text: string | undefined, of: (text: string) => Found): Found | undefined => (text === undefined ? undefined : of(text));

export const clauseLines = (root: string, atBase: Read | undefined): string[] => {
  const contracts = contractFiles(root).map((path) => ({ path, contract: contractAt(path) }));
  const before = mapped(atBase?.(LIST), placesIn);
  return told(
    clauseProblems(
      v.parse(ClauseFactsSchema, {
        sites: sitesIn(root).map((site) => ({ ...site })),
        clauses: contracts.flatMap(({ contract }) => clausesOf(contract)),
        "short-names": contracts.map(({ path, contract }) => ({ folder: relative(root, dirname(path)), names: shortNamesOf(contract) })),
        listed: mapped(readFrom(root)(LIST), placesIn) ?? [],
        ...(before === undefined ? {} : { "listed-before": before }),
      }),
    ),
  );
};

export const decisionLines = (root: string, atBase: Read | undefined): string[] => {
  const list = readFrom(root)(DECISIONS) ?? "";
  const before = mapped(atBase?.(DECISIONS), allowedIn);
  return told(
    decisionProblems(
      v.parse(DecisionFactsSchema, {
        scripts: scriptsIn(root).map(({ path, text, decisions }) => {
          const earlier = atBase === undefined ? text : atBase(path);
          return { path, decisions: decisions.map((decision) => ({ ...decision })), ...(earlier === undefined ? {} : { before: earlier === text ? decisions.map(({ code }) => code) : decisionsIn(earlier).map(({ code }) => code) }) };
        }),
        allowed: allowedIn(list),
        reviewed: listIn(list).reviewed ?? [],
        ...(before === undefined ? {} : { "sum-before": before.reduce((total, { count }) => total + count, 0) }),
      }),
    ),
  );
};
