import { dirname } from "node:path";
import ts from "typescript";
import { pathFrom } from "../paths.ts";
import { firstOnEachLine, isTrusted, type RefusedUse, type UseSeen, verdictOfUse } from "./uses.ts";

export type Sources = ReadonlyMap<string, string>;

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

const globalUse = (node: ts.Identifier): UseSeen => {
  const { parent, text: name } = node;
  if (ts.isCallExpression(parent) && parent.expression === node) return { kind: "called-name", name };
  if (ts.isNewExpression(parent) && parent.expression === node) return { kind: "made-name", name };
  return ts.isPropertyAccessExpression(parent) && parent.expression === node ? { kind: "read-name", name, member: parent.name.text } : { kind: "value-name", name };
};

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

const refuserOf = (path: string, file: ts.SourceFile, refused: RefusedUse[]) => (node: ts.Node): void => {
  const line = file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
  const { parent } = node;
  refused.push({ path, line, text: (ts.isIdentifier(node) && ts.isPropertyAccessExpression(parent) ? parent : node).getText(file) });
};

export const TYPES: ts.CompilerOptions = {
  strict: true,
  noEmit: true,
  allowImportingTsExtensions: true,
  skipLibCheck: true,
  types: [],
  lib: ["lib.es2024.d.ts"],
  target: ts.ScriptTarget.ES2024,
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
};

const refuseByType = (files: Map<string, RefusedUse[]>, program: ts.Program): void => {
  const checker = program.getTypeChecker();
  const has = (node: ts.Expression, flags: ts.TypeFlags): boolean => {
    const type = checker.getTypeAtLocation(node);
    const known = checker.getBaseConstraintOfType(type) ?? type;
    return (known.isUnion() ? known.types : [known]).every((each) => (each.flags & flags) !== 0);
  };
  for (const [path, refused] of files) {
    const file = program.getSourceFile(path) as ts.SourceFile;
    const refuse = refuserOf(path, file, refused);
    const visit = (node: ts.Node): void => {
      if (needsType(node)) {
        const fits = ts.isElementAccessExpression(node) ? has(node.argumentExpression, ts.TypeFlags.NumberLike) : has((node as ts.BinaryExpression).left, ts.TypeFlags.BigIntLike);
        if (verdictOfUse({ kind: "typed", fits }) === "refused") refuse(node);
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
  }
};

const readOne = (path: string, folder: string, sources: Sources, imported: (path: string) => void): { refused: RefusedUse[]; typed: boolean } => {
  const { file, checker } = parsed(path, sources.get(path) ?? "");
  const refused: RefusedUse[] = [];
  let typed = false;
  const refuse = refuserOf(path, file, refused);
  const judge = (node: ts.Node, use: UseSeen): void => {
    if (verdictOfUse(use) === "refused") refuse(node);
  };
  const construct = (node: ts.Node): void => {
    judge(node, { kind: "construct", name: ts.SyntaxKind[node.kind] });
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
  const moduleOf = (node: ts.Node, specifier: ts.Expression, follows: boolean): void => {
    const target = ts.isStringLiteral(specifier) ? located(path, specifier.text) : undefined;
    const use: UseSeen = { kind: "module", ...(target === undefined ? {} : { target }), beside: target !== undefined && dirname(target) === folder, follows, known: target !== undefined && sources.has(target) };
    judge(node, use);
    if (verdictOfUse(use) === "read") imported(target!);
  };
  const nameOf = (node: ts.Identifier): UseSeen => {
    if (memberName(node)) return { kind: "member-name", name: node.text };
    return isReference(node) && !declaredHere(node) ? globalUse(node) : { kind: "own-name", name: node.text };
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
      if (!node.isTypeOnly && ts.isExternalModuleReference(node.moduleReference)) construct(node);
      return;
    }
    if (ts.isHeritageClause(node)) {
      if (node.token === ts.SyntaxKind.ExtendsKeyword && ts.isClassLike(node.parent)) for (const type of node.types) visit(type.expression);
      return;
    }
    if (ts.isTypeNode(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;
    if (ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((modifier) => modifier.kind === ts.SyntaxKind.DeclareKeyword) === true) {
      construct(node);
      return;
    }
    const dynamic = ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword;
    const computedKey = ts.isBindingElement(node) && node.propertyName !== undefined && ts.isComputedPropertyName(node.propertyName);
    if (needsType(node)) typed = true;
    const banned = wrappingAt(node) || ts.isMetaProperty(node) || ts.isWithStatement(node) || ts.isDebuggerStatement(node) || ts.isConstructorDeclaration(node);
    if (dynamic || computedKey || banned) construct(node);
    if (ts.isVariableStatement(node) && ts.isSourceFile(node.parent) && (node.declarationList.flags & ts.NodeFlags.BlockScoped) !== ts.NodeFlags.Const) construct(node);
    if (!ts.isSourceFile(scopeOf(node) ?? file) && changedBy(node).some(moduleLevel)) construct(node);
    if (ts.isIdentifier(node)) judge(node, nameOf(node));
    if (ts.isStringLiteralLike(node) || isTemplatePart(node)) judge(node, { kind: "text", text: node.text, key: memberName(node) });
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { refused, typed };
};

const readAll = (start: string, sources: Sources): { files: Map<string, RefusedUse[]>; typed: Set<string> } => {
  const folder = dirname(start);
  const files = new Map<string, RefusedUse[]>();
  const typed = new Set<string>();
  if (!sources.has(start)) return { files, typed };
  if (isTrusted(start, true)) return { files: files.set(start, []), typed };
  const queue = [start];
  const seen = new Set(queue);
  for (const path of queue) {
    const read = readOne(path, folder, sources, (next) => {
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

export const placesIn = (start: string, sources: Sources, programOf: (files: string[]) => ts.Program): { files: string[]; impure: RefusedUse[] } => {
  const { files, typed } = readAll(start, sources);
  const toType = new Map([...files].filter(([path]) => typed.has(path)));
  if (toType.size > 0) refuseByType(toType, programOf([...toType.keys()]));
  const impure = [...files.values()].flatMap(firstOnEachLine);
  return { files: [...files.keys()], impure };
};
