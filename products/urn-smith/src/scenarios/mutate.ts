import ts from "typescript";

export interface Mutant {
  line: number;
  function: string;
  operation: boolean;
  from: string;
  to: string;
  occurrence: number;
  source: string;
}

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
const LOGICAL: Partial<Record<ts.SyntaxKind, string>> = { [ts.SyntaxKind.AmpersandAmpersandToken]: "||", [ts.SyntaxKind.BarBarToken]: "&&" };
const PAIRS = new Map([["some", "every"], ["every", "some"]]);
const MODES = new Map([...["down", "up", "floor", "ceiling", "half-even"].map((mode): [string, string] => [mode, "half-up"]), ["half-up", "half-even"]]);
const DECIMAL = /^-?\d+(\.\d+)?$/u;

const steppedBy = (text: string, by: bigint): string => {
  const [whole = "", fraction = ""] = text.split(".");
  const scale = fraction.length;
  const units = BigInt(`${whole}${fraction}`) + by;
  if (scale === 0) return units.toString();
  const digits = (units < 0n ? -units : units).toString().padStart(scale + 1, "0");
  return `${units < 0n ? "-" : ""}${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
};

const shifted = (text: string, by: bigint): string => steppedBy(text, by * 10n ** BigInt((text.split(".")[1] ?? "").length));

const fixed = (node: ts.Node): boolean => {
  const { parent } = node;
  if ("name" in parent && parent.name === node) return true;
  for (let at: ts.Node | undefined = parent; at !== undefined; at = at.parent) {
    if (ts.isTypeNode(at) || ts.isImportDeclaration(at) || ts.isExportDeclaration(at)) return true;
  }
  return false;
};

export const implementationProperties = (file: ts.SourceFile): Map<string, ts.ObjectLiteralElementLike> => {
  const properties = new Map<string, ts.ObjectLiteralElementLike>();
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      let value = declaration.initializer;
      while (value !== undefined && (ts.isAsExpression(value) || ts.isSatisfiesExpression(value) || ts.isParenthesizedExpression(value))) value = value.expression;
      if (!ts.isIdentifier(declaration.name) || declaration.name.text !== "implementation" || value === undefined || !ts.isObjectLiteralExpression(value)) continue;
      for (const property of value.properties) {
        const { name } = property;
        if (name !== undefined && (ts.isIdentifier(name) || ts.isStringLiteral(name))) properties.set(name.text, property);
      }
    }
  }
  return properties;
};

const comparedWithZero = ({ parent }: ts.Node): boolean =>
  ts.isBinaryExpression(parent) &&
  [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(parent.operatorToken.kind) &&
  [parent.left, parent.right].some((side) => ts.isNumericLiteral(side) && side.text === "0");

const ORDERS = new Set([ts.SyntaxKind.LessThanToken, ts.SyntaxKind.LessThanEqualsToken, ts.SyntaxKind.GreaterThanToken, ts.SyntaxKind.GreaterThanEqualsToken]);
const STRICT = new Set([ts.SyntaxKind.LessThanToken, ts.SyntaxKind.GreaterThanToken]);

const bare = (node: ts.Expression): ts.Expression => (ts.isParenthesizedExpression(node) ? bare(node.expression) : node);

const orderOf = (node: ts.Expression): { sides: [string, string]; operator: ts.Node; zero?: ts.Node } | undefined => {
  const test = bare(node);
  if (!ts.isBinaryExpression(test) || !ORDERS.has(test.operatorToken.kind)) return undefined;
  const { left, right, operatorToken: operator } = test;
  if (!ts.isCallExpression(left) || !ts.isPropertyAccessExpression(left.expression) || left.expression.name.text !== "compare") return { sides: [left.getText(), right.getText()], operator };
  const [other] = left.arguments;
  return other === undefined || right.getText() !== "0" ? undefined : { sides: [left.expression.expression.getText(), other.getText()], operator, zero: right };
};

const samePair = (left: string[], right: string[]): boolean => left.length === right.length && left.toSorted().join("\n") === right.toSorted().join("\n");

const EVEN: Partial<Record<ts.SyntaxKind, [string, string]>> = {
  [ts.SyntaxKind.LessThanToken]: ["<=", "1"],
  [ts.SyntaxKind.LessThanEqualsToken]: ["<", "-1"],
  [ts.SyntaxKind.GreaterThanToken]: [">=", "-1"],
  [ts.SyntaxKind.GreaterThanEqualsToken]: [">", "1"],
};

const evenIn = (node: ts.Node): [ts.Node, string][] => {
  if (!ts.isConditionalExpression(node)) return [];
  const order = orderOf(node.condition);
  if (order === undefined || !samePair(order.sides, [node.whenTrue.getText(), node.whenFalse.getText()])) return [];
  const [operator, zero] = EVEN[order.operator.kind]!;
  return [[order.operator, operator], ...(order.zero === undefined ? [] : [[order.zero, zero] as [ts.Node, string]])];
};

const comparatorSides = (node: ts.Node): ts.Expression[] | undefined => {
  if (!ts.isConditionalExpression(node)) return undefined;
  const last = bare(node.whenFalse);
  if (!ts.isConditionalExpression(last)) return undefined;
  const [first, second] = [bare(node.condition), bare(last.condition)];
  const [before, after] = [orderOf(first), orderOf(second)];
  if (before === undefined || after === undefined || before.zero !== undefined || after.zero !== undefined || ![before, after].every(({ operator }) => STRICT.has(operator.kind)) || !samePair(before.sides, after.sides)) return undefined;
  const isReversed = (before.operator.kind === after.operator.kind) === (before.sides[0] === after.sides[0]);
  const gives = [node.whenTrue, last.whenTrue, last.whenFalse].map((each) => each.getText());
  return !isReversed && samePair(gives.slice(0, 2), ["-1", "1"]) && gives[2] === "0" ? [(first as ts.BinaryExpression).left, (first as ts.BinaryExpression).right] : undefined;
};

const namesIn = (file: ts.SourceFile): Map<ts.Node, string> => {
  const names = new Map<ts.Node, string>();
  for (const statement of file.statements) {
    if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) names.set(declaration, declaration.name.getText(file));
    else if ((ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name !== undefined) names.set(statement, statement.name.text);
  }
  return names;
};

const numbered = (mutants: Mutant[]): Mutant[] => {
  const alike = Map.groupBy(mutants, (mutant) => JSON.stringify([mutant.function, mutant.from, mutant.to]));
  for (const group of alike.values()) for (const [index, mutant] of group.sort((left, right) => left.occurrence - right.occurrence).entries()) mutant.occurrence = index + 1;
  return mutants;
};

export const changeOf = ({ from, to }: Mutant): string => `\`${from}\` to \`${to}\``;

export const numbersIn = (source: string): string[] => {
  const found = new Set<string>();
  const visit = (node: ts.Node): void => {
    if ((ts.isNumericLiteral(node) || ts.isStringLiteral(node)) && !fixed(node) && DECIMAL.test(node.text)) for (const by of [0n, 1n, -1n]) found.add(steppedBy(node.text, by));
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile("implementation.ts", source, ts.ScriptTarget.Latest, true));
  return [...found];
};

const yearOf = (node: ts.Node): string | undefined => {
  if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression) || node.expression.name.text !== "slice") return undefined;
  const [start, end] = node.arguments;
  return node.arguments.length === 2 && start?.getText() === "0" && end?.getText() === "4" ? `${node.expression.getText()}(0, 7)` : undefined;
};

