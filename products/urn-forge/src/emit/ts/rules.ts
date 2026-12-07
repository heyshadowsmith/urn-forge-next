import { camel } from "../../expr/evaluate.ts";
import { decimal } from "../../expr/decimal.ts";
import type { Expression, Path } from "../../expr/parse.ts";
import type { Element, Field } from "../../ir/model.ts";

const HELPERS: Record<string, { needs: string[]; code: string[] }> = {
  Broken: { needs: [], code: ["class Broken extends Error {}"] },
  Exact: {
    needs: [],
    code: [
      "class Exact {",
      "  readonly units: bigint;",
      "  readonly scale: number;",
      "",
      "  constructor(units: bigint, scale: number) {",
      "    this.units = units;",
      "    this.scale = scale;",
      "  }",
      "}",
      "",
      "type Value = Exact | string | boolean | null | object;",
    ],
  },
  broken: { needs: ["Broken"], code: ["const broken = (): never => {", "  throw new Broken();", "};"] },
  exact: {
    needs: ["Exact", "broken"],
    code: [
      "const exact = (text: string): Exact => {",
      "  const parts = /^(-?)(\\d+)(?:\\.(\\d+))?(?:e([+-]?\\d+))?$/i.exec(text);",
      "  if (parts === null) return broken();",
      '  const [, sign = "", whole = "", fraction = "", power = "0"] = parts;',
      "  const units = BigInt(`${sign}${whole}${fraction}`);",
      "  const scale = fraction.length - Number(power);",
      "  return scale >= 0 ? new Exact(units, scale) : new Exact(units * 10n ** BigInt(-scale), 0);",
      "};",
    ],
  },
  lift: {
    needs: ["Exact", "exact", "broken"],
    code: [
      "const lift = (value: unknown): Value => {",
      "  if (value === undefined || value === null) return null;",
      "  if (typeof value === \"bigint\") return new Exact(value, 0);",
      "  if (typeof value === \"number\") return exact(String(value));",
      '  if (typeof value === "string" || typeof value === "boolean" || typeof value === "object") return value;',
      "  return broken();",
      "};",
    ],
  },
  member: {
    needs: ["broken"],
    code: [
      "const member = (value: unknown, key: string): unknown =>",
      "  typeof value === \"object\" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>)[key] : broken();",
    ],
  },
  length: { needs: ["Exact", "broken"], code: ["const length = (value: unknown): Exact => (Array.isArray(value) ? new Exact(BigInt(value.length), 0) : broken());"] },
  number: { needs: ["Exact", "broken"], code: ["const number = (value: Value): Exact => (value instanceof Exact ? value : broken());"] },
  truth: { needs: ["Exact", "broken"], code: ['const truth = (value: Value): boolean => (typeof value === "boolean" ? value : broken());'] },
  aligned: {
    needs: ["Exact", "number"],
    code: [
      "const aligned = (left: Value, right: Value): [bigint, bigint, number] => {",
      "  const [a, b] = [number(left), number(right)];",
      "  const scale = Math.max(a.scale, b.scale);",
      "  return [a.units * 10n ** BigInt(scale - a.scale), b.units * 10n ** BigInt(scale - b.scale), scale];",
      "};",
    ],
  },
  add: {
    needs: ["aligned"],
    code: ["const add = (left: Value, right: Value): Exact => {", "  const [a, b, scale] = aligned(left, right);", "  return new Exact(a + b, scale);", "};"],
  },
  subtract: {
    needs: ["aligned"],
    code: ["const subtract = (left: Value, right: Value): Exact => {", "  const [a, b, scale] = aligned(left, right);", "  return new Exact(a - b, scale);", "};"],
  },
  multiply: {
    needs: ["number"],
    code: [
      "const multiply = (left: Value, right: Value): Exact => {",
      "  const [a, b] = [number(left), number(right)];",
      "  return new Exact(a.units * b.units, a.scale + b.scale);",
      "};",
    ],
  },
  order: {
    needs: ["aligned", "broken"],
    code: [
      "const order = (left: Value, right: Value): number => {",
      "  if (left instanceof Exact && right instanceof Exact) {",
      "    const [a, b] = aligned(left, right);",
      "    return a < b ? -1 : a > b ? 1 : 0;",
      "  }",
      '  if (typeof left !== "string" || typeof right !== "string") return broken();',
      "  const [a, b] = [[...left].map((char) => char.codePointAt(0) ?? 0), [...right].map((char) => char.codePointAt(0) ?? 0)];",
      "  const at = a.findIndex((point, index) => point !== b[index]);",
      "  if (at === -1) return a.length - b.length;",
      "  return at >= b.length ? 1 : (a[at] ?? 0) - (b[at] ?? 0);",
      "};",
    ],
  },
  equal: {
    needs: ["order"],
    code: ["const equal = (left: Value, right: Value): boolean => (left instanceof Exact && right instanceof Exact ? order(left, right) === 0 : left === right);"],
  },
  sum: {
    needs: ["add", "broken"],
    code: [
      "const sum = (list: unknown, body: (element: unknown) => Value): Exact =>",
      "  Array.isArray(list) ? list.reduce<Exact>((total, element: unknown) => add(total, body(element)), new Exact(0n, 0)) : broken();",
    ],
  },
  holds: {
    needs: ["Exact", "Broken"],
    code: [
      "const holds = (rule: () => Value): boolean => {",
      "  try {",
      "    return rule() === true;",
      "  } catch (error) {",
      "    if (error instanceof Broken) return false;",
      "    throw error;",
      "  }",
      "};",
    ],
  },
};

