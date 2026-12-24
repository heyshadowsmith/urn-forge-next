import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import ts from "typescript";

export const SHIPPED = ["runtime.ts", "core.implementation.ts", "i-regexp.ts", "tz-version.ts", "case-folding.generated.ts", "time-zone-data.generated.ts", "yaml.ts"];
const FORBIDDEN = ["constructor", "prototype", "__proto__"];
const VALUES = new Set(["undefined", "NaN", "Infinity"]);
const FUNCTIONS = new Set(["isNaN", "isFinite", "parseInt", "parseFloat"]);
const MATH = [
  ...["abs", "acos", "acosh", "asin", "asinh", "atan", "atan2", "atanh", "cbrt", "ceil", "clz32", "cos", "cosh", "exp", "expm1", "f16round", "floor", "fround", "hypot", "imul"],
  ...["log", "log10", "log1p", "log2", "max", "min", "pow", "round", "sign", "sin", "sinh", "sqrt", "sumPrecise", "tan", "tanh", "trunc"],
  ...["E", "LN10", "LN2", "LOG10E", "LOG2E", "PI", "SQRT1_2", "SQRT2"],
];
const NUMBER = ["isInteger", "isFinite", "isNaN", "isSafeInteger", "parseFloat", "parseInt", "MAX_SAFE_INTEGER", "MIN_SAFE_INTEGER", "EPSILON", "MAX_VALUE", "MIN_VALUE", "POSITIVE_INFINITY", "NEGATIVE_INFINITY", "NaN"];
const MEMBERS = new Map<string, Set<string>>([
  ["Math", new Set(MATH)],
  ["JSON", new Set(["parse", "stringify"])],
  ["Number", new Set(NUMBER)],
  ["String", new Set(["fromCharCode", "fromCodePoint", "raw"])],
  ["Array", new Set(["isArray", "from", "of"])],
  ["Object", new Set(["entries", "keys", "values", "fromEntries", "hasOwn", "freeze", "isFrozen", "is", "assign"])],
  ["BigInt", new Set(["asIntN", "asUintN"])],
  ...["Map", "Set", "RegExp", "Error", "TypeError", "RangeError", "Boolean"].map((name): [string, Set<string>] => [name, new Set()]),
]);

export const PURE_GLOBALS = [...VALUES, ...FUNCTIONS, ...MEMBERS.keys()];

const trusted = (folder: string, path: string): boolean => path.endsWith(".generated.ts") || SHIPPED.some((name) => resolve(folder, name) === path);

