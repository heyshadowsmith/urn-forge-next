#!/usr/bin/env node
import "./full-checks.ts";
import { readFileSync } from "node:fs";
import { commandOf, exitCodeOf, helpAsked, topicsOf, versionAsked, wrongUsageOf } from "../command.ts";
import { helpText } from "../help.ts";
import { paint, usesColor } from "../paint.ts";
import { runCommand } from "./commands.ts";

const color = usesColor(process.stdout, process.env);
const print = (line: string): void => {
  process.stdout.write(`${color ? paint(line) : line}\n`);
};

const run = async (words: string[]): Promise<0 | 1 | 2> => {
  if (versionAsked(words)) {
    const { version } = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as { version: string };
    process.stdout.write(`${version}\n`);
    return exitCodeOf({ understood: true, strict: false, errors: false, warnings: false });
  }
  if (helpAsked(words)) {
    process.stdout.write(helpText(topicsOf(words)));
    return exitCodeOf({ understood: true, strict: false, errors: false, warnings: false });
  }
  const command = commandOf(words);
  if (command === undefined) {
    process.stderr.write(wrongUsageOf(words));
    return exitCodeOf({ understood: false, strict: false, errors: false, warnings: false });
  }
  const { errors, warnings } = await runCommand(command, print);
  return exitCodeOf({ understood: true, strict: "strict" in command && command.strict, errors: errors.length > 0, warnings: warnings.length > 0 });
};

const end = (clause: string, code: 0 | 1 | 2): void => {
  process.stdout.write("", () => {
    process.exit(code);
  });
};

end("urn:urn-smith:command-line:operation:exit-code", await run(process.argv.slice(2)));
