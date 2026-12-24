#!/usr/bin/env node
import { mkdirSync } from "node:fs";
import { checkContractFiles, problemLines } from "./contract/check-set.ts";
import { contractsIn } from "./contract/folder.ts";
import { buildContractSet } from "./emit/typescript/build.ts";
import { coverageLines } from "./scenarios/coverage.ts";
import { featureProblemLines, readDomains } from "./scenarios/folder.ts";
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
  const { files, errors, warnings } = contractsIn(paths);
  const lines = [...errors, ...warnings];
  let failed = errors.length > 0 || (strict && warnings.length > 0);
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
const { files: loaded, errors, warnings } = contractsIn(paths);
const stopped = errors.length > 0 || (strict && warnings.length > 0);
const result = stopped ? { written: [], lines: errors, failed: true } : buildContractSet(loaded, out, strict);
const stubs = result.failed ? { written: [], lines: [] } : await writeScenarioStubs(loaded, out);
for (const path of [...result.written, ...stubs.written]) print(`wrote ${path}`);
for (const line of [...result.lines, ...warnings, ...stubs.lines]) print(line);
process.exit(result.failed ? 1 : 0);
