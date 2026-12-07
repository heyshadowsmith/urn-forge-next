import { add, compare, type Decimal, decimal, multiply, subtract } from "./decimal.ts";
import type { BinaryOperator, Expression, Path } from "./parse.ts";

class EvaluationError extends Error {}

class Composite {
  readonly value: object;

  constructor(value: object) {
    this.value = value;
  }
}

type Value = Decimal | string | boolean | null | Composite;
type Scope = Map<string, unknown>;

export const camel = (name: string): string => name.replace(/-([a-z0-9])/g, (_, letter: string) => letter.toUpperCase());

export const rootName = (urn: string): string => camel(urn.slice(urn.lastIndexOf(":") + 1));

const isDecimal = (value: Value): value is Decimal => typeof value === "object" && value !== null && !(value instanceof Composite);

const lift = (value: unknown): Value => {
  if (value === undefined || value === null) return null;
  if (typeof value === "number" && !Number.isFinite(value)) throw new EvaluationError(`${String(value)} is not an exact decimal`);
  if (typeof value === "bigint" || typeof value === "number") return decimal(value);
  if (typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "object") return new Composite(value);
  throw new EvaluationError(`a ${typeof value} is not a value`);
};

const member = (value: unknown, segment: string): unknown => {
  if (segment === "length") {
    if (!Array.isArray(value)) throw new EvaluationError(".length needs an array");
    return BigInt(value.length);
  }
  if (typeof value !== "object" || value === null) throw new EvaluationError(`${segment} is read from a value with no fields`);
  const key = Object.keys(value).find((name) => camel(name) === segment);
  return key === undefined ? null : (value as Record<string, unknown>)[key];
};

const read = (path: Path, root: string, record: unknown, scope: Scope): unknown => {
  const [head = "", ...rest] = path.segments;
  if (!scope.has(head) && head !== root) throw new EvaluationError(`${head} is not the root or a sum variable`);
  return rest.reduce(member, scope.has(head) ? scope.get(head) : record);
};

const number = (value: Value): Decimal => {
  if (!isDecimal(value)) throw new EvaluationError("arithmetic needs numbers");
  return value;
};

const boolean = (value: Value): boolean => {
  if (typeof value !== "boolean") throw new EvaluationError("logic needs booleans");
  return value;
};

const codePoints = (text: string): number[] => [...text].map((char) => char.codePointAt(0) ?? 0);

const order = (left: Value, right: Value): number => {
  if (isDecimal(left) && isDecimal(right)) return compare(left, right);
  if (typeof left !== "string" || typeof right !== "string") throw new EvaluationError("ordering needs two numbers or two strings");
  const [a, b] = [codePoints(left), codePoints(right)];
  const at = a.findIndex((point, index) => point !== b[index]);
  if (at === -1) return a.length - b.length;
  return at >= b.length ? 1 : (a[at] ?? 0) - (b[at] ?? 0);
};

const equal = (left: Value, right: Value): boolean => {
  if (isDecimal(left) && isDecimal(right)) return compare(left, right) === 0;
  if (left instanceof Composite && right instanceof Composite) return left.value === right.value;
  return left === right;
};

const binary = (operator: BinaryOperator, left: () => Value, right: () => Value): Value => {
  if (operator === "&&") return boolean(left()) && boolean(right());
  if (operator === "||") return boolean(left()) || boolean(right());
  const [a, b] = [left(), right()];
  if (operator === "===") return equal(a, b);
  if (operator === "!==") return !equal(a, b);
  if (operator === "+") return add(number(a), number(b));
  if (operator === "-") return subtract(number(a), number(b));
  if (operator === "*") return multiply(number(a), number(b));
  const sign = order(a, b);
  return operator === "<" ? sign < 0 : operator === "<=" ? sign <= 0 : operator === ">" ? sign > 0 : sign >= 0;
};

const evaluate = (expression: Expression, root: string, record: unknown, scope: Scope): Value => {
  const go = (inner: Expression, innerScope: Scope = scope): Value => evaluate(inner, root, record, innerScope);
  switch (expression.kind) {
    case "number":
      return decimal(expression.text);
    case "string":
    case "boolean":
      return expression.value;
    case "null":
      return null;
    case "path":
      return lift(read(expression, root, record, scope));
    case "sum": {
      const list = read(expression.list, root, record, scope);
      if (!Array.isArray(list)) throw new EvaluationError("sum needs an array");
      return list.reduce<Decimal>((total, element) => add(total, number(go(expression.body, new Map(scope).set(expression.variable, element)))), decimal(0n));
    }
    case "unary":
      return expression.operator === "!" ? !boolean(go(expression.operand)) : subtract(decimal(0n), number(go(expression.operand)));
    case "binary":
      return binary(expression.operator, () => go(expression.left), () => go(expression.right));
  }
};

export const holds = (expression: Expression, root: string, record: Record<string, unknown>): boolean => {
  try {
    return evaluate(expression, root, record, new Map()) === true;
  } catch (error) {
    if (error instanceof EvaluationError) return false;
    throw error;
  }
};
