import "../full-checks.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { ConfigError, rollout } from "./config.ts";
import { comment, serialize } from "./report.ts";
import { scan } from "./scan.ts";

const args = process.argv.slice(2);
const option = (name: string): string | undefined => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : args[index + 1];
};
const read = (path: string | undefined): string | undefined => {
  if (path === undefined) return undefined;
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
};

if (args[0] !== "scan" || option("base") === undefined || option("head") === undefined) {
  process.stderr.write("usage: risk-scan scan --base <ref> --head <ref> [--coverage lcov] [--suite passed|failed] [--pr-body file] [--open-prs file] [--out file] [--comment file]\n");
  process.exit(3);
}

try {
  const suite = option("suite");
  const openPrs = read(option("open-prs"));
  const result = scan({
    cwd: process.cwd(),
    base: option("base")!,
    head: option("head")!,
    coverage: read(option("coverage")),
    suite: suite === "passed" || suite === "failed" ? suite : "unknown",
    prBody: read(option("pr-body")),
    openPrs: openPrs === undefined ? undefined : openPrs.split(/\s+/).filter(Boolean).map(Number),
  });
  const shadow = rollout(result.map) === "shadow";
  writeFileSync(option("out") ?? "risk-scan-report.json", serialize(result.report));
  const text = comment(result.report, shadow);
  if (option("comment") !== undefined) writeFileSync(option("comment")!, text);
  process.stdout.write(text);
  process.exit(shadow ? 0 : result.exitCode);
} catch (error) {
  process.stderr.write(`${error instanceof ConfigError ? "" : "risk-scan failed: "}${(error as Error).message}\n`);
  process.exit(3);
}
