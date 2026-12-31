import "../full-checks.ts";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { readReport } from "../risk-scan/report.ts";
import { riskReportFile, savedCoverage } from "./risk-report.ts";

const [base, head, ...rest] = process.argv.slice(2);
if (base === undefined || head === undefined) {
  process.stderr.write("usage: risk-scan.ts <base> <head> [--pr-body file]\n");
  process.exit(2);
}

const git = (...args: string[]): string => spawnSync("git", args, { encoding: "utf8" }).stdout.trim();

const sha = git("rev-parse", "--verify", `${head}^{commit}`);
const gitDir = git("rev-parse", "--absolute-git-dir");
const out = riskReportFile(gitDir, sha);
const saved = savedCoverage(join(git("rev-parse", "--path-format=absolute", "--git-common-dir"), "pr-prep-cache"), git("rev-parse", `${sha}^{tree}`), existsSync);
const lcov = saved ?? `${dirname(out)}/${sha}.lcov.info`;
mkdirSync(dirname(out), { recursive: true });
if (saved !== undefined) process.stdout.write(`Reusing the coverage that check-commits saved: ${saved}\n`);

const tests = saved !== undefined ? { status: 0 } : spawnSync(
  process.execPath,
  [
    "--test",
    "--experimental-test-coverage",
    "--test-coverage-exclude=**/node_modules/**",
    "--test-reporter=dot",
    "--test-reporter-destination=stdout",
    "--test-reporter=lcov",
    `--test-reporter-destination=${lcov}`,
    "--import",
    "./tools/full-checks.ts",
    "tools/**/*.test.ts",
    "products/urn-smith/**/*.test.ts",
  ],
  { stdio: ["ignore", "inherit", "inherit"] },
);

const scan = spawnSync(
  process.execPath,
  ["tools/risk-scan/cli.ts", "scan", "--base", base, "--head", sha, "--coverage", lcov, "--suite", tests.status === 0 ? "passed" : "failed", "--out", out, ...rest],
  { stdio: ["ignore", "inherit", "inherit"] },
);

const report = readReport(readFileSync(out, "utf8"));
process.stdout.write(`\nRisk report: ${out}\nVerdict: ${report.verdict}\n`);
process.exit(tests.status === 0 && scan.status === 0 ? 0 : 1);
