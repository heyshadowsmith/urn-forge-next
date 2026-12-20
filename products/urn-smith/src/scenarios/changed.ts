import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import ts from "typescript";
import { parse } from "yaml";
import { type ContractWithFeatures, partsOf } from "./folder.ts";
import { readFeature } from "./read.ts";

export interface ChangedScope {
  operations: Set<string>;
  helperLines: Set<number>;
}

const atBase = (base: string, path: string): string | undefined => {
  const result = spawnSync("git", ["show", `${base}:./${basename(path)}`], { cwd: dirname(path), encoding: "utf8" });
  return result.status === 0 ? result.stdout : undefined;
};

const featuresAtBase = (base: string, contract: string): string[] => {
  const folder = join(dirname(contract), `${basename(contract, ".contract.yaml")}.features`);
  const listed = spawnSync("git", ["ls-tree", "--name-only", `${base}:./${basename(folder)}`], { cwd: dirname(folder), encoding: "utf8" });
  if (listed.status !== 0) return [];
  return listed.stdout
    .split("\n")
    .filter((name) => name.endsWith(".feature"))
    .flatMap((name) => atBase(base, join(folder, name)) ?? []);
};

const statements = (source: string): ts.SourceFile => ts.createSourceFile("implementation.ts", source, ts.ScriptTarget.Latest, true);

const operationTexts = (source: string): Map<string, string> => {
  const file = statements(source);
  const texts = new Map<string, string>();
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      let value = declaration.initializer;
      while (value !== undefined && (ts.isAsExpression(value) || ts.isSatisfiesExpression(value) || ts.isParenthesizedExpression(value))) value = value.expression;
      if (!ts.isIdentifier(declaration.name) || declaration.name.text !== "implementation" || value === undefined || !ts.isObjectLiteralExpression(value)) continue;
      for (const property of value.properties) {
        const { name } = property;
        if (name !== undefined && (ts.isIdentifier(name) || ts.isStringLiteral(name))) texts.set(name.text, property.getText(file));
      }
    }
  }
  return texts;
};

const isImplementation = (statement: ts.Statement): boolean =>
  ts.isVariableStatement(statement) && statement.declarationList.declarations.some((declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === "implementation");

const changedHelperLines = (source: string, before: string): Set<number> => {
  const file = statements(source);
  const kept = new Set(statements(before).statements.map((statement) => statement.getText()));
  const lines = new Set<number>();
  for (const statement of file.statements) {
    if (isImplementation(statement) || kept.has(statement.getText(file))) continue;
    const from = file.getLineAndCharacterOfPosition(statement.getStart(file)).line + 1;
    const to = file.getLineAndCharacterOfPosition(statement.getEnd()).line + 1;
    for (let line = from; line <= to; line += 1) lines.add(line);
  }
  return lines;
};

const importsOf = (path: string, own: string): string[] => {
  const seen = new Set<string>();
  const visit = (file: string): void => {
    if (!existsSync(file)) return;
    for (const [, target] of readFileSync(file, "utf8").matchAll(/from\s+"(\.\/[^"]+)"/gu)) {
      const next = join(dirname(file), target ?? "");
      if (seen.has(next)) continue;
      seen.add(next);
      visit(next);
    }
  };
  visit(path);
  return [...seen].filter((file) => file !== own);
};

const withoutLines = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(withoutLines);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => key !== "line")
      .map(([key, inner]) => [key, withoutLines(inner)]),
  );
};

const scenarioKeys = (domain: ContractWithFeatures, texts: string[]): Map<string, string[]> => {
  const parts = partsOf(domain.model, domain.byUrn);
  const keys = new Map<string, string[]>();
  for (const text of texts) {
    for (const scenario of readFeature(text, parts).feature?.scenarios ?? []) {
      const owner = scenario.when.kind === "run" ? scenario.when.operation : "";
      keys.set(owner, [...(keys.get(owner) ?? []), JSON.stringify(withoutLines(scenario))].sort());
    }
  }
  return keys;
};

const same = (a: string[] | undefined, b: string[] | undefined): boolean => JSON.stringify(a ?? []) === JSON.stringify(b ?? []);

const contractParts = (text: string): { rest: string; operations: Record<string, unknown> } | undefined => {
  try {
    const { operations, ...rest } = parse(text) as { operations?: Record<string, unknown> };
    return { rest: JSON.stringify(rest), operations: operations ?? {} };
  } catch {
    return undefined;
  }
};

export const changedSince = (domain: ContractWithFeatures, implementation: string, base: string): ChangedScope => {
  const all = new Set(Object.values(domain.model.operations).map((operation) => operation.urn));
  const source = readFileSync(implementation, "utf8");
  const everything: ChangedScope = { operations: all, helperLines: new Set(source.split("\n").map((_, index) => index + 1)) };
  const before = atBase(base, implementation);
  const contractBefore = atBase(base, domain.contract);
  if (before === undefined || contractBefore === undefined) return everything;
  const gen = join(dirname(implementation), `${domain.model.contract.domain}.generated.ts`);
  if (importsOf(implementation, gen).some((path) => existsSync(path) && atBase(base, path) !== readFileSync(path, "utf8"))) return everything;
  const now = contractParts(readFileSync(domain.contract, "utf8"));
  const then = contractParts(contractBefore);
  if (now === undefined || then === undefined || now.rest !== then.rest) return everything;
  const scenariosNow = scenarioKeys(domain, domain.features.map(({ path }) => readFileSync(path, "utf8")));
  const scenariosThen = scenarioKeys(domain, featuresAtBase(base, domain.contract));
  if (!same(scenariosNow.get(""), scenariosThen.get(""))) return everything;
  const codeNow = operationTexts(source);
  const codeThen = operationTexts(before);
  const operations = new Set<string>();
  for (const [name, operation] of Object.entries(domain.model.operations)) {
    const camel = name.replace(/-([a-z0-9])/gu, (_, letter: string) => letter.toUpperCase());
    const code = codeNow.get(camel) !== codeThen.get(camel);
    const contract = JSON.stringify(now.operations[name]) !== JSON.stringify(then.operations[name]);
    const scenarios = !same(scenariosNow.get(operation.urn), scenariosThen.get(operation.urn));
    if (code || contract || scenarios) operations.add(operation.urn);
  }
  return { operations, helperLines: changedHelperLines(source, before) };
};
