import "../full-checks.ts";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as v from "valibot";
import { stop } from "../clause-check/stop.ts";
import { createsPr, headBranch } from "../pr-prep/creates-pr.ts";
import { checkBranch, describe } from "./branch.ts";
import { checkTitle } from "./check.ts";
import { CommandCheckSchema, CommandTextSchema, deletesBranch, hasTitle, isPush, pushedBranch, tamperingReason, title } from "./why-ledger.generated.ts";
import { LEDGER_FILE, ledgerPath, readLedger } from "./ledger.ts";

interface Input {
  tool_name: string;
  tool_input: { command?: string; file_path?: string; notebook_path?: string; title?: string; head?: string };
}

export interface CommandRead {
  command: string;
  tampering: string;
  "is-push": boolean;
  "deletes-branch": boolean;
  "pushed-branch"?: string;
  "has-title": boolean;
  title?: string;
}

export const readCommand = (command: string): CommandRead => {
  const text = v.parse(CommandTextSchema, { command });
  const pushed = pushedBranch(text);
  const titled = title(text);
  return {
    command,
    tampering: tamperingReason(v.parse(CommandCheckSchema, { command, "ledger-file": LEDGER_FILE })),
    "is-push": isPush(text),
    "deletes-branch": deletesBranch(text),
    ...(pushed.output === "pushed" ? { "pushed-branch": pushed.value } : {}),
    "has-title": hasTitle(text),
    ...(titled.output === "titled" ? { title: titled.value } : {}),
  };
};
const deny: (clause: string, reason: string) => never = (clause, reason) => stop(clause, reason, 2);

const main = (): void => {
  const input: Input = JSON.parse(readFileSync(0, "utf8"));
  const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const path = input.tool_input.file_path ?? input.tool_input.notebook_path ?? "";
  if (path.includes(LEDGER_FILE)) deny("urn:urn-smith-tools:why-ledger:operation:names-ledger", "Only the hook that records the human's answers may write the why ledger.");
  const command = input.tool_input.command ?? "";
  const read = readCommand(command);
  if (read.tampering) deny("urn:urn-smith-tools:why-ledger:operation:tampering-reason", `Blocked: ${read.tampering}.`);
  const git = (...args: string[]): string => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  const ledger = (): ReturnType<typeof readLedger> => readLedger(ledgerPath(cwd));
  const branchCheck = (branch: string): void => {
    const head = branch === "" ? "HEAD" : `refs/heads/${branch}`;
    const problems = checkBranch(cwd, "origin/main", head, ledger());
    if (problems.length > 0) deny(problems[0].rule === "why-reason-from-human" ? "urn:urn-smith-tools:why-ledger:operation:reason-problems" : "urn:urn-smith-tools:why-ledger:operation:message-problems", `These commits hold text that the human did not give as an answer:\n${describe(problems)}\nAsk the human, then rewrite the commits with the text of the options that the human picks.`);
  };
  if (read["is-push"] === true && read["deletes-branch"] !== true) branchCheck(read["pushed-branch"] ?? "");
  if (createsPr(input.tool_name, command)) {
    const title = input.tool_input.title ?? read.title;
    if (title === undefined) deny("urn:urn-smith-tools:why-ledger:operation:has-title", 'Pass the pull request title as -f title="..." so that it can be checked.');
    const problems = checkTitle(title, ledger());
    if (problems.length > 0) deny("urn:urn-smith-tools:why-ledger:operation:title-problems", `${problems[0].message}. Ask the human for the title.`);
    branchCheck(headBranch(command) ?? input.tool_input.head ?? git("branch", "--show-current"));
  }
};

if (import.meta.url === `file://${process.argv[1]}`) main();
