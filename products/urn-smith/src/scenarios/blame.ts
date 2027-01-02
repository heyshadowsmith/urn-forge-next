import ts from "typescript";
import { reachable } from "../model/reachable.ts";
import { declaredBy, namesIn } from "./nearest.ts";
import { implementationProperties } from "./mutate.ts";
import { sourceFile } from "./source-file.ts";

export interface Report {
  fails: string[];
  runs: string[];
  lines: string[];
}

export type Calls = ReadonlyMap<string, ReadonlySet<string>>;

const importedIn = (file: ts.SourceFile): Set<string> =>
  new Set(
    file.statements.flatMap((statement) => {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) || !statement.moduleSpecifier.text.endsWith(".generated.ts")) return [];
      const bindings = statement.importClause?.namedBindings;
      return bindings !== undefined && ts.isNamedImports(bindings) ? bindings.elements.map(({ name }) => name.text) : [];
    }),
  );

export const callsIn = (source: string): Calls => {
  const file = sourceFile(source);
  const imported = importedIn(file);
  const helpers = file.statements.map((statement) => ({ declared: declaredBy(statement), used: namesIn(statement) })).filter(({ declared }) => declared.length > 0 && !declared.includes("implementation"));
  const direct = new Map(
    [...implementationProperties(file)].map(([name, property]) => {
      const used = reachable(namesIn(property), (each) => helpers.flatMap((helper) => (helper.declared.includes(each) ? [...helper.used] : [])));
      return [name, new Set([...used].filter((each) => each !== name && imported.has(each)))] as const;
    }),
  );
  return new Map([...direct].map(([name, calls]) => [name, reachable(calls, (each) => [...(direct.get(each) ?? [])].filter((inner) => inner !== name))]));
};

export const helpersFirst = (reports: readonly Report[], calls: Calls): string[] => {
  const failing = new Set(reports.flatMap(({ fails }) => fails));
  const blamed = reports.map((report) => {
    const called = report.runs.flatMap((name) => [...(calls.get(name) ?? [])]).filter((name) => failing.has(name) && !report.runs.some((run) => run === name || calls.get(name)?.has(run) === true));
    const first = called.find((name) => ![...(calls.get(name) ?? [])].some((inner) => failing.has(inner))) ?? called[0];
    if (first === undefined) return { ...report, later: false };
    return { later: true, lines: [...report.lines, `  uses: ${first}, and a scenario of ${first} fails too`] };
  });
  return [...blamed.filter(({ later }) => !later), ...blamed.filter(({ later }) => later)].flatMap(({ lines }) => lines);
};
