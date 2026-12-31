import { dirname, join } from "node:path";
import ts from "typescript";
import { pathFrom } from "../paths.ts";

export type Sources = ReadonlyMap<string, string>;

export const SHIPPED = ["runtime.ts", "core.implementation.ts", "i-regexp.ts", "tz-version.ts", "case-folding.generated.ts", "time-zone-data.generated.ts", "yaml.ts"];
const FORBIDDEN = ["constructor", "prototype", "__proto__", "setFullChecks"];
const VALUES = new Set(["undefined", "NaN", "Infinity"]);
const FUNCTIONS = new Set(["isNaN", "isFinite", "parseInt", "parseFloat"]);
const MATH = ["abs", "ceil", "clz32", "f16round", "floor", "fround", "imul", "max", "min", "round", "sign", "trunc", "E", "LN10", "LN2", "LOG10E", "LOG2E", "PI", "SQRT1_2", "SQRT2"];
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

export const trusted = (folder: string, path: string): boolean => path.endsWith(".generated.ts") || SHIPPED.some((name) => join(folder, name) === path);

const located = (from: string, specifier: string): string | undefined => (/^\.{0,2}\//u.test(specifier) ? pathFrom(dirname(from), specifier) : undefined);

const parsed = (path: string, text: string): { file: ts.SourceFile; checker: ts.TypeChecker } => {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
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

const memberName = (node: ts.Node): boolean => {
  const { parent } = node;
  if (ts.isPropertyAccessExpression(parent)) return parent.name === node;
  if (ts.isElementAccessExpression(parent)) return parent.argumentExpression === node;
  if (ts.isBindingElement(parent) && ts.isObjectBindingPattern(parent.parent)) return (parent.propertyName ?? parent.name) === node;
  return false;
};

export const memberOf = (node: ts.Node): { of: ts.Expression; member: string } | undefined => {
  if (ts.isPropertyAccessExpression(node)) return { of: node.expression, member: node.name.text };
  if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) return { of: node.expression, member: node.argumentExpression.text };
  return undefined;
};

const literalIndex = (node: ts.Node | undefined): boolean =>
  node !== undefined && (ts.isNumericLiteral(node) || (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)));

const wrappingAt = (node: ts.Node): boolean => ts.isCallExpression(node) && memberOf(node.expression)?.member === "at" && !literalIndex(node.arguments[0]);

const POWERS = new Set([ts.SyntaxKind.AsteriskAsteriskToken, ts.SyntaxKind.AsteriskAsteriskEqualsToken]);

const needsType = (node: ts.Node): boolean =>
  (ts.isElementAccessExpression(node) && !ts.isStringLiteralLike(node.argumentExpression) && !literalIndex(node.argumentExpression)) || (ts.isBinaryExpression(node) && POWERS.has(node.operatorToken.kind));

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
  const called = ts.isCallExpression(node) ? memberOf(node.expression) : undefined;
  return called !== undefined && MUTATORS.has(called.member) ? [called.of] : [];
};

const isTemplatePart = (node: ts.Node): node is ts.TemplateLiteralLikeNode => ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node);

type Refused = Map<number, string>;

const LONGEST = 60;

const refuserOf = (file: ts.SourceFile, refused: Refused) => (node: ts.Node): void => {
  const line = file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
  const { parent } = node;
  const made = ts.isNewExpression(parent) && parent.expression === node;
  const text = (ts.isIdentifier(node) && (ts.isPropertyAccessExpression(parent) || made) ? parent : node).getText(file).replace(/\s+/gu, " ");
  if (!refused.has(line)) refused.set(line, text.length > LONGEST ? `${text.slice(0, LONGEST - 1)}…` : text);
};

export const TYPES: ts.CompilerOptions = {
  strict: true,
  noEmit: true,
  erasableSyntaxOnly: true,
  noErrorTruncation: true,
  allowImportingTsExtensions: true,
  skipLibCheck: true,
  types: [],
  lib: ["lib.es2024.d.ts"],
  target: ts.ScriptTarget.ES2024,
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
};

