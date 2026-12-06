#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { type Finding, format, validate } from "./validate.ts";

const [command, ...files] = process.argv.slice(2);

if (command !== "validate" || files.length === 0) {
  process.stderr.write("usage: urn-forge validate <file>...\n");
  process.exit(2);
}

const check = (file: string): Finding[] => {
  try {
    return validate(file, readFileSync(file, "utf8"));
  } catch (error) {
    return [{ file, path: "", rule: "load", message: error instanceof Error ? error.message : String(error) }];
  }
};

const findings = files.flatMap(check);
for (const finding of findings) process.stdout.write(`${format(finding)}\n`);
process.exit(findings.length > 0 ? 1 : 0);
