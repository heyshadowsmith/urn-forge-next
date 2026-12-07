export class ExpressionError extends Error {
  readonly at: number;

  constructor(at: number, message: string) {
    super(message);
    this.at = at;
  }
}

export interface Token {
  kind: "number" | "string" | "identifier" | "symbol" | "end";
  text: string;
  at: number;
}

const SYMBOLS = ["===", "!==", "<=", ">=", "=>", "||", "&&", "<", ">", "!", "+", "-", "*", "(", ")", ".", ","];

const NUMBER = /\d+(\.\d+)?/y;
const IDENTIFIER = /[A-Za-z][A-Za-z0-9]*/y;

const match = (source: string, at: number, regex: RegExp): string => {
  regex.lastIndex = at;
  return regex.exec(source)?.[0] ?? "";
};

const next = (source: string, at: number): Token => {
  const char = source.charAt(at);
  if (/\d/.test(char)) {
    const text = match(source, at, NUMBER);
    if (source.charAt(at + text.length) === ".") throw new ExpressionError(at + text.length, "a decimal point needs a digit after it");
    return { kind: "number", text, at };
  }
  if (/[A-Za-z]/.test(char)) return { kind: "identifier", text: match(source, at, IDENTIFIER), at };
  if (char === "'") {
    const end = source.indexOf("'", at + 1);
    if (end === -1) throw new ExpressionError(at, "a string has no closing quote");
    return { kind: "string", text: source.slice(at + 1, end), at };
  }
  const symbol = SYMBOLS.find((candidate) => source.startsWith(candidate, at));
  if (symbol === undefined) throw new ExpressionError(at, `${char} is not part of the expression language`);
  return { kind: "symbol", text: symbol, at };
};

const width = (token: Token): number => (token.kind === "string" ? token.text.length + 2 : token.text.length);

export const tokenize = (source: string): Token[] => {
  const tokens: Token[] = [];
  let at = 0;
  for (;;) {
    while (/\s/.test(source.charAt(at))) at += 1;
    if (at >= source.length) return [...tokens, { kind: "end", text: "", at }];
    const token = next(source, at);
    tokens.push(token);
    at += width(token);
  }
};
