import { posix } from "node:path";
import ts from "typescript";

const SCRIPT = /\.(?:[cm]?[jt]s|[jt]sx)$/;

export const isScript = (path: string): boolean => SCRIPT.test(path);

const parse = (path: string, text: string): ts.SourceFile =>
  ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

const lineOf = (file: ts.SourceFile, position: number): number =>
  file.getLineAndCharacterOfPosition(position).line + 1;

export const codeLines = (path: string, text: string): Set<number> => {
  const file = parse(path, text);
  const lines = new Set<number>();
  const visit = (node: ts.Node): void => {
    const children = node.getChildren(file);
    if (children.length === 0) {
      if (node.kind === ts.SyntaxKind.EndOfFileToken) return;
      const start = lineOf(file, node.getStart(file));
      const end = lineOf(file, node.getEnd());
      for (let line = start; line <= end; line++) lines.add(line);
      return;
    }
    children.forEach(visit);
  };
  visit(file);
  return lines;
};

const typeOnlyStatement = (statement: ts.Statement): boolean =>
  ts.isInterfaceDeclaration(statement) ||
  ts.isTypeAliasDeclaration(statement) ||
  (ts.isImportDeclaration(statement) && statement.importClause?.isTypeOnly === true) ||
  (ts.isExportDeclaration(statement) && statement.isTypeOnly) ||
  (ts.canHaveModifiers(statement) && (ts.getModifiers(statement) ?? []).some((m) => m.kind === ts.SyntaxKind.DeclareKeyword));

export const typeOnly = (path: string, text: string): boolean => {
  if (!/\.[cm]?ts$|\.tsx$/.test(path)) return false;
  const statements = parse(path, text).statements;
  return statements.length > 0 && statements.every(typeOnlyStatement);
};

export const importedPaths = (path: string, text: string): string[] =>
  ts
    .preProcessFile(text, true, true)
    .importedFiles.map((f) => f.fileName)
    .filter((specifier) => specifier.startsWith("."))
    .map((specifier) => posix.normalize(posix.join(posix.dirname(path), specifier)));

const stripExtension = (path: string): string => path.replace(/\.(?:[cm]?[jt]s|[jt]sx)$/, "");

const moduleTarget = (fromPath: string, specifier: string): string | undefined =>
  specifier.startsWith(".") ? stripExtension(posix.normalize(posix.join(posix.dirname(fromPath), specifier))) : undefined;

export const structure = (
  path: string,
  text: string,
  mapModule: (target: string) => string = (target) => target,
): string[] => {
  const file = parse(path, text);
  const out: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node) || ts.isPrivateIdentifier(node)) {
      out.push(`id:${node.text}`);
      return;
    }
    if (ts.isStringLiteral(node) && (ts.isImportDeclaration(node.parent) || ts.isExportDeclaration(node.parent))) {
      const target = moduleTarget(path, node.text);
      out.push(target === undefined ? `str:${node.text}` : `mod:${mapModule(target)}`);
      return;
    }
    if (ts.isLiteralExpression(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      out.push(`${node.kind}:${node.text}`);
      return;
    }
    out.push(String(node.kind));
    const children = node.getChildren(file);
    if (children.length === 0) return;
    children.forEach(visit);
  };
  file.getChildren(file).forEach(visit);
  return out;
};

export const identifierPairs = (base: string[], head: string[]): [string, string][] | undefined => {
  if (base.length !== head.length) return undefined;
  const pairs: [string, string][] = [];
  for (let i = 0; i < base.length; i++) {
    if (base[i] === head[i]) continue;
    if (!base[i].startsWith("id:") || !head[i].startsWith("id:")) return undefined;
    pairs.push([base[i].slice(3), head[i].slice(3)]);
  }
  return pairs;
};

const DECISIONS = new Set([
  ts.SyntaxKind.IfStatement,
  ts.SyntaxKind.ConditionalExpression,
  ts.SyntaxKind.ForStatement,
  ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.ForOfStatement,
  ts.SyntaxKind.WhileStatement,
  ts.SyntaxKind.DoStatement,
  ts.SyntaxKind.CaseClause,
  ts.SyntaxKind.CatchClause,
]);

const LOGICAL = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
  ts.SyntaxKind.AmpersandAmpersandEqualsToken,
  ts.SyntaxKind.BarBarEqualsToken,
  ts.SyntaxKind.QuestionQuestionEqualsToken,
]);

export const complexity = (path: string, text: string): number => {
  let count = 0;
  const visit = (node: ts.Node): void => {
    if (DECISIONS.has(node.kind)) count++;
    if (ts.isBinaryExpression(node) && LOGICAL.has(node.operatorToken.kind)) count++;
    ts.forEachChild(node, visit);
  };
  visit(parse(path, text));
  return count;
};

const hasExport = (node: ts.Node): boolean =>
  ts.canHaveModifiers(node) && (ts.getModifiers(node) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);

const declaredNames = (statement: ts.Statement): string[] => {
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.flatMap((d) => (ts.isIdentifier(d.name) ? [d.name.text] : []));
  }
  const named = statement as ts.Statement & { name?: ts.Node };
  return named.name && ts.isIdentifier(named.name) ? [named.name.text] : [];
};

export const exportedNames = (path: string, text: string): Set<string> => {
  const names = new Set<string>();
  for (const statement of parse(path, text).statements) {
    if (ts.isExportAssignment(statement)) names.add("default");
    else if (ts.isExportDeclaration(statement)) {
      if (statement.exportClause && ts.isNamedExports(statement.exportClause)) {
        statement.exportClause.elements.forEach((e) => names.add(e.name.text));
      } else names.add(`* from ${statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier) ? statement.moduleSpecifier.text : "?"}`);
    } else if (hasExport(statement)) {
      const isDefault = ((ts.canHaveModifiers(statement) ? ts.getModifiers(statement) : undefined) ?? []).some((m) => m.kind === ts.SyntaxKind.DefaultKeyword);
      if (isDefault) names.add("default");
      declaredNames(statement).forEach((name) => names.add(name));
    }
  }
  return names;
};

export interface AdditiveShape {
  offending: number[];
  newNames: string[];
}

export const additiveShape = (path: string, head: string, added: Set<number>, flag: string | undefined): AdditiveShape => {
  const file = parse(path, head);
  const covered = new Set<number>();
  const newNames: string[] = [];
  const span = (node: ts.Node): number[] => {
    const start = lineOf(file, node.getStart(file));
    const end = lineOf(file, node.getEnd());
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };
  for (const statement of file.statements) {
    const lines = span(statement);
    if (lines.every((line) => added.has(line))) {
      const sideEffectImport = ts.isImportDeclaration(statement) && statement.importClause === undefined;
      if (!sideEffectImport) {
        lines.forEach((line) => covered.add(line));
        newNames.push(...declaredNames(statement));
      }
    }
  }
  if (flag !== undefined) flagGuardedLines(path, head, flag).forEach((line) => covered.add(line));
  return { offending: [...added].filter((line) => !covered.has(line)).sort((a, b) => a - b), newNames };
};

export const flagGuardedLines = (path: string, head: string, flag: string): Set<number> => {
  const file = parse(path, head);
  const lines = new Set<number>();
  const visit = (node: ts.Node): void => {
    if (ts.isIfStatement(node) && node.expression.getText(file).includes(flag)) {
      const start = lineOf(file, node.getStart(file));
      const end = lineOf(file, node.getEnd());
      for (let line = start; line <= end; line++) lines.add(line);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return lines;
};