const located = (from: string, specifier: string): string | undefined => (/^\.{0,2}\//u.test(specifier) ? resolve(dirname(from), specifier) : undefined);

const parsed = (path: string): { file: ts.SourceFile; checker: ts.TypeChecker } => {
  const file = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const host: ts.CompilerHost = {
    getSourceFile: (name) => (name === path ? file : undefined),
    getDefaultLibFileName: () => "lib.d.ts",
    writeFile: () => undefined,
    getCurrentDirectory: () => dirname(path),
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (name) => name === path,
    readFile: () => undefined,
  };
  const program = ts.createProgram({ rootNames: [path], options: { noLib: true, noResolve: true, types: [], target: ts.ScriptTarget.Latest, module: ts.ModuleKind.ESNext }, host });
  return { file: program.getSourceFile(path) ?? file, checker: program.getTypeChecker() };
};

const isReference = (node: ts.Identifier): boolean => {
  const { parent } = node;
  if (ts.isShorthandPropertyAssignment(parent)) return parent.name === node;
  if (ts.isExportSpecifier(parent)) return parent.parent.parent.moduleSpecifier === undefined && (parent.propertyName ?? parent.name) === node;
  if (ts.isPropertyAccessExpression(parent)) return parent.expression === node;
  if (ts.isQualifiedName(parent)) return false;
  const named = parent as { name?: ts.Node; propertyName?: ts.Node; label?: ts.Node };
  return named.name !== node && named.propertyName !== node && named.label !== node;
};

const allowedGlobal = (node: ts.Identifier): boolean => {
  const name = node.text;
  if (VALUES.has(name)) return true;
  const { parent } = node;
  const called = ts.isCallExpression(parent) && parent.expression === node;
  if (FUNCTIONS.has(name)) return called;
  const members = MEMBERS.get(name);
  if (members === undefined) return false;
  if (called || (ts.isNewExpression(parent) && parent.expression === node)) return true;
  return ts.isPropertyAccessExpression(parent) && parent.expression === node && members.has(parent.name.text);
};

const holdsForbidden = (text: string): boolean => FORBIDDEN.some((name) => text.includes(name));

const fromMachine = (name: string): boolean => name === "stack" || name === "localeCompare" || name.startsWith("toLocale");

const memberName = (node: ts.Identifier): boolean => {
  const { parent } = node;
  if (ts.isPropertyAccessExpression(parent)) return parent.name === node;
  if (ts.isBindingElement(parent) && ts.isObjectBindingPattern(parent.parent)) return (parent.propertyName ?? parent.name) === node;
  return false;
};

const MUTATORS = new Set(["push", "pop", "shift", "unshift", "splice", "sort", "reverse", "fill", "copyWithin", "set", "add", "delete", "clear"]);

const scopeOf = (node: ts.Node): ts.Node | undefined => {
  let current = node.parent as ts.Node | undefined;
  while (current !== undefined && !ts.isFunctionLike(current) && !ts.isClassElement(current) && !ts.isSourceFile(current)) current = current.parent;
  return current;
};

const rootOf = (node: ts.Expression): ts.Expression => {
  let current = node;
  while (ts.isPropertyAccessExpression(current) || ts.isElementAccessExpression(current) || ts.isParenthesizedExpression(current) || ts.isNonNullExpression(current) || ts.isAsExpression(current) || ts.isSatisfiesExpression(current) || ts.isTypeAssertionExpression(current)) current = current.expression;
  return current;
};

const targetsOf = (node: ts.Expression): ts.Expression[] => {
  if (ts.isParenthesizedExpression(node)) return targetsOf(node.expression);
  if (ts.isArrayLiteralExpression(node)) return node.elements.flatMap((element) => targetsOf(ts.isSpreadElement(element) ? element.expression : element));
  if (ts.isObjectLiteralExpression(node)) {
    return node.properties.flatMap((property) => {
      if (ts.isPropertyAssignment(property)) return targetsOf(property.initializer);
      if (ts.isShorthandPropertyAssignment(property)) return [property.name];
      return ts.isSpreadAssignment(property) ? targetsOf(property.expression) : [];
    });
  }
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) return targetsOf(node.left);
  return [node];
};

const changedBy = (node: ts.Node): ts.Expression[] => {
  if (ts.isBinaryExpression(node) && node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && node.operatorToken.kind <= ts.SyntaxKind.LastAssignment) return targetsOf(node.left);
  if ((ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node)) && (node.operator === ts.SyntaxKind.PlusPlusToken || node.operator === ts.SyntaxKind.MinusMinusToken)) return [node.operand];
  if (ts.isDeleteExpression(node)) return [node.expression];
  if ((ts.isForOfStatement(node) || ts.isForInStatement(node)) && !ts.isVariableDeclarationList(node.initializer)) return targetsOf(node.initializer);
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && MUTATORS.has(node.expression.name.text)) return [node.expression.expression];
  return [];
};

const isTemplatePart = (node: ts.Node): node is ts.TemplateLiteralLikeNode => ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node);

