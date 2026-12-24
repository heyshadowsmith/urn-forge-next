import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { clauseLines, DECISIONS, decisionLines, LIST } from "./check.ts";
import { decisionsIn, scriptsIn } from "./decisions.ts";
import { sitesIn } from "./sites.ts";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const CLI = join(ROOT, "tools", "clause-check", "cli.ts");
const RULE = "urn:t:shop:rule:in-stock";
const CONTRACT = `contract: { namespace: t, domain: shop }
definitions:
  problem: { properties: { rule: "urn:t:shop:definition:name", message: string } }
  name: { rules: [{ "urn:urn-smith:core:rule:one-of-choices": { choices: [sold-out, closed] } }] }
  color: { rules: [{ "urn:urn-smith:core:rule:one-of-choices": { choices: [red] } }] }
rules: { in-stock: {} }
operations: { sell: {} }
`;

const folders: string[] = [];
after(() => folders.forEach((folder) => rmSync(folder, { recursive: true, force: true })));

const project = (files: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), "clause-check-"));
  folders.push(root);
  for (const [path, text] of Object.entries({ "products/urn-smith/src/empty.ts": "export {};\n", "tools/shop/shop.contract.yaml": CONTRACT, ...files })) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
};

const problemsIn = (code: string): string[] => clauseLines(project({ "tools/shop/shop.ts": code }), undefined);
const rulesIn = (code: string): string[] => problemsIn(code).map((line) => line.split(" ").slice(0, 2).join(" ").replace("tools/shop/shop.ts:", ""));

test("each place of this repository names a clause or is in the list", () => {
  assert.deepEqual(clauseLines(ROOT, undefined), []);
});

test("each script of this repository has as many decisions as the list allows", () => {
  assert.deepEqual(decisionLines(ROOT, undefined), []);
});

test("a planted refusal with no clause fails, in each form that a refusal can have", () => {
  assert.deepEqual(problemsIn('throw new Error("no");\nexport {};\n'), ['tools/shop/shop.ts:1 clause-named: names no clause for the refusal throw new Error("no"). Name the rule or the operation of a contract that tells about it']);
  assert.deepEqual(rulesIn("process.exit(2);\nprocess.exitCode = 1;\nexport const end = (failed: boolean) => process.exit(failed ? 1 : 0);\n"), ["1 clause-named:", "2 clause-named:", "3 clause-named:"]);
  assert.deepEqual(rulesIn('const wrong = new Error("no");\nthrow wrong;\n'), ["2 clause-named:"]);
  assert.deepEqual(rulesIn('export const of = (made: () => string) => ({ rule: made(), message: "no" });\n'), ["1 clause-named:"]);
  assert.deepEqual(rulesIn('export const of = (made: () => string, sold: boolean) => ({ rule: sold ? "sold-out" : made(), message: "no" });\n'), ["1 clause-named:"]);
});

test("a planted name that no contract has fails, also when a helper writes the name", () => {
  assert.deepEqual(problemsIn('export const of = { rule: "sold-ot", message: "no" };\n'), ["tools/shop/shop.ts:1 clause-exists: names sold-ot, which no contract has. Correct the name, or add it to the contract"]);
  assert.deepEqual(rulesIn('export const of = { rule: "red", message: "no" };\n'), ["1 clause-exists:"]);
  assert.deepEqual(rulesIn('const of = (rule: string, message: string) => ({ rule, message });\nexport const all = [of("closed", "no"), of("open", "no")];\n'), ["2 clause-exists:"]);
  assert.deepEqual(rulesIn('const HEAD = "urn:t:shop";\nconst of = (name: string) => ({ rule: `${HEAD}:rule:${name}`, message: "no" });\nconst again = (name: string) => of(name);\nexport const all = [of("in-stock"), again("in-stok")];\n'), ["4 clause-exists:"]);
  assert.deepEqual(rulesIn(`const stop = (clause: string, code: number): never => process.exit(code);\nstop("${RULE}", 1);\nstop("urn:t:shop:operation:buy", 1);\n`), ["3 clause-exists:"]);
});