export const mutantsOf = (source: string): Mutant[] => {
  const file = ts.createSourceFile("implementation.ts", source, ts.ScriptTarget.Latest, true);
  const mutants: Mutant[] = [];
  const operations = new Map([...implementationProperties(file)].map(([name, property]): [ts.Node, string] => [property, name]));
  const names = namesIn(file);
  const placeOf = (node: ts.Node): { function: string; operation: boolean } => {
    for (let at: ts.Node | undefined = node; at !== undefined; at = at.parent) {
      const operation = operations.get(at);
      if (operation !== undefined) return { function: operation, operation: true };
      const name = names.get(at);
      if (name !== undefined) return { function: name, operation: false };
    }
    return { function: "", operation: false };
  };
  const even = new Map<ts.Node, string>();
  const replace = (from: ts.Node, text: string): void => {
    if (even.get(from) === text) return;
    const start = from.getStart(file);
    mutants.push({
      line: file.getLineAndCharacterOfPosition(start).line + 1,
      ...placeOf(from),
      from: from.getText(file),
      to: text,
      occurrence: start,
      source: `${source.slice(0, start)}${text}${source.slice(from.getEnd())}`,
    });
  };
  const visit = (node: ts.Node): void => {
    const year = yearOf(node);
    if (year !== undefined) {
      visit((node as ts.CallExpression).expression);
      replace(node, year);
      return;
    }
    const sides = comparatorSides(node);
    if (sides !== undefined) {
      for (const side of sides) visit(side);
      replace(node, `-(${node.getText(file)})`);
      return;
    }
    for (const [place, text] of evenIn(node)) even.set(place, text);
    ts.forEachChild(node, visit);
    if (ts.isBinaryExpression(node)) {
      const { kind } = node.operatorToken;
      for (const text of OPPOSITES[kind] ?? []) replace(node.operatorToken, text);
      const other = LOGICAL[kind];
      if (other !== undefined) replace(node.operatorToken, other);
      if (other !== undefined || kind === ts.SyntaxKind.QuestionQuestionToken) replace(node, node.left.getText(file));
      if (other !== undefined) replace(node, node.right.getText(file));
    } else if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.ExclamationToken) {
      replace(node, node.operand.getText(file));
    } else if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const { name, expression } = node.expression;
      const pair = PAIRS.get(name.text);
      if (ARITHMETIC.has(name.text)) replace(node, expression.getText(file));
      if (pair !== undefined) replace(name, pair);
      if (name.text === "compare" && !comparedWithZero(node)) replace(node, `-${node.getText(file)}`);
    } else if (node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.FalseKeyword) {
      if (!fixed(node)) replace(node, node.kind === ts.SyntaxKind.TrueKeyword ? "false" : "true");
    } else if (ts.isNumericLiteral(node) || ts.isStringLiteral(node)) {
      const quote = ts.isStringLiteral(node) ? node.getText(file).charAt(0) : "";
      const mode = quote === "" ? undefined : MODES.get(node.text);
      if (!fixed(node) && mode !== undefined) replace(node, `${quote}${mode}${quote}`);
      if (!fixed(node) && DECIMAL.test(node.text)) {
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
  return numbered(mutants);
};
