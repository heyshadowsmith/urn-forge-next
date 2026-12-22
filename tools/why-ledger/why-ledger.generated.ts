import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./why-ledger.implementation.ts";

/**
 * The shell command that the agent runs, or an empty text for a call with no command
 *
 * @intent Holds the text that the guard reads
 * @see urn:urn-smith-tools:why-ledger:definition:command
 */
export type Command = string & v.Brand<"urn:urn-smith-tools:why-ledger:definition:command">;

/**
 * The shell command that the agent runs, or an empty text for a call with no command
 *
 * @intent Holds the text that the guard reads
 * @see urn:urn-smith-tools:why-ledger:definition:command
 */
export const CommandSchema: v.GenericSchema<unknown, Command> = rt.define<Command>("urn:urn-smith-tools:why-ledger:definition:command", rt.string());

/**
 * The name of the file that holds the answers of the human
 *
 * @intent Lets the guard find each command that touches the ledger, with the name that the ledger code uses
 * @see urn:urn-smith-tools:why-ledger:definition:ledger-file
 */
export type LedgerFile = string & v.Brand<"urn:urn-smith-tools:why-ledger:definition:ledger-file">;

/**
 * The name of the file that holds the answers of the human
 *
 * @intent Lets the guard find each command that touches the ledger, with the name that the ledger code uses
 * @see urn:urn-smith-tools:why-ledger:definition:ledger-file
 */
export const LedgerFileSchema: v.GenericSchema<unknown, LedgerFile> = rt.define<LedgerFile>("urn:urn-smith-tools:why-ledger:definition:ledger-file", rt.string(), rt.ruleCheck(core.atLeastCharactersRule, core.atLeastCharactersCheck, { count: rt.Decimal.of("1") }));

/**
 * One command to read
 *
 * @intent Gives each operation of the guard its one input
 * @see urn:urn-smith-tools:why-ledger:definition:command-text
 */
export type CommandTextFields = {
  command: Command;
};

/**
 * One command to read
 *
 * @intent Gives each operation of the guard its one input
 * @see urn:urn-smith-tools:why-ledger:definition:command-text
 */
export type CommandText = CommandTextFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:command-text">;

/**
 * One command to read
 *
 * @intent Gives each operation of the guard its one input
 * @see urn:urn-smith-tools:why-ledger:definition:command-text
 */
export const CommandTextSchema: v.GenericSchema<unknown, CommandText> = rt.define<CommandText>("urn:urn-smith-tools:why-ledger:definition:command-text", rt.object({ command: CommandSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["command"] }));

/**
 * One command to check, and the name of the ledger file
 *
 * @intent Gives tampering-reason the name to look for, so the contract holds no copy of it
 * @see urn:urn-smith-tools:why-ledger:definition:command-check
 */
export type CommandCheckFields = {
  command: Command;
  "ledger-file": LedgerFile;
};

/**
 * One command to check, and the name of the ledger file
 *
 * @intent Gives tampering-reason the name to look for, so the contract holds no copy of it
 * @see urn:urn-smith-tools:why-ledger:definition:command-check
 */
export type CommandCheck = CommandCheckFields & v.Brand<"urn:urn-smith-tools:why-ledger:definition:command-check">;

/**
 * One command to check, and the name of the ledger file
 *
 * @intent Gives tampering-reason the name to look for, so the contract holds no copy of it
 * @see urn:urn-smith-tools:why-ledger:definition:command-check
 */
export const CommandCheckSchema: v.GenericSchema<unknown, CommandCheck> = rt.define<CommandCheck>("urn:urn-smith-tools:why-ledger:definition:command-check", rt.object({ command: CommandSchema, "ledger-file": LedgerFileSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["command", "ledger-file"] }));

export interface WhyLedgerImplementation {
  /**
   * True when the command holds the name of the ledger file anywhere
   *
   * @intent Finds the name at once in a command of any length, because the guard reads each command before it runs
   * @see urn:urn-smith-tools:why-ledger:operation:names-ledger
   */
  namesLedger(input: CommandCheckFields): boolean;
  /**
   * The destination of the second argument of git push that is not a flag, without refs/heads/ and a leading +, or an empty text when there is none
   *
   * @intent Finds the branch whose commits the guard checks
   * @see urn:urn-smith-tools:why-ledger:operation:pushed-branch
   */
  pushedBranch: {
    pushed(input: CommandTextFields): string;
  };
  /**
   * The title of the -f title= field or the --title flag, without its quotes and with each escaped double quote unescaped
   *
   * @intent Lets the guard check the title of a pull request against the answers of the human
   * @see urn:urn-smith-tools:why-ledger:operation:title
   */
  title: {
    titled(input: CommandTextFields): string;
  };
}

/**
 * True when the command holds the name of the ledger file anywhere
 *
 * @intent Finds the name at once in a command of any length, because the guard reads each command before it runs
 * @see urn:urn-smith-tools:why-ledger:operation:names-ledger
 */
export function namesLedger(input: CommandCheckFields): boolean {
  return implementation.namesLedger(input);
}