test("a refusal that names a clause passes, and a helper without a clause fails where someone calls it", () => {
  assert.deepEqual(rulesIn(`class Refused extends Error {\n  constructor(clause: string, message: string) {\n    super(clause + message);\n  }\n}\nexport const sell = (left: number): void => {\n  if (left === 0) throw new Refused("${RULE}", "none left");\n  throw new Refused(String(left), "none left");\n};\n`), ["8 clause-named:"]);
  assert.deepEqual(rulesIn('export const pick = (sold: boolean) => ({ rule: sold ? "sold-out" : "closed", message: "no" });\n'), []);
});

test("a change that alters no answer passes", () => {
  assert.deepEqual(problemsIn("process.exit(0);\n"), []);
  assert.deepEqual(problemsIn("export const run = (work: () => void): void => {\n  try {\n    work();\n  } catch (error) {\n    throw error;\n  }\n};\n"), []);
  assert.deepEqual(problemsIn("export const shown = (problems: { rule: string; message: string }[]) => problems.map(({ rule, message }) => ({ rule, message: message.trim() }));\n"), []);
  assert.deepEqual(problemsIn("export const add = (left: number, right: number): number => { const cache = new Map([[left, right]]); return left + (cache.get(left) ?? 0); };\n"), []);
});

test("the check reads no test, no generated file and no copy of a file of the core", () => {
  const refusal = 'throw new Error("no");\nexport {};\n';
  const root = project({ "tools/shop/shop.test.ts": refusal, "tools/shop/shop.generated.ts": refusal, "tools/shop/runtime.ts": refusal, "products/urn-smith/src/contracts/runtime.ts": refusal, "tools/shop/other.ts": refusal });
  assert.deepEqual(sitesIn(root).map(({ path }) => path), ["products/urn-smith/src/contracts/runtime.ts", "tools/shop/other.ts"]);
});

test("the command compares the list with the list where the branch started, and gives its own clause", () => {
  const one = "tools/shop/shop.ts:\n  - process.exit(1)\n";
  const root = project({ "tools/shop/shop.ts": "process.exit(1);\n", [LIST]: one });
  const git = (...args: string[]): string => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: root, encoding: "utf8" });
  const check = (...args: string[]): { status: number | null; stderr: string } => spawnSync(process.execPath, [CLI, ...args], { cwd: root, encoding: "utf8" });
  git("init", "--quiet", "--initial-branch=main");
  git("add", "-A");
  git("commit", "--quiet", "-m", "start");
  assert.deepEqual([check("--base", "main").status, check().status], [0, 0]);
  writeFileSync(join(root, "tools/shop/shop.ts"), "process.exit(1);\nprocess.exit(2);\n");
  writeFileSync(join(root, LIST), `${one}  - process.exit(2)\n`);
  assert.equal(check().status, 0);
  const grown = check("--base", "main");
  assert.equal(grown.status, 1);
  assert.equal(grown.stderr, "tools/shop/shop.ts list-only-shrinks: is new in the list: process.exit(2). Remove it from the list, and name a clause in the code\nclause: urn:urn-smith-tools:clause-check:operation:clause-problems\n");
  assert.notEqual(check("--base", "nope").status, 0);
});

const SELL = 'export const sell = (left: number): string => (left === 0 ? "sold out" : "sold");\n';
const decided = (files: Record<string, string>): string[] => decisionLines(project(files), undefined).map((line) => line.split(":").slice(0, 2).join(":"));

test("a planted decision outside each implementation fails", () => {
  assert.deepEqual(decisionLines(project({ "tools/shop/cli.ts": SELL }), (path) => (path === "tools/shop/cli.ts" ? "export {};\n" : undefined)), [
    "tools/shop/cli.ts:1 decision-in-contract: has 1 decisions, and the list allows 0. Move the logic into an operation of a contract. New here: line 1, left === 0",
  ]);
  assert.deepEqual(decided({ "products/urn-smith/src/sell.ts": SELL }), ["products/urn-smith/src/sell.ts decision-in-contract: has 1 decisions, and the list allows 0. Move the logic into an operation of a contract"]);
});

