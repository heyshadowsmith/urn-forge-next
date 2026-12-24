import { dirname, join } from "node:path";
import ts from "typescript";
import { parse } from "yaml";
import { pathFrom } from "../paths.ts";
import { type ContractWithFeatures, partsOf } from "./domains.ts";
import { implementationProperties } from "./mutate.ts";
import type { Sources } from "./purity.ts";
import { readFeature } from "./read.ts";

export interface ChangedScope {
  operations: Set<string>;
  helperLines: Set<number>;
}

const statements = (source: string): ts.SourceFile => ts.createSourceFile("implementation.ts", source, ts.ScriptTarget.Latest, true);

const operationTexts = (source: string): Map<string, string> => {
  const file = statements(source);
  return new Map([...implementationProperties(file)].map(([name, property]) => [name, property.getText(file)]));
};

const isImplementation = (statement: ts.Statement): boolean =>
  ts.isVariableStatement(statement) && statement.declarationList.declarations.some((declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === "implementation");

export const changedStatementLines = (source: string, before: string): Set<number> => {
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

const importedBy = (path: string, text: string): string[] =>
  statements(text).statements.flatMap((statement) => {
    if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) return [];
    const { moduleSpecifier } = statement;
    return moduleSpecifier !== undefined && ts.isStringLiteral(moduleSpecifier) && /^\.{1,2}\//u.test(moduleSpecifier.text) ? [pathFrom(dirname(path), moduleSpecifier.text)] : [];
  });

export const importsOf = (start: string, sources: Sources, own: string): string[] => {
  const queue = [start];
  for (const file of queue) queue.push(...new Set(importedBy(file, sources.get(file) ?? "").filter((next) => !queue.includes(next))));
  return queue.slice(1).filter((file) => file !== own && sources.has(file));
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

export interface DomainTexts {
  implementation: string;
  contract: string;
  features: string[];
  imports: ReadonlyMap<string, string | undefined>;
}

export const generatedBeside = (implementation: string, domain: ContractWithFeatures): string => join(dirname(implementation), `${domain.model.contract.domain}.generated.ts`);

export const changedSince = (domain: ContractWithFeatures, texts: DomainTexts, before: DomainTexts | undefined): ChangedScope => {
  const all = new Set(Object.values(domain.model.operations).map((operation) => operation.urn));
  const source = texts.implementation;
  const everything: ChangedScope = { operations: all, helperLines: new Set(source.split("\n").map((_, index) => index + 1)) };
  if (before === undefined || [...texts.imports].some(([path, text]) => before.imports.get(path) !== text)) return everything;
  const now = contractParts(texts.contract);
  const then = contractParts(before.contract);
  if (now === undefined || then === undefined || now.rest !== then.rest) return everything;
  const scenariosNow = scenarioKeys(domain, texts.features);
  const scenariosThen = scenarioKeys(domain, before.features);
  if (!same(scenariosNow.get(""), scenariosThen.get(""))) return everything;
  const codeNow = operationTexts(source);
  const codeThen = operationTexts(before.implementation);
  const operations = new Set<string>();
  for (const [name, operation] of Object.entries(domain.model.operations)) {
    const camel = name.replace(/-([a-z0-9])/gu, (_, letter: string) => letter.toUpperCase());
    const code = codeNow.get(camel) !== codeThen.get(camel);
    const contract = JSON.stringify(now.operations[name]) !== JSON.stringify(then.operations[name]);
    const scenarios = !same(scenariosNow.get(operation.urn), scenariosThen.get(operation.urn));
    if (code || contract || scenarios) operations.add(operation.urn);
  }
  return { operations, helperLines: changedStatementLines(source, before.implementation) };
};
