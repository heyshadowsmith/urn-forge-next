import "./full-checks.ts";
import assert from "node:assert/strict";
import { type Command, commandOf, exitCodeOf } from "../command.ts";
import { earlierCommandPassesRule } from "../contracts/scenario-checking.generated.ts";
import { runCommand } from "./commands.ts";

const GROUPS: Record<string, string[]> = {
  generate: ["generate implementation-stub", "generate code", "generate scenario-stubs"],
  scenarios: ["check contract", "check scenarios", "check coverage"],
  every: ["check contract", "check scenarios", "check coverage", "check types", "check purity", "check waivers", "test scenarios", "test inputs", "challenge scenarios"],
};

const [group = "", base = "HEAD", ...words] = process.argv.slice(2);

const commandFor = (name: string): Command => {
  const command = commandOf([...name.split(" "), ...(name.startsWith("challenge") ? ["--base", base] : []), ...words]);
  assert.ok(command !== undefined, `urn-smith ${name} does not take ${words.join(" ")}`);
  return command;
};

const end = (clause: string, code: 0 | 1 | 2): void => {
  process.exit(code);
};

const blocks = new Set<string>();
let errors = false;
for (const name of GROUPS[group] ?? []) {
  const lines: string[] = [];
  const found = await runCommand(commandFor(name), (line) => lines.push(line));
  errors ||= found.errors.length > 0;
  const starts = lines.flatMap((line, index) => (line.startsWith("  ") ? [] : [index]));
  for (const [index, start] of starts.entries()) {
    if (!lines[start]!.endsWith(earlierCommandPassesRule.urn)) blocks.add(lines.slice(start, starts[index + 1]).join("\n"));
  }
  if (errors && (group === "generate" || name === "check contract")) break;
}
process.stdout.write([...blocks].map((block) => `${block}\n`).join(""), () => {
  end("urn:urn-smith:command-line:operation:exit-code", exitCodeOf({ understood: true, strict: false, errors, warnings: false }));
});
