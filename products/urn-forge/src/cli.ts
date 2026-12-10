#!/usr/bin/env node
import { mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { build } from "./build.ts";
import { checkContractFiles, type ContractFile } from "./contract/header.ts";
import { buildDomain } from "./emit/domain/build.ts";
import { type Finding, format, validate } from "./validate.ts";

const USAGE = "usage: urn-forge validate <file>...  (a capability contract; check reads a domain contract)\n       urn-forge build [--strict] --out <dir> <file or folder>...\n       urn-forge check [--strict] <file or folder>...\n";
const [command, ...rest] = process.argv.slice(2);

const contractFiles = (path: string): string[] =>
  statSync(path).isDirectory()
    ? readdirSync(path, { withFileTypes: true })
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((entry) => (entry.isDirectory() ? contractFiles(join(path, entry.name)) : entry.name.endsWith(".contract.yaml") ? [join(path, entry.name)] : []))
    : [path];

if (command === "check") {
  const strict = rest[0] === "--strict";
  const paths = strict ? rest.slice(1) : rest;
  if (paths.length === 0) {
    process.stderr.write(USAGE);
    process.exit(2);
  }
  const lines: string[] = [];
  let failed = false;
  const files: ContractFile[] = paths.flatMap((path) => {
    try {
      return contractFiles(path).map((name) => ({ name, text: readFileSync(name, "utf8") }));
    } catch (error) {
      lines.push(`${path}# error load: ${error instanceof Error ? error.message : String(error)}`);
      failed = true;
      return [];
    }
  });
  for (const [name, problems] of Object.entries(checkContractFiles(files))) {
    for (const problem of problems) {
      lines.push(`${name}#${problem.path} ${problem.severity} ${problem.rule}: ${problem.message}`);
      if (problem.severity === "error" || strict) failed = true;
    }
  }
  for (const line of lines) process.stdout.write(`${line}\n`);
  process.exit(failed ? 1 : 0);
}
const strict = command === "build" && rest[0] === "--strict";
const [flag, out, ...paths] = command === "build" ? rest.slice(strict ? 1 : 0) : ["", "", ...rest];

if ((command !== "validate" && command !== "build") || (command === "build" && (flag !== "--out" || out === undefined)) || paths.length === 0) {
  process.stderr.write(USAGE);
  process.exit(2);
}

const OLD = /\.domain-contract\.(yaml|json)$/;
const files = command === "build" ? paths.filter((path) => OLD.test(path)) : paths;
const domainPaths = command === "build" ? paths.filter((path) => !OLD.test(path)) : [];

const loadFailure = (file: string, error: unknown): Finding => ({ file, path: "", rule: "load", message: error instanceof Error ? error.message : String(error) });

const run = (file: string): Finding[] => {
  try {
    if (command === "validate" && file.endsWith(".contract.yaml") && !OLD.test(file)) return [loadFailure(file, new Error("a domain contract is checked with urn-forge check"))];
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
let failed = findings.length > 0;
if (domainPaths.length > 0) {
  const loaded: ContractFile[] = [];
  const unread: string[] = [];
  for (const path of domainPaths) {
    try {
      loaded.push(...contractFiles(path).map((name) => ({ name, text: readFileSync(name, "utf8") })));
    } catch (error) {
      unread.push(`${path}# error load: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  const result = unread.length > 0 ? { written: [], lines: unread, failed: true } : buildDomain(loaded, out ?? "", strict);
  for (const path of result.written) process.stdout.write(`wrote ${path}\n`);
  for (const line of result.lines) process.stdout.write(`${line}\n`);
  failed ||= result.failed;
}
for (const finding of findings) process.stdout.write(`${format(finding)}\n`);
process.exit(failed ? 1 : 0);
