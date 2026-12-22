import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createRepo, type Repo } from "../risk-scan/fixture.ts";
import { selectBetween, selectTests } from "./affected-tests.ts";

const repos: Repo[] = [];
after(() => repos.forEach((repo) => repo.remove()));

const FILES = new Map([
  ["tools/a/math.ts", "export const add = (x: number, y: number): number => x + y;\n"],
  ["tools/a/sum.ts", 'import { add } from "./math.ts";\nexport const sum = (xs: number[]): number => xs.reduce(add, 0);\n'],
  ["tools/a/sum.test.ts", 'import { sum } from "./sum.ts";\nsum([1]);\n'],
  ["tools/b/word.ts", "export const word = (): string => \"a\";\n"],
  ["tools/b/word.test.ts", 'import { word } from "./word.ts";\nword();\n'],
  ["tools/c/cli.ts", 'import { word } from "../b/word.ts";\nword();\n'],
  ["tools/c/cli.test.ts", 'import { spawnSync } from "node:child_process";\nspawnSync(process.execPath, [new URL("./cli.ts", import.meta.url).pathname]);\n'],
  ["tools/d/files.test.ts", 'import { readdirSync } from "node:fs";\nreaddirSync(".");\n'],
  ["tools/e/lonely.ts", "export const lonely = 1;\n"],
]);

test("a change to docs alone runs no test", () => {
  assert.deepEqual(selectTests(["knowledge/risk-scan.md", "LICENSE"], FILES), { all: false, reason: "only docs changed", tests: [] });
});

test("a change to a file that is not TypeScript runs the whole suite, because its readers cannot be traced", () => {
  const selection = selectTests(["tools/a/math.ts", "risk-map.yml"], FILES);
  assert.equal(selection.all, true);
  assert.match(selection.reason, /risk-map\.yml is not TypeScript/);
});

test("a change runs each test that imports it, directly or through other files, and each test that lists files", () => {
  assert.deepEqual(selectTests(["tools/a/math.ts"], FILES).tests, ["tools/a/sum.test.ts", "tools/d/files.test.ts"]);
});

test("a test that names a file in a string runs when that file or what it imports changes", () => {
  assert.deepEqual(selectTests(["tools/b/word.ts"], FILES).tests, ["tools/b/word.test.ts", "tools/c/cli.test.ts", "tools/d/files.test.ts"]);
});

test("a changed test runs itself", () => {
  assert.deepEqual(selectTests(["tools/b/word.test.ts"], FILES).tests, ["tools/b/word.test.ts", "tools/d/files.test.ts"]);
});

test("a change to a file that no test imports or names runs the whole suite", () => {
  const selection = selectTests(["tools/e/lonely.ts"], FILES);
  assert.equal(selection.all, true);
  assert.match(selection.reason, /no test imports or names tools\/e\/lonely\.ts/);
});

test("the same change always picks the same tests, in the same order", () => {
  assert.deepEqual(selectTests(["tools/b/word.ts", "tools/a/math.ts"], FILES), selectTests(["tools/a/math.ts", "tools/b/word.ts"], FILES));
});

test("the tests are picked from the diff between two commits and the files of the head", () => {
  const repo = createRepo();
  repos.push(repo);
  const files = Object.fromEntries(FILES);
  repo.commit(files, "chore: start");
  repo.branch("pr");
  const head = repo.commit({ "tools/a/math.ts": "export const add = (x: number, y: number): number => y + x;\n" }, "fix: add");
  assert.deepEqual(selectBetween("main", head, repo.dir).tests, ["tools/a/sum.test.ts", "tools/d/files.test.ts"]);
});
