import { ExpressionError, type Token, tokenize } from "./tokenize.ts";

export interface Path {
  kind: "path";
  segments: string[];
}

export type Expression =
  | { kind: "number"; text: string }
  | { kind: "string"; value: string }
  | { kind: "boolean"; value: boolean }
  | { kind: "null" }
  | Path
  | { kind: "sum"; list: Path; variable: string; body: Expression }
  | { kind: "unary"; operator: "!" | "-"; operand: Expression }
  | { kind: "binary"; operator: BinaryOperator; left: Expression; right: Expression };

export type BinaryOperator = "||" | "&&" | "===" | "!==" | "<" | "<=" | ">" | ">=" | "+" | "-" | "*";

export type Parsed = { ok: true; expression: Expression } | { ok: false; at: number; message: string };

const KEYWORDS = new Set(["sum", "true", "false", "null"]);
const COMPARISONS: BinaryOperator[] = ["===", "!==", "<", "<=", ">", ">="];

const describe = (token: Token): string => (token.kind === "end" ? "the end of the expression" : token.kind === "string" ? `'${token.text}'` : token.text);

const parseTokens = (tokens: Token[]): Expression => {
  let index = 0;
  const peek = (): Token => tokens[index] ?? tokens[tokens.length - 1]!;
  const take = (): Token => {
    const token = peek();
    index += 1;
    return token;
  };
  const is = (text: string): boolean => peek().kind === "symbol" && peek().text === text;
  const expect = (text: string): void => {
    if (!is(text)) throw new ExpressionError(peek().at, `expected ${text}, found ${describe(peek())}`);
    take();
  };
  const identifier = (): string => {
    const token = peek();
    if (token.kind !== "identifier" || KEYWORDS.has(token.text)) throw new ExpressionError(token.at, `expected a name, found ${describe(token)}`);
    return take().text;
  };
  const path = (): Path => {
    const segments = [identifier()];
    while (is(".")) {
      take();
      segments.push(identifier());
    }
    return { kind: "path", segments };
  };
  const chain = (operand: () => Expression, operators: BinaryOperator[]) => (): Expression => {
    let left = operand();
    while (peek().kind === "symbol" && (operators as string[]).includes(peek().text)) {
      const operator = take().text as BinaryOperator;
      left = { kind: "binary", operator, left, right: operand() };
    }
    return left;
  };
  const primary = (): Expression => {
    const token = peek();
    if (token.kind === "number") return { kind: "number", text: take().text };
    if (token.kind === "string") return { kind: "string", value: take().text };
    if (token.kind === "identifier" && (token.text === "true" || token.text === "false")) return { kind: "boolean", value: take().text === "true" };
    if (token.kind === "identifier" && token.text === "null") {
      take();
      return { kind: "null" };
    }
    if (token.kind === "identifier" && token.text === "sum") {
      take();
      expect("(");
      const list = path();
      expect(",");
      const variable = identifier();
      expect("=>");
      const body = or();
      expect(")");
      return { kind: "sum", list, variable, body };
    }
    if (is("(")) {
      take();
      const inner = or();
      expect(")");
      return inner;
    }
    if (token.kind === "identifier") return path();
    throw new ExpressionError(token.at, `expected a value, found ${describe(token)}`);
  };
  const unary = (): Expression => (is("!") || is("-") ? { kind: "unary", operator: take().text as "!" | "-", operand: unary() } : primary());
  const additive = chain(chain(unary, ["*"]), ["+", "-"]);
  const comparison = (): Expression => {
    const left = additive();
    if (peek().kind !== "symbol" || !(COMPARISONS as string[]).includes(peek().text)) return left;
    const operator = take().text as BinaryOperator;
    return { kind: "binary", operator, left, right: additive() };
  };
  const or: () => Expression = chain(chain(comparison, ["&&"]), ["||"]);
  const expression = or();
  if (peek().kind !== "end") throw new ExpressionError(peek().at, `expected the end of the expression, found ${describe(peek())}`);
  return expression;
};

export const parseExpression = (source: string): Parsed => {
  try {
    return { ok: true, expression: parseTokens(tokenize(source)) };
  } catch (error) {
    if (error instanceof ExpressionError) return { ok: false, at: error.at, message: error.message };
    throw error;
  }
};
