import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import ts from "typescript";
import { normalize } from "../../ir/normalize.ts";
import { readContract } from "../../load/read.ts";
import { emitTypeScript } from "./emit.ts";

const contracts = new URL("../../../contracts/", import.meta.url);
const root = fileURLToPath(new URL("../../../../../", import.meta.url));
const emitted = (name: string): string => emitTypeScript(normalize(readContract(new URL(`${name}.domain-contract.yaml`, contracts))));

const uuid = "7d444840-9dc0-41d6-a6b3-5c6a3e0c1f2a";
const VALID: Record<string, [parse: string, record: Record<string, unknown>]> = {
  account: ["parseAccount", { id: uuid, email: "ada@example.com", "account-status": "active", "email-verified": true, "failed-login-attempts": 0n, "mfa-enabled": false }],
  invoice: [
    "parseInvoice",
    {
      id: uuid,
      "order-id": uuid,
      "customer-id": uuid,
      status: "draft",
      currency: "EUR",
      "subtotal-cents": 1500n,
      "line-items": [{ "item-id": uuid, description: "A widget.", quantity: 3n, "unit-price-cents": 500n }],
      "tax-rate-percent": 20.5,
    },
  ],
  shipment: ["parseShipment", { id: uuid, "order-id": uuid, "shipping-status": "manifested", "weight-kg": 2.5, "origin-postal-code": "12345", "destination-postal-code": "54321" }],
  "urnforge/parser": ["parseParser", { "file-name": "a.domain-contract.yaml", format: "yaml", status: "valid", "finding-count": 1n, findings: [{ path: "/version", rule: "pattern", message: "must match" }] }],
};

const typeErrors = (name: string, text: string): string[] => {
  const options = { strict: true, noEmit: true, target: ts.ScriptTarget.ES2024, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, skipLibCheck: true };
  const file = fileURLToPath(new URL(`${name.replace("/", "-")}.gen.ts`, import.meta.url));
  const host = ts.createCompilerHost(options);
  const { getSourceFile, fileExists, readFile } = host;
  host.fileExists = (path) => path === file || fileExists(path);
  host.readFile = (path) => (path === file ? text : readFile(path));
  host.getSourceFile = (path, language, ...rest) => (path === file ? ts.createSourceFile(path, text, language) : getSourceFile(path, language, ...rest));
  const program = ts.createProgram([file], options, host);
  return ts.getPreEmitDiagnostics(program).map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
};

const load = async (text: string): Promise<Record<string, (input: unknown) => unknown>> => {
  const code = stripTypeScriptTypes(text).replace('from "valibot"', `from "${import.meta.resolve("valibot")}"`);
  return (await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`)) as Record<string, (input: unknown) => unknown>;
};

test("the emitted file of each contract passes tsc --noEmit", () => {
  for (const name of Object.keys(VALID)) assert.deepEqual(typeErrors(name, emitted(name)), [], name);
});

test("the emitted file of each contract passes ESLint, doc comments included", async () => {
  const eslint = new ESLint({ cwd: root });
  for (const name of Object.keys(VALID)) {
    const text = emitted(name);
    assert.match(text, /@domainIntent /, name);
    const [result] = await eslint.lintText(text, { filePath: `products/urn-forge/src/${name.replace("/", "-")}.gen.ts` });
    assert.deepEqual(result?.messages.map((message) => message.message), [], name);
  }
});

test("each parser accepts a valid record and rejects one with a wrong field type", async () => {
  for (const [name, [parse, record]] of Object.entries(VALID)) {
    const parser = (await load(emitted(name)))[parse]!;
    assert.deepEqual(parser(record), record, name);
    assert.deepEqual(parser({}), {}, name);
    for (const [field, value] of Object.entries(record)) {
      const wrong = typeof value === "string" ? 7 : "seven";
      assert.throws(() => parser({ ...record, [field]: wrong }), undefined, `${name} ${field}`);
    }
  }
});

test("a parser checks formats, patterns, enums, bounds and nested fields", async () => {
  const { parseInvoice } = await load(emitted("invoice"));
  const { parseShipment } = await load(emitted("shipment"));
  for (const record of [{ id: "not-a-uuid" }, { status: "lost" }, { "subtotal-cents": -1 }, { "subtotal-cents": 1.5 }, { "line-items": [{ quantity: 0 }] }]) {
    assert.throws(() => parseInvoice!(record), undefined, JSON.stringify(record));
  }
  assert.throws(() => parseShipment!({ "origin-postal-code": "1234" }));
  assert.deepEqual(parseInvoice!({ "subtotal-cents": 12345678901234567890n }), { "subtotal-cents": 12345678901234567890n });
  assert.deepEqual(parseInvoice!({ "subtotal-cents": 1500 }), { "subtotal-cents": 1500n });
  assert.deepEqual(parseShipment!({ "weight-kg": 2n }), { "weight-kg": 2 });
});

test("each field type is branded with the field's URN", () => {
  const text = emitted("invoice");
  assert.match(text, /v\.brand\("urn:domain:billing:invoice:shape:subtotal-cents"\)/);
  assert.match(text, /v\.brand\("urn:domain:billing:invoice:shape:line-items:quantity"\)/);
  assert.match(text, /export type InvoiceSubtotalCents = v\.InferOutput<typeof InvoiceSubtotalCentsSchema>;/);
  assert.match(text, / \* @see urn:domain:identity:account\n/);
  assert.match(text, /export const parseInvoice = \(input: unknown\): Invoice => v\.parse\(InvoiceSchema, input\);/);
});