const linesOf = (path: string, folder: string, imported: (path: string) => void): number[] => {
  const { file, checker } = parsed(path);
  const lines = new Set<number>();
  const refuse = (node: ts.Node): void => {
    lines.add(file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1);
  };
  const symbolOf = (node: ts.Identifier): ts.Symbol | undefined => {
    const { parent } = node;
    if (ts.isShorthandPropertyAssignment(parent)) return checker.getShorthandAssignmentValueSymbol(parent);
    if (ts.isExportSpecifier(parent)) return checker.getExportSpecifierLocalTargetSymbol(parent);
    return checker.getSymbolAtLocation(node);
  };
  const declaredHere = (node: ts.Identifier): boolean => symbolOf(node)?.declarations?.some((declaration) => declaration.getSourceFile() === file) ?? false;
  const moduleLevel = (node: ts.Expression): boolean => {
    const root = rootOf(node);
    if (root.kind === ts.SyntaxKind.ThisKeyword) return true;
    return ts.isIdentifier(root) && (symbolOf(root)?.declarations?.some((declaration) => scopeOf(declaration) !== undefined && ts.isSourceFile(scopeOf(declaration) as ts.Node)) ?? false);
  };
  const moduleOf = (node: ts.Node, specifier: ts.Expression, follow: boolean): void => {
    const target = ts.isStringLiteral(specifier) ? located(path, specifier.text) : undefined;
    if (target !== undefined && trusted(folder, target)) return;
    if (follow && target?.endsWith(".ts") === true && existsSync(target)) imported(target);
    else refuse(node);
  };
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) {
      if (node.importClause?.isTypeOnly !== true) moduleOf(node, node.moduleSpecifier, true);
      return;
    }
    if (ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined) {
      if (!node.isTypeOnly) moduleOf(node, node.moduleSpecifier, false);
      return;
    }
    if (ts.isImportEqualsDeclaration(node)) {
      if (!node.isTypeOnly && ts.isExternalModuleReference(node.moduleReference)) refuse(node);
      return;
    }
    if (ts.isHeritageClause(node)) {
      if (node.token === ts.SyntaxKind.ExtendsKeyword && ts.isClassLike(node.parent)) for (const type of node.types) visit(type.expression);
      return;
    }
    if (ts.isTypeNode(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;
    if (ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((modifier) => modifier.kind === ts.SyntaxKind.DeclareKeyword) === true) {
      refuse(node);
      return;
    }
    const dynamic = ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword;
    const computedKey = ts.isBindingElement(node) && node.propertyName !== undefined && ts.isComputedPropertyName(node.propertyName);
    const banned = ts.isElementAccessExpression(node) || ts.isMetaProperty(node) || ts.isWithStatement(node) || ts.isDebuggerStatement(node) || ts.isConstructorDeclaration(node);
    if (dynamic || computedKey || banned) refuse(node);
    if (ts.isVariableStatement(node) && ts.isSourceFile(node.parent) && (node.declarationList.flags & ts.NodeFlags.BlockScoped) !== ts.NodeFlags.Const) refuse(node);
    if (!ts.isSourceFile(scopeOf(node) ?? file) && changedBy(node).some(moduleLevel)) refuse(node);
    if (ts.isIdentifier(node)) {
      if (FORBIDDEN.includes(node.text) || (fromMachine(node.text) && memberName(node))) refuse(node);
      else if (isReference(node) && !declaredHere(node) && !allowedGlobal(node)) refuse(node);
    }
    if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || isTemplatePart(node)) && holdsForbidden(node.text)) refuse(node);
    ts.forEachChild(node, visit);
  };
  visit(file);
  return [...lines].sort((left, right) => left - right);
};

export const readByGate = (implementation: string): { files: string[]; impure: string[] } => {
  const start = resolve(implementation);
  const folder = dirname(start);
  if (!existsSync(start)) return { files: [], impure: [] };
  if (trusted(folder, start)) return { files: [start], impure: [] };
  const queue = [start];
  const seen = new Set(queue);
  const impure: string[] = [];
  for (const path of queue) {
    const lines = linesOf(path, folder, (next) => {
      if (seen.has(next)) return;
      seen.add(next);
      queue.push(next);
    });
    impure.push(...lines.map((line) => `${path}:${String(line)}`));
  }
  return { files: queue, impure };
};

export const impurePlaces = (implementation: string): string[] => readByGate(implementation).impure;
