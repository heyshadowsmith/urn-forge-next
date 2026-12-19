import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { riskReportFile } from "./risk-report.ts";

const [base, head, ...rest] = process.argv.slice(2);
if (base === undefined || head === undefined) {
  process.stderr.write("usage: risk-scan.ts <base> <head> [--pr-body file]\n");
  process.exit(2);
}

const git = (...args: string[]): string => spawnSync("git", args, { encoding: "utf8" }).stdout.trim();

const sha = git("rev-parse", "--verify", `${head}^{commit}`);
const gitDir = git("rev-parse", "--absolute-git-dir");
const out = riskReportFile(gitDir, sha);
const lcov = `${dirname(out)}/${sha}.lcov.info`;
mkdirSync(dirname(out), { recursive: true });

const tests = spawnSync(
  process.execPath,
  [
    "--test",
    "--experimental-test-coverage",
    "--test-coverage-exclude=**/node_modules/**",
    "--test-reporter=dot",
    "--test-reporter-destination=stdout",
    "--test-reporter=lcov",
    `--test-reporter-destination=${lcov}`,
    "tools/**/*.test.ts",
    "products/urn-smith/**/*.test.ts",
  ],
  { stdio: ["ignore", "inherit", "inherit"] },
);

const scan = spawnSync(
  process.execPath,
  ["tools/prisk/cli.ts", "scan", "--base", base, "--head", sha, "--coverage", lcov, "--suite", tests.status === 0 ? "passed" : "failed", "--out", out, ...rest],
  { stdio: ["ignore", "inherit", "inherit"] },
);

const report: { verdict: string } = JSON.parse(readFileSync(out, "utf8"));
process.stdout.write(`\nRisk report: ${out}\nVerdict: ${report.verdict}\n`);
process.exit(tests.status === 0 && scan.status === 0 ? 0 : 1);
