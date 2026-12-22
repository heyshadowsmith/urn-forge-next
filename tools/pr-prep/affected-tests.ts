import { execFileSync } from "node:child_process";
import { posix } from "node:path";
import * as v from "valibot";
import { importedPaths } from "../risk-scan/ts-analysis.ts";
import { ChangedFilesSchema, FilePathSchema, isTestFile, pickedTests, TestedChangeSchema, testScope, unreachedPaths, untracedPaths } from "./pr-prep.generated.ts";

const TYPESCRIPT = /\.ts$/;
const PATH_LITERAL = /["'`]((?:\.{1,2}\/)?[\w@.-]+(?:\/[\w@.-]+)*\.ts)["'`]/g;
const REPO_WIDE = /\b(?:readdirSync|readdir|globSync|glob)\s*\(|ls-files/;

export interface Selection {
  all: boolean;
  reason: string;
  tests: string[];
}

const pathLiterals = (path: string, text: string): string[] =>
  [...text.matchAll(PATH_LITERAL)].flatMap(([, literal]) => {
    const relative = posix.normalize(posix.join(posix.dirname(path), literal));
    const rooted = posix.normalize(literal);
    return literal.startsWith(".") ? [relative] : [relative, rooted];
  });

const edgesOf = (files: ReadonlyMap<string, string>): Map<string, string[]> =>
  new Map([...files].map(([path, text]) => [path, [...importedPaths(path, text), ...pathLiterals(path, text)]]));

const reach = (start: string, edges: ReadonlyMap<string, string[]>): Set<string> => {
  const seen = new Set<string>([start]);
  const queue = [start];
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    for (const target of edges.get(next) ?? []) {
      if (seen.has(target)) continue;
      seen.add(target);
      queue.push(target);
    }
  }
  return seen;
};

const testFacts = (files: ReadonlyMap<string, string>): { path: string; "lists-files": boolean; reaches: string[] }[] => {
  const edges = edgesOf(files);
  return [...files]
    .filter(([path]) => isTestFile(v.parse(FilePathSchema, { path })))
    .map(([path, text]) => ({ path, "lists-files": REPO_WIDE.test(text), reaches: [...reach(path, edges)].filter((target) => target !== path) }))
    .sort((left, right) => (left.path < right.path ? -1 : 1));
};

const reasonFor = (untraced: string | undefined, unreached: string | undefined): string =>
  untraced === undefined ? `no test imports or names ${String(unreached)}` : `${untraced} is not TypeScript, so the tests that read it cannot be traced`;

export const selectTests = (changed: readonly string[], files: ReadonlyMap<string, string>): Selection => {
  const paths = [...new Set(changed)].sort();
  const facts = testFacts(files);
  const change = v.parse(TestedChangeSchema, { paths, tests: facts });
  const scope = testScope(change);
  if (scope === "none") return { all: false, reason: "only docs changed", tests: [] };
  if (scope === "whole") {
    const [untraced] = untracedPaths(v.parse(ChangedFilesSchema, { paths }));
    const [unreached] = unreachedPaths(change);
    return { all: true, reason: reasonFor(untraced, unreached), tests: [] };
  }
  const tests = pickedTests(change).map((test) => test.path);
  return { all: false, reason: `${String(tests.length)} of ${String(facts.length)} test files import, name or list a changed file`, tests };
};

export const selectBetween = (base: string, head: string, cwd = process.cwd()): Selection => {
  const git = (...args: string[]): string => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  const changed = git("diff", "--name-only", "--no-renames", `${base}...${head}`).split("\n").filter(Boolean);
  const paths = git("ls-tree", "-r", "--name-only", head).split("\n").filter((path) => TYPESCRIPT.test(path) && (path.startsWith("tools/") || path.startsWith("products/urn-smith/")));
  const batch = execFileSync("git", ["cat-file", "--batch"], { cwd, input: paths.map((path) => `${head}:${path}`).join("\n") + "\n", maxBuffer: 256 * 1024 * 1024 });
  const files = new Map<string, string>();
  let offset = 0;
  for (const path of paths) {
    const end = batch.indexOf(10, offset);
    const size = Number(batch.subarray(offset, end).toString("utf8").split(" ")[2]);
    files.set(path, batch.subarray(end + 1, end + 1 + size).toString("utf8"));
    offset = end + 1 + size + 1;
  }
  return selectTests(changed, files);
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const [base, head] = process.argv.slice(2);
  if (base === undefined || head === undefined) {
    process.stderr.write("usage: affected-tests.ts <base> <head>\n");
    process.exit(2);
  }
  process.stdout.write(`${JSON.stringify(selectBetween(base, head), null, 2)}\n`);
}