/**
 * The reason of the first rule that the command breaks, or an empty text. The rules ban the name of the ledger file, --no-verify, a git commit with -n, core.hooksPath, HUSKY=0 and CLAUDECODE, in this order
 *
 * @intent Blocks every known way to skip the hooks or to write the ledger by hand
 * @see urn:urn-smith-tools:why-ledger:operation:tampering-reason
 */
export function tamperingReason(input: CommandCheckFields): string {
  return (namesLedger({ command: input.command, "ledger-file": input["ledger-file"] }) ? "only the hook that records the human's answers may touch the why ledger" : (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*--no-verify([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:why-ledger:operation:tampering-reason") }) ? "commits and pushes must run their hooks" : (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[^a-zA-Z0-9_])?git([^a-zA-Z0-9_|;&]|[^a-zA-Z0-9_|;&][^|;&]*[^a-zA-Z0-9_|;&])commit([^a-zA-Z0-9_|;&][^|;&]*)?[ \\t\\n\\r]-[a-zA-Z]*n[a-zA-Z]*([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:why-ledger:operation:tampering-reason") }) ? "commits must run their hooks" : (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*core\\.hooksPath(.|\\n|\\r)*", "urn:urn-smith-tools:why-ledger:operation:tampering-reason") }) ? "commits must run the hooks of the repository" : (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[^a-zA-Z0-9_])?HUSKY=0([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:why-ledger:operation:tampering-reason") }) ? "commits must run their hooks" : (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[^a-zA-Z0-9_])?CLAUDECODE([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:why-ledger:operation:tampering-reason") }) ? "the why check depends on the environment of the session" : ""))))));
}

/**
 * True when a line of the command runs git push
 *
 * @intent Finds each command that sends commits
 * @see urn:urn-smith-tools:why-ledger:operation:is-push
 */
export function isPush(input: CommandTextFields): boolean {
  return core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[^a-zA-Z0-9_])?git[ \\t\\n\\r]+push([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:why-ledger:operation:is-push") });
}

/**
 * True when the command runs git push and holds --delete or a -d flag
 *
 * @intent Finds the pushes that send no commits
 * @see urn:urn-smith-tools:why-ledger:operation:deletes-branch
 */
export function deletesBranch(input: CommandTextFields): boolean {
  return (isPush({ command: input.command }) && core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*(--delete|[ \\t\\n\\r]-d)([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:why-ledger:operation:deletes-branch") }));
}

/**
 * The destination of the second argument of git push that is not a flag, without refs/heads/ and a leading +, or an empty text when there is none
 *
 * @intent Finds the branch whose commits the guard checks
 * @see urn:urn-smith-tools:why-ledger:operation:pushed-branch
 */
export type PushedBranchResult = { output: "pushed"; value: string } | { output: "not-a-push" };

/**
 * The destination of the second argument of git push that is not a flag, without refs/heads/ and a leading +, or an empty text when there is none
 *
 * @intent Finds the branch whose commits the guard checks
 * @see urn:urn-smith-tools:why-ledger:operation:pushed-branch
 */
export function pushedBranch(input: CommandTextFields): PushedBranchResult {
  if (isPush(input)) return { output: "pushed", value: implementation.pushedBranch.pushed(input) };
  return { output: "not-a-push" };
}

/**
 * The name of the output of pushed-branch whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:why-ledger:operation:pushed-branch
 */
export function pushedBranchOutputName(input: CommandTextFields): "pushed" | "not-a-push" {
  if (isPush(input)) return "pushed";
  return "not-a-push";
}

/**
 * True when the command holds a -f title= field or a --title flag with a value
 *
 * @intent Finds each command that opens a pull request with a title
 * @see urn:urn-smith-tools:why-ledger:operation:has-title
 */
export function hasTitle(input: CommandTextFields): boolean {
  return core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*(-[fF][ \\t\\n\\r]+title=|--title[= \\t\\n\\r]+)[^ \\t\\n\\r](.|\\n|\\r)*", "urn:urn-smith-tools:why-ledger:operation:has-title") });
}

/**
 * The title of the -f title= field or the --title flag, without its quotes and with each escaped double quote unescaped
 *
 * @intent Lets the guard check the title of a pull request against the answers of the human
 * @see urn:urn-smith-tools:why-ledger:operation:title
 */
export type TitleResult = { output: "titled"; value: string } | { output: "untitled" };

/**
 * The title of the -f title= field or the --title flag, without its quotes and with each escaped double quote unescaped
 *
 * @intent Lets the guard check the title of a pull request against the answers of the human
 * @see urn:urn-smith-tools:why-ledger:operation:title
 */
export function title(input: CommandTextFields): TitleResult {
  if (hasTitle(input)) return { output: "titled", value: implementation.title.titled(input) };
  return { output: "untitled" };
}

/**
 * The name of the output of title whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:why-ledger:operation:title
 */
export function titleOutputName(input: CommandTextFields): "titled" | "untitled" {
  if (hasTitle(input)) return "titled";
  return "untitled";
}
