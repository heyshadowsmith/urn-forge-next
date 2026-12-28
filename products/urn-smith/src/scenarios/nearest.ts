import ts from "typescript";
import type { ContractWithFeatures } from "./domains.ts";
import { implementationProperties } from "./mutate.ts";

interface Helper {
  declared: string[];
  used: Set<string>;
  from: number;
  to: number;
}

export const namesIn = (node: ts.Node): Set<string> => {
  const names = new Set<string>();
  const visit = (at: ts.Node): void => {
    if (ts.isIdentifier(at)) names.add(at.text);
    ts.forEachChild(at, visit);
  };
  visit(node);
  return names;
};

export const declaredBy = (statement: ts.Statement): string[] => {
  if (ts.isVariableStatement(statement)) return statement.declarationList.declarations.flatMap(({ name }) => [...namesIn(name)]);
  return (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name !== undefined ? [statement.name.text] : [];
};

export const nearestTo = (source: string): ((line: number) => string[]) => {
  const file = ts.createSourceFile("implementation.ts", source, ts.ScriptTarget.Latest, true);
  const lineAt = (position: number): number => file.getLineAndCharacterOfPosition(position).line + 1;
  const operations = [...implementationProperties(file)].map(([name, property]) => ({ name, used: namesIn(property) }));
  const helpers = file.statements.flatMap((statement): Helper[] => {
    const declared = declaredBy(statement);
    return declared.length === 0 || declared.includes("implementation") ? [] : [{ declared, used: namesIn(statement), from: lineAt(statement.getStart(file)), to: lineAt(statement.getEnd()) }];
  });
  return (line) => {
    const nearest = new Set<string>();
    const reached = new Set(helpers.filter(({ from, to }) => from <= line && line <= to));
    for (const { declared } of reached) {
      const uses = ({ used }: { used: Set<string> }): boolean => declared.some((name) => used.has(name));
      for (const operation of operations.filter(uses)) nearest.add(operation.name);
      for (const helper of helpers.filter(uses)) reached.add(helper);
    }
    return [...nearest];
  };
};

export const turnsOf = (scope: string[], nearest: string[]): string[][] => {
  const first = nearest.filter((operation) => scope.includes(operation));
  const others = scope.filter((operation) => !first.includes(operation));
  return [...first.map((operation) => [operation]), ...(others.length > 0 ? [others] : [])];
};

type Features = ContractWithFeatures["features"];

export const failedFirst = (features: Features, failed: string): Features => {
  const isIn = ({ path }: Features[number]): boolean => failed.startsWith(`${path}:`);
  const moved = features.filter(isIn).map((file) => {
    const { read } = file;
    if (read.feature === undefined) return file;
    const line = failed.slice(file.path.length + 1).split(/[ :]/u)[0];
    const hasFailed = ({ when, then }: (typeof read.feature.scenarios)[number]): boolean => [when.line, then.line].some((each) => String(each) === line);
    const { scenarios } = read.feature;
    return { ...file, read: { ...read, feature: { ...read.feature, scenarios: [...scenarios.filter(hasFailed), ...scenarios.filter((scenario) => !hasFailed(scenario))] as unknown as typeof scenarios } } };
  });
  return [...moved, ...features.filter((file) => !isIn(file))];
};
