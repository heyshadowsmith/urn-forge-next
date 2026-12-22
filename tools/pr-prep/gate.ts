import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { baseBranch, createsPr, describesPr, headBranch, repoOf } from "./creates-pr.ts";
import { riskProblem, riskReportFile, type RiskVerdict } from "./risk-report.ts";
import { stackProblem, type Stack } from "./stack.ts";

interface HookInput {
  tool_name: string;
  tool_input: { command?: string; body?: string };
}

const input: HookInput = JSON.parse(readFileSync(0, "utf8"));

const command = input.tool_input.command ?? "";
if (!createsPr(input.tool_name, command)) process.exit(0);
if (describesPr(command, input.tool_input.body ?? "")) {
  process.stderr.write("Leave the description of a new pull request empty, with no body, body file, input file or fill flag. Then run tools/pr-summary/update-pr.ts, which writes the whole description.\n");
  process.exit(2);
}

const git = (...args: string[]): string =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

const branch = headBranch(command) ?? git("branch", "--show-current");
const head = git("rev-parse", `refs/heads/${branch}`);
const readPrepared = (): string => {
  try {
    return git("rev-parse", "--verify", "--quiet", `refs/pr-prep/${branch}`);
  } catch {
    return "";
  }
};
const prepared = readPrepared();

if (prepared !== head) {
  process.stderr.write(
    prepared === ""
      ? `Branch ${branch} has not been prepared. Run the pr-prep skill, then create the pull request.\n`
      : `Branch ${branch} has commits after it was prepared. Run the pr-prep skill again, then create the pull request.\n`,
  );
  process.exit(2);
}

const report = riskReportFile(git("rev-parse", "--absolute-git-dir"), head);
const risk = riskProblem(branch, head, existsSync(report) ? (JSON.parse(readFileSync(report, "utf8")) as RiskVerdict) : undefined);
if (risk !== undefined) {
  process.stderr.write(risk);
  process.exit(2);
}

const base = baseBranch(command) ?? "main";
if (base === "main") process.exit(0);

const repo = repoOf(command) ?? /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/.exec(git("remote", "get-url", "origin"))?.[1];
const readGithubJson = <T>(path: string): T => JSON.parse(execFileSync("gh", ["api", path], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })) as T;
let problem: string | undefined;
try {
  if (repo === undefined) throw new Error("the repository of origin is not on github.com");
  const owner = repo.split("/")[0];
  const below = readGithubJson<{ number: number }[]>(`repos/${repo}/pulls?state=open&head=${owner}:${base}`)[0]?.number;
  problem = stackProblem(base, below, readGithubJson<Stack[]>(`repos/${repo}/stacks?per_page=100`));
} catch (error) {
  problem = `The PR gate could not read the stacks of the repository, so it cannot tell if a pull request on ${base} can join a stack: ${(error as Error).message}\n`;
}
if (problem === undefined) process.exit(0);
process.stderr.write(problem);
process.exit(2);
