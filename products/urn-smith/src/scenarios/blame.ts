import ts from "typescript";
import { declaredBy, namesIn } from "./nearest.ts";
import { implementationProperties } from "./mutate.ts";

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
  const file = ts.createSourceFile("implementation.ts", source, ts.ScriptTarget.Latest, true);
  const imported = importedIn(file);
  const helpers = file.statements.map((statement) => ({ declared: declaredBy(statement), used: namesIn(statement) })).filter(({ declared }) => declared.length > 0 && !declared.includes("implementation"));
  const direct = new Map(
    [...implementationProperties(file)].map(([name, property]) => {
      const used = namesIn(property);
      for (const each of used) for (const helper of helpers) if (helper.declared.includes(each)) for (const inner of helper.used) used.add(inner);
      return [name, new Set([...used].filter((each) => each !== name && imported.has(each)))] as const;
    }),
  );
  return new Map(
    [...direct].map(([name, calls]) => {
      const all = new Set(calls);
      for (const each of all) for (const inner of direct.get(each) ?? []) if (inner !== name) all.add(inner);
      return [name, all];
    }),
  );
};

export const helpersFirst = (reports: readonly Report[], calls: Calls): string[] => {
  const failing = new Set(reports.flatMap(({ fails }) => fails));
  const blamed = reports.map((report) => {
    const called = report.runs.flatMap((name) => [...(calls.get(name) ?? [])]).filter((name) => failing.has(name) && !report.runs.some((run) => run === name || calls.get(name)?.has(run) === true));
    const first = called.find((name) => ![...(calls.get(name) ?? [])].some((inner) => failing.has(inner))) ?? called[0];
    if (first === undefined) return { ...report, later: false };
    const caller = report.runs.find((name) => calls.get(name)?.has(first) === true)!;
    return { later: true, lines: report.lines.map((line) => (line.startsWith("  fix: ") ? `  fix: Fix ${first} first, because ${caller} uses it and a scenario of ${first} fails too. Then run the command again` : line)) };
  });
  return [...blamed.filter(({ later }) => !later), ...blamed.filter(({ later }) => later)].flatMap(({ lines }) => lines);
};
