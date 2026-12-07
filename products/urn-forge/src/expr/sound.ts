import type { Expression } from "./parse.ts";

export interface Field {
  type: "string" | "integer" | "number" | "boolean" | "array" | "object";
  items?: Field;
  properties?: Record<string, Field>;
}

type Type = Field["type"] | "null";
type Scope = Map<string, Field | undefined>;

class Unsound extends Error {}

const camel = (name: string): string => name.replace(/-([a-z0-9])/g, (_, letter: string) => letter.toUpperCase());

const numeric = (type: Type): boolean => type === "integer" || type === "number";

const field = (segments: string[], root: string, shape: Record<string, Field>, scope: Scope): Field => {
  const [head = "", ...rest] = segments;
  if (!scope.has(head) && head !== root) throw new Unsound(`${head} is not the root ${root} or a sum variable`);
  const start = scope.has(head) ? scope.get(head) : { type: "object" as const, properties: shape };
  if (start === undefined) throw new Unsound(`${head} reads an array with no declared items`);
  return rest.reduce<[Field, string]>(
    ([node, name], segment) => {
      if (segment === "length" && node.type === "array") return [{ type: "integer" }, segment];
      const key = Object.keys(node.properties ?? {}).find((candidate) => camel(candidate) === segment);
      const next = key === undefined ? undefined : node.properties?.[key];
      if (next === undefined) throw new Unsound(`${name} has no field ${segment}`);
      return [next, segment];
    },
    [start, head],
  )[0];
};

const typeOf = (expression: Expression, root: string, shape: Record<string, Field>, scope: Scope): Type => {
  const go = (inner: Expression, innerScope: Scope = scope): Type => typeOf(inner, root, shape, innerScope);
  switch (expression.kind) {
    case "number":
      return expression.text.includes(".") ? "number" : "integer";
    case "string":
    case "boolean":
    case "null":
      return expression.kind;
    case "path":
      return field(expression.segments, root, shape, scope).type;
    case "sum": {
      const list = field(expression.list.segments, root, shape, scope);
      if (list.type !== "array") throw new Unsound(`sum needs an array, not ${list.type}`);
      const body = go(expression.body, new Map(scope).set(expression.variable, list.items));
      if (!numeric(body)) throw new Unsound(`sum needs a numeric body, not ${body}`);
      return body;
    }
    case "unary": {
      const operand = go(expression.operand);
      if (expression.operator === "!" && operand !== "boolean") throw new Unsound(`! needs a boolean, not ${operand}`);
      if (expression.operator === "-" && !numeric(operand)) throw new Unsound(`- needs a number, not ${operand}`);
      return operand;
    }
    case "binary": {
      const [left, right] = [go(expression.left), go(expression.right)];
      const both = `${left} and ${right}`;
      switch (expression.operator) {
        case "&&":
        case "||":
          if (left !== "boolean" || right !== "boolean") throw new Unsound(`&& and || need booleans, not ${both}`);
          return "boolean";
        case "===":
        case "!==":
          if (left !== right && left !== "null" && right !== "null" && !(numeric(left) && numeric(right))) throw new Unsound(`=== and !== compare ${left} with ${right}`);
          return "boolean";
        case "+":
        case "-":
        case "*":
          if (!numeric(left) || !numeric(right)) throw new Unsound(`+ - * need numbers, not ${both}`);
          return left === "integer" && right === "integer" ? "integer" : "number";
        default:
          if (!(numeric(left) && numeric(right)) && !(left === "string" && right === "string")) throw new Unsound(`< <= > >= order ${left} with ${right}`);
          return "boolean";
      }
    }
  }
};

export const soundness = (expression: Expression, root: string, shape: Record<string, Field>): string | undefined => {
  try {
    const type = typeOf(expression, root, shape, new Map());
    return type === "boolean" ? undefined : `the result is ${type}, not boolean`;
  } catch (error) {
    if (error instanceof Unsound) return error.message;
    throw error;
  }
};
