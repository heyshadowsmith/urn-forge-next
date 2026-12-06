import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createsPr, headBranch } from "../pr-prep/creates-pr.ts";
import { checkBranch, describe } from "./branch.ts";
import { checkTitle } from "./check.ts";
import { LEDGER_FILE, ledgerPath, readLedger } from "./ledger.ts";

interface Input {
  tool_name: string;
  tool_input: { command?: string; file_path?: string; notebook_path?: string; title?: string; head?: string };
}

export const TAMPERING: [RegExp, string][] = [
  [new RegExp(LEDGER_FILE.replace(".", "\\.")), "only the hook that records the human's answers may touch the why ledger"],
  [/--no-verify\b/, "commits and pushes must run their hooks"],
  [/\bgit\b[^|;&]*\bcommit\b[^|;&]*\s-[a-zA-Z]*n[a-zA-Z]*\b/, "commits must run their hooks"],
  [/core\.hooksPath/, "commits must run the hooks of the repository"],
  [/\bHUSKY=0\b/, "commits must run their hooks"],
  [/\bCLAUDECODE\b/, "the why check depends on the environment of the session"],
];

export const tampering = (command: string): string | undefined => TAMPERING.find(([pattern]) => pattern.test(command))?.[1];

export const pushedBranch = (command: string): string | undefined => {
  const match = /\bgit\s+push\b(.*)$/m.exec(command);
  if (match === null) return undefined;
  const args = match[1].split(/[|;&]/)[0].trim().split(/\s+/).filter((arg) => arg !== "" && !arg.startsWith("-"));
  const ref = args[1]?.replace(/^\+/, "");
  return ref === undefined ? "" : ref.includes(":") ? ref.split(":")[1].replace(/^refs\/heads\//, "") : ref;
};

export const prTitle = (command: string, input?: string): string | undefined => {
  if (input !== undefined) return input;
  const match = /(?:-[fF]\s+title=|--title[=\s]+)(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+))/.exec(command);
  return match === null ? undefined : (match[1] ?? match[2] ?? match[3]).replace(/\\"/g, '"');
};

const deny = (reason: string): never => {
  process.stderr.write(`${reason}\n`);
  process.exit(2);
};

const main = (): void => {
  const input: Input = JSON.parse(readFileSync(0, "utf8"));
  const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const path = input.tool_input.file_path ?? input.tool_input.notebook_path ?? "";
  if (path.includes(LEDGER_FILE)) deny("Only the hook that records the human's answers may write the why ledger.");
  const command = input.tool_input.command ?? "";
  const problem = tampering(command);
  if (problem !== undefined) deny(`Blocked: ${problem}.`);
  const git = (...args: string[]): string => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  const ledger = (): ReturnType<typeof readLedger> => readLedger(ledgerPath(cwd));
  const branchCheck = (branch: string): void => {
    const head = branch === "" ? "HEAD" : `refs/heads/${branch}`;
    const problems = checkBranch(cwd, "origin/main", head, ledger());
    if (problems.length > 0) deny(`These commits hold text that the human did not give as an answer:\n${describe(problems)}\nAsk the human, then rewrite the commits with the text of the options that the human picks.`);
  };
  const pushed = pushedBranch(command);
  if (pushed !== undefined && !/--delete\b|\s-d\b/.test(command)) branchCheck(pushed);
  if (createsPr(input.tool_name, command)) {
    const title = prTitle(command, input.tool_input.title);
    if (title === undefined) deny('Pass the pull request title as -f title="..." so that it can be checked.');
    const problems = checkTitle(title, ledger());
    if (problems.length > 0) deny(`${problems[0].message}. Ask the human for the title.`);
    branchCheck(headBranch(command) ?? input.tool_input.head ?? git("branch", "--show-current"));
  }
};

if (import.meta.url === `file://${process.argv[1]}`) main();
