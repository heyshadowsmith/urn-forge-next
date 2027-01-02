import ts from "typescript";
import { declaredBy } from "./nearest.ts";
import { checkerOf, nodesIn, sourceFile } from "./source-file.ts";

export const IMPORT = "__sandboxImport";
export const EXPORT = "__sandboxExport";
export const STAR = "__sandboxStar";
export const HARDEN = "__sandboxHarden";

const bindingNames = (name: ts.BindingName): string[] => {
  if (ts.isIdentifier(name)) return [name.text];
  return name.elements.flatMap((element) => (ts.isOmittedExpression(element) ? [] : bindingNames(element.name)));
};

const localName = ({ propertyName, name }: ts.ImportSpecifier | ts.ExportSpecifier): string => (propertyName ?? name).text;

const liveNames = (file: ts.SourceFile, imported: Map<ts.Identifier, string>): { edits: [ts.Node, string][]; byName: Map<string, string> } => {
  const byName = new Map([...imported].map(([node, text]) => [node.text, text]));
  const edits: [ts.Node, string][] = [];
  if (imported.size === 0) return { edits, byName };
  const checker = checkerOf(file, { allowJs: true });
  const bySymbol = new Map<ts.Symbol, string>();
  for (const [node, text] of imported) {
    const symbol = checker.getSymbolAtLocation(node);
    if (symbol !== undefined) bySymbol.set(symbol, text);
  }
  const live = (node: ts.Identifier, symbol: ts.Symbol | undefined, before = ""): void => {
    const text = symbol === undefined ? undefined : bySymbol.get(symbol);
    if (text !== undefined) edits.push([node, `${before}${text}`]);
  };
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isShorthandPropertyAssignment(node)) live(node.name, checker.getShorthandAssignmentValueSymbol(node), `${node.name.text}: `);
    else if (!ts.isIdentifier(node)) ts.forEachChild(node, visit);
    else {
      const { parent } = node;
      const isName = (ts.isPropertyAccessExpression(parent) || ts.isPropertyAssignment(parent) || ts.isMethodDeclaration(parent)) && parent.name === node;
      if (!isName && !(ts.isBindingElement(parent) && parent.propertyName === node)) live(node, checker.getSymbolAtLocation(node));
    }
  };
  visit(file);
  return { edits, byName };
};

const isExport = ({ kind }: ts.Modifier): boolean => kind === ts.SyntaxKind.ExportKeyword;

const isDefault = ({ kind }: ts.Modifier): boolean => kind === ts.SyntaxKind.DefaultKeyword;

export const sandboxScript = (path: string, plain: string): string => {
  const file = sourceFile(plain, path, ts.ScriptKind.JS);
  const imported = new Map<ts.Identifier, string>();
  const edits: { start: number; end: number; text: string }[] = [];
  const exported: [string, string][] = [];
  let names = 0;
  const replace = (node: ts.Node, text: string): void => {
    const start = node.getStart(file);
    const lines = plain.slice(start, node.end).split("\n").length - 1;
    edits.push({ start, end: node.end, text: text + "\n".repeat(lines) });
  };
  const from = (specifier: ts.Expression): string => `${IMPORT}(${JSON.stringify((specifier as ts.StringLiteral).text)})`;
  const hold = (statement: ts.Statement, source: string): string => {
    const holder = `__sandboxModule${String((names += 1))}`;
    replace(statement, `const ${holder} = ${source};`);
    return holder;
  };
  const exportEach = ({ elements }: ts.NamedExports, holder = ""): void => {
    for (const element of elements) exported.push([element.name.text, `${holder}${localName(element)}`]);
  };
  const rewriteImport = (statement: ts.ImportDeclaration): void => {
    const clause = statement.importClause;
    const source = from(statement.moduleSpecifier);
    if (clause === undefined) return replace(statement, `${source};`);
    const holder = hold(statement, source);
    const bindings = clause.namedBindings;
    if (clause.name !== undefined) imported.set(clause.name, `${holder}.default`);
    if (bindings !== undefined && ts.isNamespaceImport(bindings)) imported.set(bindings.name, holder);
    if (bindings !== undefined && ts.isNamedImports(bindings)) for (const element of bindings.elements) imported.set(element.name, `${holder}.${localName(element)}`);
  };
  const rewriteExports = (statement: ts.ExportDeclaration): void => {
    const { exportClause: clause, moduleSpecifier } = statement;
    if (moduleSpecifier === undefined) {
      if (clause !== undefined && ts.isNamedExports(clause)) exportEach(clause);
      return replace(statement, "");
    }
    const source = from(moduleSpecifier);
    if (clause === undefined) return replace(statement, `${STAR}(${source});`);
    const holder = hold(statement, source);
    if (ts.isNamespaceExport(clause)) exported.push([clause.name.text, holder]);
    else exportEach(clause, `${holder}.`);
  };
  const rewriteExported = (statement: ts.Statement, modifiers: readonly ts.Modifier[]): void => {
    for (const modifier of modifiers.filter((each) => isExport(each) || isDefault(each))) replace(modifier, " ".repeat(modifier.end - modifier.getStart(file)));
    if (ts.isVariableStatement(statement)) for (const name of declaredBy(statement, bindingNames)) exported.push([name, name]);
    else if ((ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name !== undefined) exported.push([modifiers.some(isDefault) ? "default" : statement.name.text, statement.name.text]);
    else throw new Error(`${path} has an export that the sandbox cannot load`);
  };
  if (nodesIn(file).some((node) => (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) || (ts.isMetaProperty(node) && node.keywordToken === ts.SyntaxKind.ImportKeyword))) throw new Error(`${path} cannot import at run time`);
  for (const statement of file.statements) {
    const modifiers = ts.canHaveModifiers(statement) ? (ts.getModifiers(statement) ?? []) : [];
    if (ts.isImportDeclaration(statement)) rewriteImport(statement);
    else if (ts.isExportDeclaration(statement)) rewriteExports(statement);
    else if (ts.isExportAssignment(statement)) {
      edits.push({ start: statement.getStart(file), end: statement.expression.getStart(file), text: "const __sandboxDefault = " });
      exported.push(["default", "__sandboxDefault"]);
    } else if (modifiers.some(isExport)) rewriteExported(statement, modifiers);
  }
  const live = liveNames(file, imported);
  for (const [node, text] of live.edits) edits.push({ start: node.getStart(file), end: node.end, text });
  for (const entry of exported) entry[1] = live.byName.get(entry[1]) ?? entry[1];
  let body = plain;
  for (const edit of edits.sort((left, right) => right.start - left.start)) body = body.slice(0, edit.start) + edit.text + body.slice(edit.end);
  const header = exported.map(([name, local]) => `${EXPORT}(${JSON.stringify(name)}, () => ${local});`).join(" ");
  const declared = [...file.statements.flatMap((statement) => declaredBy(statement, bindingNames)), ...exported.filter(([name]) => name === "default").map(([, local]) => local)];
  return `${header}${body}\n${HARDEN}(() => [${[...new Set(declared)].join(", ")}]);`;
};
