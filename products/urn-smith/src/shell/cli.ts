#!/usr/bin/env node
import { mkdirSync } from "node:fs";
import { type Command, commandOf, USAGE } from "../command.ts";
import { checkContractFiles, problemLines } from "../contract/check-set.ts";
import { paint, usesColor } from "../paint.ts";
import { coverageLines } from "../scenarios/coverage.ts";
import { featureProblemLines } from "../scenarios/domains.ts";
import { buildContractSet } from "./build.ts";
import { contractsIn } from "./contract-files.ts";
import { readDomains } from "./feature-files.ts";
import { scenarioRun } from "./run.ts";
import { writeScenarioStubs } from "./stubs.ts";

const color = usesColor(process.stdout, process.env);
const print = (line: string): void => {
  process.stdout.write(`${color ? paint(line) : line}\n`);
};

const check = async ({ strict, paths, test, base }: Extract<Command, { kind: "check" }>): Promise<boolean> => {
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
  const ran = await scenarioRun(domains, test, base);
  const features = [...featureProblemLines(domains), ...ran.lines, ...coverageLines(domains)];
  if (features.length > 0 || (strict && ran.warnings.length > 0)) failed = true;
  lines.push(...features, ...ran.warnings, ...ran.notes);
  for (const line of lines) print(line);
  return failed;
};

const build = async ({ strict, paths, out }: Extract<Command, { kind: "build" }>): Promise<boolean> => {
  mkdirSync(out, { recursive: true });
  const { files, errors, warnings } = contractsIn(paths);
  const stopped = errors.length > 0 || (strict && warnings.length > 0);
  const result = stopped ? { written: [], lines: errors, failed: true } : buildContractSet(files, out, strict);
  const stubs = result.failed ? { written: [], lines: [] } : await writeScenarioStubs(files, out);
  for (const path of [...result.written, ...stubs.written]) print(`wrote ${path}`);
  for (const line of [...result.lines, ...warnings, ...stubs.lines]) print(line);
  return result.failed;
};

const command = commandOf(process.argv.slice(2));
if (command === undefined) {
  process.stderr.write(USAGE);
  process.exit(2);
}
process.exit((await (command.kind === "build" ? build(command) : check(command))) ? 1 : 0);
