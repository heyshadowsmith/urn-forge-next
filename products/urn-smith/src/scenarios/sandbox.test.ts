import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { sandboxFor } from "../shell/sandbox.ts";

const RUNTIME = fileURLToPath(new URL("../contracts/runtime.ts", import.meta.url));
const folders: string[] = [];

const folderWith = (files: Record<string, string>): string => {
  const folder = mkdtempSync(join(tmpdir(), "sandbox-"));
  folders.push(folder);
  copyFileSync(RUNTIME, join(folder, "runtime.ts"));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
  return folder;
};

after(() => {
  for (const folder of folders) rmSync(folder, { recursive: true, force: true });
});

const probe = (body: string): unknown => {
  const folder = folderWith({ "probe.implementation.ts": `export const probe = (input: any): unknown => {\n${body}\n};\n` });
  const sandbox = sandboxFor(folder);
  return (sandbox.load(join(folder, "probe.implementation.ts")).probe as (input: unknown) => unknown)(sandbox.enter({ list: [1], text: "a" }));
};

const GONE = ["Date", "process", "Intl", "eval", "Function", "Symbol", "Promise", "Reflect", "Proxy", "console", "WeakRef", "SharedArrayBuffer", "WebAssembly", "require", "module", "setTimeout", "fetch"];

for (const name of GONE) {
  test(`an implementation in the sandbox has no global ${name}`, () => {
    assert.equal(probe(`return typeof ${name};`), "undefined");
  });
}

test("an implementation in the sandbox keeps the pure globals", () => {
  assert.equal(probe('return [Math.max(1, 2), JSON.stringify([1]), Number.parseInt("7", 10), Object.keys({ a: 1 }).join(), new Map([[1, 2]]).size, String(new Set([1]).size), Array.isArray([]), /a/u.test("a"), parseFloat("1.5"), typeof BigInt, Boolean(1)].join(" ");'), "2 [1] 7 a 1 1 true true 1.5 function true");
});

test("an implementation in the sandbox has no Math.random", () => {
  assert.equal(probe("return typeof Math.random;"), "undefined");
});

test("an implementation in the sandbox cannot make a function from a string, even through a constructor", () => {
  assert.throws(() => probe('return (() => 0).constructor("return 1")();'), /Code generation from strings disallowed/u);
});

test("a value that a command gives an implementation belongs to the sandbox, so its constructor cannot reach the outside", () => {
  assert.throws(() => probe('return input.constructor.constructor("return typeof process")();'), /Code generation from strings disallowed/u);
  assert.throws(() => probe('return input.list.constructor.constructor("return 1")();'), /Code generation from strings disallowed/u);
});

test("an implementation in the sandbox has no member whose result is not the same on each computer", () => {
  assert.equal(probe('return [typeof "a".localeCompare, typeof (1).toLocaleString, typeof [].toLocaleString, typeof ({}).toLocaleString, typeof "a".toLocaleUpperCase, typeof "a".toLocaleLowerCase, typeof (1n).toLocaleString].join();'), "undefined,undefined,undefined,undefined,undefined,undefined,undefined");
});

test("an error in the sandbox has no stack trace, and an implementation cannot turn it back on", () => {
  assert.equal(probe('return new Error("x").stack;'), "Error: x");
  assert.throws(() => probe("Error.stackTraceLimit = 10; return 1;"), { name: "TypeError" });
  assert.equal(probe("return typeof Error.captureStackTrace;"), "undefined");
});

test("the built-in objects in the sandbox are frozen, so an implementation cannot keep a value in them", () => {
  assert.throws(() => probe("Math.kept = 1; return 1;"), { name: "TypeError" });
  assert.throws(() => probe("Object.prototype.kept = 1; return 1;"), { name: "TypeError" });
  assert.throws(() => probe("Array.prototype.push = () => 0; return 1;"), { name: "TypeError" });
});

test("an implementation in the sandbox can import only relative files", () => {
  for (const specifier of ["node:fs", "fs", "typescript", "process", "valibot", "yaml"]) {
    const folder = folderWith({ "probe.implementation.ts": `import * as taken from "${specifier}";\nexport const probe = (): unknown => taken;\n` });
    assert.throws(() => sandboxFor(folder).load(join(folder, "probe.implementation.ts")), new RegExp(`cannot import ${specifier}`, "u"));
  }
});

test("a gen file in the sandbox can import Valibot, and an implementation can import the gen file", () => {
  const folder = folderWith({
    "probe.generated.ts": 'import * as v from "valibot";\nexport const TextSchema = v.string();\nexport const valid = (input: unknown): boolean => v.safeParse(TextSchema, input).success;\n',
    "probe.implementation.ts": 'import { valid } from "./probe.generated.ts";\nexport const probe = (input: { text: unknown }): boolean => valid(input.text);\n',
  });
  const sandbox = sandboxFor(folder);
  const probe = sandbox.load(join(folder, "probe.implementation.ts")).probe as (input: unknown) => boolean;
  assert.deepEqual([probe(sandbox.enter({ text: "a" })), probe(sandbox.enter({ text: 1 }))], [true, false]);
});

