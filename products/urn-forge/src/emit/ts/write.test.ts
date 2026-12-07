import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import ts from "typescript";
import { normalize } from "../../ir/normalize.ts";
import { readContract } from "../../load/read.ts";
import { createCore, writeGenerated, writeTypeScript } from "./write.ts";

const contracts = new URL("../../../contracts/", import.meta.url);
const root = fileURLToPath(new URL("../../../../../", import.meta.url));
const NAMES = ["account", "invoice", "shipment", "urnforge/parser"];
const model = (name: string) => normalize(readContract(new URL(`${name}.domain-contract.yaml`, contracts)));
const base = (name: string): string => name.slice(name.lastIndexOf("/") + 1);

const typeErrors = (files: Record<string, string>): string[] => {
  const options = { strict: true, noEmit: true, allowImportingTsExtensions: true, target: ts.ScriptTarget.ES2024, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, skipLibCheck: true };
  const virtual = new Map(Object.entries(files).map(([file, text]) => [fileURLToPath(new URL(file, import.meta.url)), text]));
  const host = ts.createCompilerHost(options);
  const { getSourceFile, fileExists, readFile } = host;
  host.fileExists = (path) => virtual.has(path) || fileExists(path);
  host.readFile = (path) => virtual.get(path) ?? readFile(path);
  host.getSourceFile = (path, language, ...rest) => {
    const text = virtual.get(path);
    return text === undefined ? getSourceFile(path, language, ...rest) : ts.createSourceFile(path, text, language);
  };
  const program = ts.createProgram([...virtual.keys()], options, host);
  return ts.getPreEmitDiagnostics(program).map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
};

const built = (directory: string, name: string): Record<string, string> =>
  Object.fromEntries([".gen.ts", ".core.gen.ts", ".core.ts"].map((suffix) => [`${base(name)}${suffix}`, readFileSync(join(directory, `${base(name)}${suffix}`), "utf8")]));

test("a second build rewrites *.core.gen.ts and leaves an edited *.core.ts as it was", () => {
  const directory = mkdtempSync(join(tmpdir(), "urn-forge-"));
  try {
    for (const name of NAMES) {
      assert.deepEqual(writeTypeScript(directory, base(name), model(name)), [`${base(name)}.gen.ts`, `${base(name)}.core.gen.ts`, `${base(name)}.core.ts`], name);
      const first = built(directory, name);
      writeFileSync(join(directory, `${base(name)}.core.gen.ts`), "edited by hand\n");
      writeFileSync(join(directory, `${base(name)}.core.ts`), "export const edited = true;\n");
      assert.deepEqual(writeTypeScript(directory, base(name), model(name)), [`${base(name)}.core.gen.ts`], name);
      const second = built(directory, name);
      assert.equal(second[`${base(name)}.core.gen.ts`], first[`${base(name)}.core.gen.ts`], name);
      assert.equal(second[`${base(name)}.core.ts`], "export const edited = true;\n", name);
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the generated, signature and core files of each contract pass tsc --noEmit and ESLint together", async () => {
  const directory = mkdtempSync(join(tmpdir(), "urn-forge-"));
  const eslint = new ESLint({ cwd: root });
  try {
    for (const name of NAMES) {
      writeTypeScript(directory, base(name), model(name));
      const files = built(directory, name);
      assert.deepEqual(typeErrors(files), [], name);
      for (const [file, text] of Object.entries(files)) {
        const [result] = await eslint.lintText(text, { filePath: `products/urn-forge/src/${file}` });
        assert.deepEqual(result?.messages.map((message) => message.message), [], `${name} ${file}`);
      }
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("each derivation has a typed signature with its doc comment, and a core function that is not written yet", () => {
  const directory = mkdtempSync(join(tmpdir(), "urn-forge-"));
  try {
    writeTypeScript(directory, "invoice", model("invoice"));
    const { "invoice.core.gen.ts": signatures = "", "invoice.core.ts": core = "" } = built(directory, "invoice");
    assert.match(signatures, /^import type \{ InvoiceLineItems, InvoiceSubtotalCents, InvoiceTaxRatePercent \} from "\.\/invoice\.gen\.ts";$/m);
    assert.match(signatures, /^export type CalculateSubtotal = \(lineItems: InvoiceLineItems\) => bigint;$/m);
    assert.match(signatures, /^export type CalculateTotal = \(subtotalCents: InvoiceSubtotalCents, taxRatePercent: InvoiceTaxRatePercent\) => bigint;$/m);
    assert.match(signatures, / \* @domainIntent Gives every target language the same total, to the cent\.\n \* @see urn:domain:billing:invoice:derivation:calculate-total\n/);
    assert.match(core, /^import type \{ CalculateSubtotal, CalculateTotal \} from "\.\/invoice\.core\.gen\.ts";$/m);
    assert.match(core, /^export const calculateTotal: CalculateTotal = \(\) => \{\n {2}throw new Error\("urn:domain:billing:invoice:derivation:calculate-total is not written yet"\);\n\};$/m);
    writeTypeScript(directory, "account", model("account"));
    assert.match(built(directory, "account")["account.core.gen.ts"] ?? "", /^export type EvaluatePasswordStrength = \(password: string\) => bigint;$/m);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("a contract with no derivations gets no signature file and no core file", () => {
  const directory = mkdtempSync(join(tmpdir(), "urn-forge-"));
  try {
    const valid = normalize(readContract(new URL("../../../fixtures/referential/valid.domain-contract.yaml", import.meta.url)));
    assert.deepEqual(writeTypeScript(directory, "widget", valid), ["widget.gen.ts"]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the writer refuses a path with no gen marker, and creates only a missing core file", () => {
  const directory = mkdtempSync(join(tmpdir(), "urn-forge-"));
  try {
    for (const file of ["invoice.ts", "invoice.core.ts", "gen.ts", "invoice.generated.ts", "gen/invoice.ts"]) {
      assert.throws(() => writeGenerated(join(directory, file), "x"), /has no gen marker/, file);
    }
    for (const file of ["invoice.gen.ts", "invoice_gen.go", "invoice.core.gen.ts"]) assert.equal(writeGenerated(join(directory, file), "x"), true, file);
    assert.equal(writeGenerated(join(directory, "invoice.gen.ts"), "x"), false);
    assert.throws(() => createCore(join(directory, "invoice.gen.ts"), "x"), /is not a core file/);
    assert.equal(createCore(join(directory, "invoice.core.ts"), "first"), true);
    assert.equal(createCore(join(directory, "invoice.core.ts"), "second"), false);
    assert.equal(readFileSync(join(directory, "invoice.core.ts"), "utf8"), "first");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
