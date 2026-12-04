import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createsPr, headBranch } from "./creates-pr.ts";

interface HookInput {
  tool_name: string;
  tool_input: { command?: string };
}

const input: HookInput = JSON.parse(readFileSync(0, "utf8"));

const command = input.tool_input.command ?? "";
if (!createsPr(input.tool_name, command)) process.exit(0);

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

if (prepared === head) process.exit(0);

process.stderr.write(
  prepared === ""
    ? `Branch ${branch} has not been prepared. Run the pr-prep skill, then create the pull request.\n`
    : `Branch ${branch} has commits after it was prepared. Run the pr-prep skill again, then create the pull request.\n`,
);
process.exit(2);
