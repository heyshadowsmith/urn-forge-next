import "../full-checks.ts";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import * as v from "valibot";
import { stop } from "../clause-check/stop.ts";
import { baseBranch, createsPr, describesPr, headBranch, hidesHead, repoOf } from "./creates-pr.ts";
import { openPullRequest, PullRequestFactsSchema } from "./pr-prep.generated.ts";
import { reportVerdict, riskReportFile } from "./risk-report.ts";
import { stackFacts, type GithubStack } from "./stack.ts";

interface HookInput {
  tool_name: string;
  tool_input: { command?: string; body?: string };
}

const input: HookInput = JSON.parse(readFileSync(0, "utf8"));

const command = input.tool_input.command ?? "";
if (!createsPr(input.tool_name, command)) process.exit(0);
if (describesPr(command, input.tool_input.body ?? "")) {
  stop("urn:urn-smith-tools:pr-prep:operation:has-description", "Leave the description of a new pull request empty, with no body, body file, input file or fill flag. Then run tools/pr-summary/update-pr.ts, which writes the whole description.", 2);
}
if (hidesHead(command)) {
  stop("urn:urn-smith-tools:pr-prep:operation:has-variable-head", "Write the name of the head branch itself in the command, not a shell variable or a command, because the gate cannot read those. Then create the pull request again.", 2);
}

const git = (...args: string[]): string =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

const branch = headBranch(command) ?? git("branch", "--show-current");
const head = git("rev-parse", `refs/heads/${branch}`);
const readPrepared = (): { "prepared-commit"?: string } => {
  try {
    return { "prepared-commit": git("rev-parse", "--verify", "--quiet", `refs/pr-prep/${branch}`) };
  } catch {
    return {};
  }
};

const readVerdict = (): { verdict?: string } => {
  const report = riskReportFile(git("rev-parse", "--absolute-git-dir"), head);
  const verdict = existsSync(report) ? reportVerdict(readFileSync(report, "utf8")) : undefined;
  return verdict === undefined ? {} : { verdict };
};

const base = baseBranch(command) ?? "main";
const readGithubJson = <T>(path: string): T => JSON.parse(execFileSync("gh", ["api", path], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })) as T;
const readStacks = (): Partial<ReturnType<typeof stackFacts>> & { "stacks-error"?: string } => {
  if (base === "main") return {};
  try {
    const repo = repoOf(command) ?? /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/.exec(git("remote", "get-url", "origin"))?.[1];
    if (repo === undefined) throw new Error("the repository of origin is not on github.com");
    const owner = repo.split("/")[0];
    const below = readGithubJson<{ number: number }[]>(`repos/${repo}/pulls?state=open&head=${owner}:${base}`)[0]?.number;
    return stackFacts(below, readGithubJson<GithubStack[]>(`repos/${repo}/stacks?per_page=100`));
  } catch (error) {
    return { "stacks-error": (error as Error).message };
  }
};

const answer = openPullRequest(v.parse(PullRequestFactsSchema, { branch, "head-commit": head, base, stacks: [], ...readPrepared(), ...readVerdict(), ...readStacks() }));
if (answer.output !== "allowed") stop("urn:urn-smith-tools:pr-prep:operation:open-pull-request", answer.value, 2);
