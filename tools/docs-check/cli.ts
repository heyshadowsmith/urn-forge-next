import { writeFileSync } from "node:fs";
import { ConfigError } from "./config.ts";
import { comment, serialize } from "./report.ts";
import { run } from "./run.ts";

const args = process.argv.slice(2);
const option = (name: string): string | undefined => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : args[index + 1];
};

try {
  const report = run({ cwd: process.cwd(), base: option("base"), head: option("head") ?? "HEAD" });
  writeFileSync(option("out") ?? "docs-report.json", serialize(report));
  const text = comment(report);
  if (option("comment") !== undefined) writeFileSync(option("comment")!, text);
  process.stdout.write(text);
  process.exit(report.rollout === "shadow" || report.failures.length === 0 ? 0 : 1);
} catch (error) {
  process.stderr.write(`${error instanceof ConfigError ? "" : "docs-check failed: "}${(error as Error).message}\n`);
  process.exit(3);
}
