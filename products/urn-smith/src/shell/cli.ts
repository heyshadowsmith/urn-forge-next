#!/usr/bin/env node
import { mkdirSync } from "node:fs";
import { type Command, commandOf, exitCodeOf, helpAsked, USAGE } from "../command.ts";
import { checkContractFiles } from "../contract/check-set.ts";
import { problemLines, problemPlace } from "../contract/problem-lines.ts";
import { paint, usesColor } from "../paint.ts";
import { coverageLines, featureProblemLines } from "../scenarios/domains.ts";
import { buildContractSet } from "./build.ts";
import { INPUT_BUDGET } from "./clock.ts";
import { contractsIn } from "./contract-files.ts";
import { readDomains } from "./feature-files.ts";
import { scenarioRun } from "./run.ts";
import { writeScenarioStubs } from "./stubs.ts";

const color = usesColor(process.stdout, process.env);
const print = (line: string): void => {
  process.stdout.write(`${color ? paint(line) : line}\n`);
};

type Found = { errors: boolean; warnings: boolean };

const check = async (command: Exclude<Command, { kind: "build" }>): Promise<Found> => {
  const { files, errors, warnings } = contractsIn(command.paths);
  const lines = [...errors, ...warnings];
  const severities = new Set<string>();
  for (const [name, problems] of Object.entries(checkContractFiles(files))) {
    for (const problem of problems) {
      lines.push(...problemLines(problemPlace(name, problem), problem));
      severities.add(problem.severity);
    }
  }
  const domains = readDomains(files);
  const ran = await scenarioRun(domains, command.kind === "test", command.kind === "test" ? command.base : "HEAD", INPUT_BUDGET, command.paths);
  const features = [...featureProblemLines(domains), ...ran.lines, ...coverageLines(domains)];
  lines.push(...features, ...ran.warnings, ...ran.notes);
  for (const line of lines) print(line);
  return { errors: errors.length > 0 || severities.has("error") || features.length > 0, warnings: warnings.length > 0 || severities.has("warning") || ran.warnings.length > 0 };
};

const build = async ({ strict, paths, out }: Extract<Command, { kind: "build" }>): Promise<Found> => {
  mkdirSync(out, { recursive: true });
  const { files, errors, warnings } = contractsIn(paths);
  const stopped = errors.length > 0 || (strict && warnings.length > 0);
  const result = stopped ? { written: [], lines: errors, failed: true } : buildContractSet(files, out, strict);
  const stubs = result.failed ? { written: [], lines: [] } : await writeScenarioStubs(files, out);
  for (const path of [...result.written, ...stubs.written]) print(`wrote ${path}`);
  for (const line of [...result.lines, ...warnings, ...stubs.lines]) print(line);
  return { errors: result.failed, warnings: warnings.length > 0 };
};

const run = async (words: string[]): Promise<0 | 1 | 2> => {
  if (helpAsked(words)) {
    process.stdout.write(USAGE);
    return exitCodeOf({ understood: true, strict: false, errors: false, warnings: false });
  }
  const command = commandOf(words);
  if (command === undefined) {
    process.stderr.write(USAGE);
    return exitCodeOf({ understood: false, strict: false, errors: false, warnings: false });
  }
  return exitCodeOf({ understood: true, strict: command.strict, ...(await (command.kind === "build" ? build(command) : check(command))) });
};

const end = (clause: string, code: 0 | 1 | 2): void => {
  process.stdout.write("", () => {
    process.exit(code);
  });
};

end("urn:urn-smith:command-line:operation:exit-code", await run(process.argv.slice(2)));
