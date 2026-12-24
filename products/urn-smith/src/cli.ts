#!/usr/bin/env node
import { mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { checkContractFiles, type ContractFile, problemLines } from "./contract/check-set.ts";
import { readablePathRule } from "./contracts/contract-checking.generated.ts";
import { buildContractSet } from "./emit/typescript/build.ts";
import { coverageLines } from "./scenarios/coverage.ts";
import { featureProblemLines, readDomains } from "./scenarios/folder.ts";
import { causeLine } from "./scenarios/read.ts";
import { scenarioRun } from "./scenarios/run.ts";
import { writeScenarioStubs } from "./scenarios/stubs.ts";
import { paint, usesColor } from "./paint.ts";

const USAGE = [
  "usage: urn-smith build [--strict] --out <contract folder> <file or folder>...",
  "       urn-smith check [--strict] <file or folder>...",
  "       urn-smith test [--strict] [--base <ref>] <file or folder>...",
  "",
].join("\n");
const [command, ...rest] = process.argv.slice(2);
const color = usesColor(process.stdout, process.env);
const print = (line: string): void => {
  process.stdout.write(`${color ? paint(line) : line}\n`);
};

const text = (parts: typeof readablePathRule.fix): string => parts.map((part) => (typeof part === "string" ? part : part.parameter)).join("");
const unreadable = (path: string, error: unknown): string[] => [
  ...problemLines(`${path}#`, { rule: readablePathRule.urn, message: text(readablePathRule.message), fix: text(readablePathRule.fix) }),
  causeLine(error),
];

const contractFiles = (path: string): string[] =>
  statSync(path).isDirectory()
    ? readdirSync(path, { withFileTypes: true })
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((entry) => (entry.isDirectory() ? contractFiles(join(path, entry.name)) : entry.name.endsWith(".contract.yaml") ? [join(path, entry.name)] : []))
    : [path];

if (command === "check" || command === "test") {
  const strict = rest[0] === "--strict";
  const given = strict ? rest.slice(1) : rest;
  const based = command === "test" && given[0] === "--base";
  const base = based ? given[1] : "HEAD";
  const paths = based ? given.slice(2) : given;
  if (base === undefined || paths.length === 0 || paths.includes("--strict") || paths.includes("--base")) {
    process.stderr.write(USAGE);
    process.exit(2);
  }
  const lines: string[] = [];
  let failed = false;
  const files: ContractFile[] = paths.flatMap((path) => {
    try {
      return contractFiles(path).map((name) => ({ name, text: readFileSync(name, "utf8") }));
    } catch (error) {
      lines.push(...unreadable(path, error));
      failed = true;
      return [];
    }
  });
  for (const [name, problems] of Object.entries(checkContractFiles(files))) {
    for (const problem of problems) {
      lines.push(...problemLines(`${name}#${problem.path}`, problem));
      if (problem.severity === "error" || strict) failed = true;
    }
  }
  const domains = readDomains(files);
  const ran = await scenarioRun(domains, command === "test", base);
  const features = [...featureProblemLines(domains), ...ran.lines, ...coverageLines(domains)];
  if (features.length > 0 || (strict && ran.warnings.length > 0)) failed = true;
  lines.push(...features, ...ran.warnings, ...ran.notes);
  for (const line of lines) print(line);
  process.exit(failed ? 1 : 0);
}
if (command !== "build") {
  process.stderr.write(USAGE);
  process.exit(2);
}
const strict = rest[0] === "--strict";
const [flag, out, ...paths] = rest.slice(strict ? 1 : 0);
if (flag !== "--out" || out === undefined || paths.length === 0) {
  process.stderr.write(USAGE);
  process.exit(2);
}

mkdirSync(out, { recursive: true });
const loaded: ContractFile[] = [];
const unread: string[] = [];
for (const path of paths) {
  try {
    loaded.push(...contractFiles(path).map((name) => ({ name, text: readFileSync(name, "utf8") })));
  } catch (error) {
    unread.push(...unreadable(path, error));
  }
}
const result = unread.length > 0 ? { written: [], lines: unread, failed: true } : buildContractSet(loaded, out, strict);
const stubs = result.failed ? { written: [], lines: [] } : await writeScenarioStubs(loaded, out);
for (const path of [...result.written, ...stubs.written]) print(`wrote ${path}`);
for (const line of [...result.lines, ...stubs.lines]) print(line);
process.exit(result.failed ? 1 : 0);
