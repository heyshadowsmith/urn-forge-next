#!/usr/bin/env node
import { mkdirSync, readFileSync } from "node:fs";
import { build } from "./build.ts";
import { type Finding, format, validate } from "./validate.ts";

const USAGE = "usage: urn-forge validate <file>...\n       urn-forge build --out <dir> <file>...\n";
const [command, ...rest] = process.argv.slice(2);
const [flag, out, ...files] = command === "build" ? rest : ["", "", ...rest];

if ((command !== "validate" && command !== "build") || (command === "build" && (flag !== "--out" || out === undefined)) || files.length === 0) {
  process.stderr.write(USAGE);
  process.exit(2);
}

const loadFailure = (file: string, error: unknown): Finding => ({ file, path: "", rule: "load", message: error instanceof Error ? error.message : String(error) });

const run = (file: string): Finding[] => {
  try {
    const text = readFileSync(file, "utf8");
    if (command === "validate") return validate(file, text);
    const result = build(file, text, out ?? "");
    for (const path of result.written) process.stdout.write(`wrote ${path}\n`);
    return result.findings;
  } catch (error) {
    return [loadFailure(file, error)];
  }
};

if (command === "build") mkdirSync(out ?? "", { recursive: true });
const findings = files.flatMap(run);
for (const finding of findings) process.stdout.write(`${format(finding)}\n`);
process.exit(findings.length > 0 ? 1 : 0);
