import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { test } from "node:test";
import { holds } from "../../expr/evaluate.ts";
import { type Expression, parseExpression } from "../../expr/parse.ts";
import type { Element, Field } from "../../ir/model.ts";
import { compileRules } from "./rules.ts";

const meta = { summary: "", domainIntent: "", examples: [], agentDirectives: [] };
const field = (name: string, element: Omit<Element, "meta">): Field => ({ name, urn: `urn:domain:demo:widget:shape:${name}`, ...element, meta });
const SHAPE = [
  field("count", { type: "integer" }),
  field("rate", { type: "number" }),
  field("label", { type: "string" }),
  field("open", { type: "boolean" }),
  field("lines", { type: "array", items: { type: "object", properties: [field("quantity", { type: "integer" }), field("price", { type: "number" })], meta } }),
  field("groups", { type: "array", items: { type: "array", items: { type: "integer", meta }, meta } }),
  field("owner", { type: "object", properties: [field("first-name", { type: "string" })] }),
];

const RULES = [
  "widget.count < 5",
  "widget.count === null",
  "widget.count !== 3",
  "widget.rate + 0.2 === 0.3",
  "widget.rate * 3 === 0.3",
  "-widget.count < 0",
  "widget.count - 2 >= 1.5",
  "widget.label < 'b'",
  "widget.label >= widget.owner.firstName",
  "widget.open === true",
  "!widget.open",
  "widget.open || widget.count > 1",
  "widget.open && widget.count > 1",
  "widget.lines.length > 1",
  "widget.count === sum(widget.lines, l => l.quantity * l.price)",
  "sum(widget.lines, l => l.quantity) <= widget.count",
  "sum(widget.groups, g => g.length) === 3",
  "widget.owner === widget.owner",
  "widget.owner.firstName === 'Ada'",
];

const RECORDS: Record<string, unknown>[] = [
  {},
  { count: 3n, rate: 0.1, label: "a", open: true },
  { count: 7n, rate: 0.1, label: "Ada", open: false, owner: { "first-name": "Ada" } },
  { count: 10n, open: false, lines: [{ quantity: 2n, price: 2.5 }, { quantity: 1n, price: 5 }] },
  { count: 2n, lines: [{ quantity: 2n }], label: "\u{1F600}", owner: { "first-name": "￿" } },
  { count: 3n, groups: [[1n, 2n], [3n]], lines: [] },
  { count: "3", rate: true, label: 4n, open: "yes", lines: {}, owner: [] },
  { count: 12345678901234567890n, lines: [{ quantity: 12345678901234567890n, price: 1 }] },
];

const tree = (source: string): Expression => {
  const parsed = parseExpression(source);
  if (!parsed.ok) throw new Error(`${source}: ${parsed.message}`);
  return parsed.expression;
};

test("each compiled rule gives the evaluator's result on every record", async () => {
  const { rules, helpers } = compileRules(SHAPE, RULES.map(tree));
  const text = [...helpers, `export const rules = [${rules.map((rule) => `(record: unknown): boolean => ${rule}`).join(", ")}];`].join("\n");
  const { rules: compiled } = (await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(text)).toString("base64")}`)) as { rules: ((record: unknown) => boolean)[] };
  RULES.forEach((source, index) => {
    for (const record of RECORDS) {
      assert.equal(compiled[index]!(record), holds(tree(source), "widget", record), `${source} on ${JSON.stringify(record, (_, value: unknown) => (typeof value === "bigint" ? `${value.toString()}n` : value))}`);
    }
  });
});

test("a compiled rule writes only the helpers it uses", () => {
  const { helpers } = compileRules(SHAPE, [tree("widget.open === true")]);
  assert.deepEqual(
    helpers.filter((line) => /^(const|class) /.test(line)).map((line) => line.split(" ")[1]),
    ["Broken", "Exact", "broken", "exact", "lift", "member", "number", "aligned", "order", "equal", "holds"],
  );
});