const ORDER = Object.keys(HELPERS);

type Scope = Map<string, [name: string, element: Element | undefined]>;

const NO_META = { summary: "", domainIntent: "", examples: [], agentDirectives: [] };

class Compiler {
  readonly used = new Set<string>();
  readonly record: Element;

  constructor(shape: Field[]) {
    this.record = { type: "object", properties: shape, meta: NO_META };
  }

  use(name: string): string {
    if (!this.used.has(name)) {
      this.used.add(name);
      for (const need of HELPERS[name]?.needs ?? []) this.use(need);
    }
    return name;
  }

  read(path: Path, scope: Scope): [code: string, lifted: boolean] {
    const [head = "", ...rest] = path.segments;
    const start: [string, Element | undefined] = scope.get(head) ?? ["record", this.record];
    let [code, element] = start;
    let lifted = false;
    for (const segment of rest) {
      if (segment === "length" && element?.type === "array") {
        code = `${this.use("length")}(${code})`;
        element = undefined;
        lifted = true;
        continue;
      }
      const field = element?.properties?.find((candidate) => camel(candidate.name) === segment);
      if (field === undefined) throw new Error(`${path.segments.join(".")} does not name a declared field`);
      code = `${this.use("member")}(${code}, ${JSON.stringify(field.name)})`;
      element = field;
    }
    return [code, lifted];
  }

  list(path: Path, scope: Scope): [string, Element | undefined] {
    const [code] = this.read(path, scope);
    const [head = "", ...rest] = path.segments;
    let element: Element | undefined = scope.has(head) ? scope.get(head)?.[1] : this.record;
    for (const segment of rest) element = element?.properties?.find((candidate) => camel(candidate.name) === segment);
    return [code, element?.items];
  }

  compile(expression: Expression, scope: Scope = new Map()): string {
    const go = (inner: Expression): string => this.compile(inner, scope);
    switch (expression.kind) {
      case "number": {
        const { units, scale } = decimal(expression.text);
        return `new ${this.use("Exact")}(${units.toString()}n, ${String(scale)})`;
      }
      case "string":
        return JSON.stringify(expression.value);
      case "boolean":
        return String(expression.value);
      case "null":
        return "null";
      case "path": {
        const [code, lifted] = this.read(expression, scope);
        return lifted ? code : `${this.use("lift")}(${code})`;
      }
      case "sum": {
        const [list, items] = this.list(expression.list, scope);
        const name = `element${String(scope.size)}`;
        const body = this.compile(expression.body, new Map(scope).set(expression.variable, [name, items]));
        return `${this.use("sum")}(${list}, (${name}: unknown) => ${body})`;
      }
      case "unary":
        return expression.operator === "!" ? `!${this.use("truth")}(${go(expression.operand)})` : `${this.use("subtract")}(new ${this.use("Exact")}(0n, 0), ${go(expression.operand)})`;
      case "binary": {
        const [left, right] = [go(expression.left), go(expression.right)];
        switch (expression.operator) {
          case "&&":
          case "||":
            return `(${this.use("truth")}(${left}) ${expression.operator} ${this.use("truth")}(${right}))`;
          case "===":
            return `${this.use("equal")}(${left}, ${right})`;
          case "!==":
            return `!${this.use("equal")}(${left}, ${right})`;
          case "+":
            return `${this.use("add")}(${left}, ${right})`;
          case "-":
            return `${this.use("subtract")}(${left}, ${right})`;
          case "*":
            return `${this.use("multiply")}(${left}, ${right})`;
          default:
            return `${this.use("order")}(${left}, ${right}) ${expression.operator} 0`;
        }
      }
    }
  }

  helpers(): string[] {
    return ORDER.filter((name) => this.used.has(name)).flatMap((name) => ["", ...(HELPERS[name]?.code ?? [])]);
  }
}

export const compileRules = (shape: Field[], expressions: Expression[]): { rules: string[]; helpers: string[] } => {
  const compiler = new Compiler(shape);
  const rules = expressions.map((expression) => `${compiler.use("holds")}(() => ${compiler.compile(expression)})`);
  return { rules, helpers: compiler.helpers() };
};