test("a module in the sandbox runs with the names of its imports and exports", () => {
  const folder = folderWith({
    "probe.implementation.ts": ['import { Decimal } from "./runtime.ts";', 'import { twice as double, type Twice } from "./helper.ts";', 'export * from "./more.ts";', "export const probe = (input: { text: string }): string => double(Decimal.of(input.text)).toString();", "const hidden = 1;", "export { hidden as shown };", ""].join("\n"),
    "helper.ts": 'import * as rt from "./runtime.ts";\nexport type Twice = number;\nexport function twice(value: rt.Decimal): rt.Decimal {\n  return value.add(value);\n}\n',
    "more.ts": "export const more = 2;\n",
  });
  const sandbox = sandboxFor(folder);
  const loaded = sandbox.load(join(folder, "probe.implementation.ts"));
  assert.equal((loaded.probe as (input: unknown) => string)(sandbox.enter({ text: "1.5" })), "3");
  assert.deepEqual([loaded.shown, loaded.more], [1, 2]);
});

test("each fresh sandbox loads an implementation again, so a value that it keeps does not reach the next call", () => {
  const folder = folderWith({ "probe.implementation.ts": "const seen = new Map<string, number>();\nconst alias = (): Map<string, number> => seen;\nexport const next = (): number => {\n  alias().set(\"n\", (alias().get(\"n\") ?? 0) + 1);\n  return alias().get(\"n\") ?? 0;\n};\n" });
  const sandbox = sandboxFor(folder);
  const path = join(folder, "probe.implementation.ts");
  const calls = [sandbox.fresh(), sandbox.fresh(), sandbox.fresh()].map((fresh) => (fresh.load(path).next as () => number)());
  assert.deepEqual(calls, [1, 1, 1]);
  const kept = sandbox.load(path).next as () => number;
  assert.deepEqual([kept(), kept()], [1, 2]);
});

test("the top-level values of an implementation are frozen when it loads, exported or not", () => {
  const folder = folderWith({
    "probe.implementation.ts": [
      'import { shared } from "./helper.ts";',
      "const kept = { deep: { list: [1] } };",
      "const [first] = [{ n: 1 }];",
      "function named(): void {}",
      "class Box { static n = 1; }",
      "kept.deep.list.push(2);",
      "export const probe = { kept: () => { kept.deep.list.push(3); }, first: () => { first!.n = 2; }, named: () => { Object.assign(named, { n: 1 }); }, box: () => { Box.n = 2; }, shared: () => { shared.n = 2; }, read: () => kept.deep.list.length }; // no line end",
    ].join("\n"),
    "helper.ts": "export const shared = { n: 1 };\n",
  });
  const probe = sandboxFor(folder).load(join(folder, "probe.implementation.ts")).probe as Record<string, () => unknown>;
  for (const name of ["kept", "first", "named", "box", "shared"]) assert.throws(() => probe[name]?.(), { name: "TypeError" }, name);
  assert.equal(probe["read"]?.(), 2);
});

test("a fresh sandbox shares the runtime, and the runtime is frozen", () => {
  const folder = folderWith({ "probe.implementation.ts": 'import { Decimal } from "./runtime.ts";\nexport const swap = (): unknown => { (Decimal as { of: unknown }).of = 1; return Decimal; };\n' });
  const sandbox = sandboxFor(folder);
  const runtime = join(folder, "runtime.ts");
  assert.equal(sandbox.fresh().load(runtime), sandbox.load(runtime));
  assert.equal(sandbox.fresh().load(runtime).Decimal, sandbox.load(runtime).Decimal);
  assert.throws(() => (sandbox.load(join(folder, "probe.implementation.ts")).swap as () => unknown)(), { name: "TypeError" });
});

test("a sandbox can load an implementation from a source in place of its file", () => {
  const folder = folderWith({ "probe.implementation.ts": "export const probe = (): number => 1;\n" });
  const path = join(folder, "probe.implementation.ts");
  const changed = sandboxFor(folder, new Map([[path, "export const probe = (): number => 2;\n"]]));
  assert.equal((changed.load(path).probe as () => number)(), 2);
  assert.equal((changed.fresh().load(path).probe as () => number)(), 2);
});

test("a value that has no copy in the sandbox cannot enter it", () => {
  const sandbox = sandboxFor(folderWith({}));
  assert.throws(() => sandbox.enter({ make: () => 1 }), /cannot enter the sandbox/u);
  assert.throws(() => sandbox.enter(new Date(0)), /cannot enter the sandbox/u);
  assert.deepEqual(JSON.stringify(sandbox.enter({ a: [1, "b", null, true, undefined, { c: 1n.toString() }] })), '{"a":[1,"b",null,true,null,{"c":"1"}]}');
});

test("a decimal of the sandbox runtime enters the sandbox as it is", () => {
  const folder = folderWith({});
  const sandbox = sandboxFor(folder);
  const { Decimal } = sandbox.load(join(folder, "runtime.ts")) as { Decimal: { of: (text: string) => object } };
  const value = Decimal.of("1.5");
  assert.equal((sandbox.enter({ value }) as { value: unknown }).value, value);
});