test("a decision in an implementation, or in a file that the implementation uses, passes", () => {
  assert.deepEqual(decided({ "tools/shop/shop.implementation.ts": SELL }), []);
  assert.deepEqual(decided({ "tools/shop/shop.implementation.ts": 'import { sell } from "./sell.ts";\nexport const implementation = { sell };\n', "tools/shop/sell.ts": SELL }), []);
});

test("each form of a decision counts", () => {
  const code = (text: string): string[] => decisionsIn(text).map((decision) => decision.code);
  assert.deepEqual(code("if (a) b(); while (c) d(); do e(); while (f);"), ["a", "c", "f"]);
  assert.deepEqual(code("switch (a) { case 1: case 2: b(); break; default: c(); }"), ["1", "2"]);
  assert.deepEqual(code("a ? 1 : 2; b && c; d || e; f ?? g; h ??= i; j ||= k; l &&= m;"), ["a", "b && c", "d || e", "f ?? g", "h ??= i", "j ||= k", "l &&= m"]);
  assert.deepEqual(code("a.filter(b); a.find(b); a.findIndex(b); a.findLast(b); a.findLastIndex(b); a.some(b); a.every(b);").length, 7);
  assert.deepEqual(decisionsIn("a(\n  b\n    && c,\n);"), [{ line: 2, code: "b && c" }]);
});

test("code that chooses nothing has no decision", () => {
  assert.deepEqual(decisionsIn("const a = b.map(c); for (const d of a) e(d, f + 1, g?.h); try { i(); } finally { j(); } export const k = (l: string): string => `${l}!`;"), []);
});

test("the decision check reads no test, no generated file and no copy of a file of the core", () => {
  const root = project({ "tools/shop/shop.test.ts": SELL, "tools/shop/shop.generated.ts": SELL, "tools/shop/runtime.ts": SELL, "products/urn-smith/src/contracts/runtime.ts": SELL });
  assert.deepEqual(scriptsIn(root).map(({ path }) => path), ["products/urn-smith/src/contracts/runtime.ts", "products/urn-smith/src/empty.ts"]);
});

test("the command lets old decisions change and move, and refuses a list that grows", () => {
  const list = (count: number, more = ""): string => `allowed:\n  tools/shop/cli.ts: ${String(count)}\n${more}`;
  const root = project({ "tools/shop/cli.ts": SELL, [DECISIONS]: list(1) });
  const git = (...args: string[]): string => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: root, encoding: "utf8" });
  const write = (path: string, text: string): void => writeFileSync(join(root, path), text);
  const check = (): string => spawnSync(process.execPath, [CLI, "--base", "main"], { cwd: root, encoding: "utf8" }).stderr;
  git("init", "--quiet", "--initial-branch=main");
  git("add", "-A");
  git("commit", "--quiet", "-m", "start");
  assert.equal(check(), "");
  write("tools/shop/cli.ts", SELL.replaceAll("left", "stock"));
  assert.equal(check(), "");
  write("tools/shop/cli.ts", `${SELL}${SELL.replace("sell", "again").replace("=== 0", "< 9")}`);
  assert.equal(check(), "tools/shop/cli.ts:2 decision-in-contract: has 2 decisions, and the list allows 1. Move the logic into an operation of a contract. New here: line 2, left < 9\nclause: urn:urn-smith-tools:clause-check:operation:decision-problems\n");
  write(DECISIONS, list(2));
  assert.match(check(), /^tools\/clause-check\/decisions\.yaml decisions-only-shrink: allows 2 decisions, and the base allows 1\./u);
  write(DECISIONS, list(1, "reviewed:\n  - path: tools/shop/cli.ts\n    code: left < 9\n    reason: The command reads its own flag\n"));
  assert.equal(check(), "");
  write("tools/shop/cli.ts", "export {};\n");
  write("tools/shop/moved.ts", SELL);
  write(DECISIONS, "allowed:\n  tools/shop/moved.ts: 1\n");
  assert.equal(check(), "");
});
