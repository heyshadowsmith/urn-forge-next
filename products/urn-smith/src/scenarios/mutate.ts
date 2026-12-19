import ts from "typescript";

export type Mutant = { line: number; change: string; source: string };

const OPPOSITES: Partial<Record<ts.SyntaxKind, string[]>> = {
  [ts.SyntaxKind.LessThanToken]: ["<=", ">="],
  [ts.SyntaxKind.LessThanEqualsToken]: ["<", ">"],
  [ts.SyntaxKind.GreaterThanToken]: [">=", "<="],
  [ts.SyntaxKind.GreaterThanEqualsToken]: [">", "<"],
  [ts.SyntaxKind.EqualsEqualsEqualsToken]: ["!=="],
  [ts.SyntaxKind.ExclamationEqualsEqualsToken]: ["==="],
  [ts.SyntaxKind.PlusToken]: ["-"],
  [ts.SyntaxKind.MinusToken]: ["+"],
  [ts.SyntaxKind.AsteriskToken]: ["/"],
  [ts.SyntaxKind.SlashToken]: ["*"],
  [ts.SyntaxKind.PercentToken]: ["*"],
};
const ARITHMETIC = new Set(["add", "negate", "multiply", "divide", "pow", "sqrt"]);
const DECIMAL = /^-?\d+(\.\d+)?$/u;

const shifted = (text: string, by: bigint): string => {
  const [whole = "", fraction = ""] = text.split(".");
  const scale = fraction.length;
  const units = BigInt(`${whole}${fraction}`) + by * 10n ** BigInt(scale);
  if (scale === 0) return units.toString();
  const digits = (units < 0n ? -units : units).toString().padStart(scale + 1, "0");
  return `${units < 0n ? "-" : ""}${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
};

const fixed = (node: ts.Node): boolean => {
  const { parent } = node;
  if ("name" in parent && parent.name === node) return true;
  for (let at: ts.Node | undefined = parent; at !== undefined; at = at.parent) {
    if (ts.isTypeNode(at) || ts.isImportDeclaration(at) || ts.isExportDeclaration(at)) return true;
  }
  return false;
};

export const mutantsOf = (source: string): Mutant[] => {
  const file = ts.createSourceFile("implementation.ts", source, ts.ScriptTarget.Latest, true);
  const mutants: Mutant[] = [];
  const replace = (from: ts.Node, text: string): void => {
    const start = from.getStart(file);
    mutants.push({
      line: file.getLineAndCharacterOfPosition(start).line + 1,
      change: `\`${from.getText(file)}\` to \`${text}\``,
      source: `${source.slice(0, start)}${text}${source.slice(from.getEnd())}`,
    });
  };
  const visit = (node: ts.Node): void => {
    ts.forEachChild(node, visit);
    if (ts.isBinaryExpression(node)) {
      for (const text of OPPOSITES[node.operatorToken.kind] ?? []) replace(node.operatorToken, text);
    } else if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && ARITHMETIC.has(node.expression.name.text)) {
      replace(node, node.expression.expression.getText(file));
    } else if (node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.FalseKeyword) {
      if (!fixed(node)) replace(node, node.kind === ts.SyntaxKind.TrueKeyword ? "false" : "true");
    } else if (ts.isNumericLiteral(node) || ts.isStringLiteral(node)) {
      if (!fixed(node) && DECIMAL.test(node.text)) {
        const quote = ts.isStringLiteral(node) ? node.getText(file).charAt(0) : "";
        for (const by of [1n, -1n]) replace(node, `${quote}${shifted(node.text, by)}${quote}`);
      }
    } else if (ts.isConditionalExpression(node)) {
      replace(node, node.whenTrue.getText(file));
      replace(node, node.whenFalse.getText(file));
    } else if (ts.isIfStatement(node)) {
      replace(node.expression, "true");
      replace(node.expression, "false");
    }
  };
  visit(file);
  return mutants;
};

export const operationLines = (source: string): Map<string, [number, number]> => {
  const file = ts.createSourceFile("implementation.ts", source, ts.ScriptTarget.Latest, true);
  const lineOf = (position: number): number => file.getLineAndCharacterOfPosition(position).line + 1;
  const ranges = new Map<string, [number, number]>();
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      let value = declaration.initializer;
      while (value !== undefined && (ts.isAsExpression(value) || ts.isSatisfiesExpression(value) || ts.isParenthesizedExpression(value))) value = value.expression;
      if (!ts.isIdentifier(declaration.name) || declaration.name.text !== "implementation" || value === undefined || !ts.isObjectLiteralExpression(value)) continue;
      for (const property of value.properties) {
        const { name } = property;
        if (name === undefined || !(ts.isIdentifier(name) || ts.isStringLiteral(name))) continue;
        ranges.set(name.text, [lineOf(property.getStart(file)), lineOf(property.getEnd())]);
      }
    }
  }
  return ranges;
};