const refuseByType = (files: Map<string, Refused>, program: ts.Program): void => {
  const checker = program.getTypeChecker();
  const has = (node: ts.Expression, flags: ts.TypeFlags): boolean => {
    const type = checker.getTypeAtLocation(node);
    const known = checker.getBaseConstraintOfType(type) ?? type;
    return (known.isUnion() ? known.types : [known]).every((each) => (each.flags & flags) !== 0);
  };
  for (const [path, refused] of files) {
    const file = program.getSourceFile(path) as ts.SourceFile;
    const refuse = refuserOf(file, refused);
    const visit = (node: ts.Node): void => {
      if (needsType(node)) {
        const allowed = ts.isElementAccessExpression(node) ? has(node.argumentExpression, ts.TypeFlags.NumberLike) : has((node as ts.BinaryExpression).left, ts.TypeFlags.BigIntLike);
        if (!allowed) refuse(node);
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
  }
};

const readOne = (path: string, start: string, sources: Sources, imported: (path: string) => void): { refused: Refused; typed: boolean } => {
  const folder = dirname(start);
  const { file, checker } = parsed(path, sources.get(path) ?? "");
  const refused: Refused = new Map();
  let typed = false;
  const refuse = refuserOf(file, refused);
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
    if (target?.endsWith(".implementation.ts") === true && target !== start) {
      refuse(specifier);
      return;
    }
    if (follow && target?.endsWith(".ts") === true && sources.has(target)) imported(target);
    else refuse(node);
  };
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) {
      if (node.importClause?.isTypeOnly !== true) moduleOf(node, node.moduleSpecifier, true);
      const names = node.importClause?.namedBindings;
      if (names !== undefined && ts.isNamedImports(names)) for (const { propertyName, name } of names.elements) if (FORBIDDEN.includes((propertyName ?? name).text)) refuse(propertyName ?? name);
      return;
    }
    if (ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined) {
      if (!node.isTypeOnly) moduleOf(node, node.moduleSpecifier, false);
      if (node.exportClause !== undefined && ts.isNamedExports(node.exportClause)) for (const { propertyName, name } of node.exportClause.elements) if (FORBIDDEN.includes((propertyName ?? name).text)) refuse(propertyName ?? name);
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
    if (needsType(node)) typed = true;
    const banned = wrappingAt(node) || ts.isMetaProperty(node) || ts.isWithStatement(node) || ts.isDebuggerStatement(node) || ts.isConstructorDeclaration(node);
    if (dynamic || computedKey || banned) refuse(node);
    if (ts.isVariableStatement(node) && ts.isSourceFile(node.parent) && (node.declarationList.flags & ts.NodeFlags.BlockScoped) !== ts.NodeFlags.Const) refuse(node);
    if (!ts.isSourceFile(scopeOf(node) ?? file) && changedBy(node).some(moduleLevel)) refuse(node);
    if (ts.isIdentifier(node)) {
      if (FORBIDDEN.includes(node.text) || (fromMachine(node.text) && memberName(node))) refuse(node);
      else if (isReference(node) && !declaredHere(node) && !allowedGlobal(node)) refuse(node);
    }
    if ((ts.isStringLiteralLike(node) || isTemplatePart(node)) && holdsForbidden(node.text)) refuse(node);
    if (ts.isStringLiteralLike(node) && fromMachine(node.text) && memberName(node)) refuse(node);
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { refused, typed };
};

const readAll = (start: string, sources: Sources): { files: Map<string, Refused>; typed: Set<string> } => {
  const folder = dirname(start);
  const files = new Map<string, Refused>();
  const typed = new Set<string>();
  if (!sources.has(start)) return { files, typed };
  if (trusted(folder, start)) return { files: files.set(start, new Map()), typed };
  const queue = [start];
  const seen = new Set(queue);
  for (const path of queue) {
    const read = readOne(path, start, sources, (next) => {
      if (seen.has(next)) return;
      seen.add(next);
      queue.push(next);
    });
    files.set(path, read.refused);
    if (read.typed) typed.add(path);
  }
  return { files, typed };
};

export const implementationFiles = (start: string, sources: Sources): string[] => [...readAll(start, sources).files.keys()];

export interface ImpurePlace {
  place: string;
  found: string;
}

export const placesIn = (start: string, sources: Sources, programOf: () => ts.Program): { files: string[]; impure: ImpurePlace[] } => {
  const { files, typed } = readAll(start, sources);
  const toType = new Map([...files].filter(([path]) => typed.has(path)));
  if (toType.size > 0) refuseByType(toType, programOf());
  const impure = [...files].flatMap(([path, refused]) => [...refused].sort(([left], [right]) => left - right).map(([line, found]) => ({ place: `${path}:${String(line)}`, found })));
  return { files: [...files.keys()], impure };
};
