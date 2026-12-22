import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./pr-prep.implementation.ts";

/**
 * The subject line of a commit
 *
 * @intent Holds the Conventional Commits type of the commit
 * @see urn:urn-smith-tools:pr-prep:definition:subject
 */
export type Subject = string & v.Brand<"urn:urn-smith-tools:pr-prep:definition:subject">;

/**
 * The subject line of a commit
 *
 * @intent Holds the Conventional Commits type of the commit
 * @see urn:urn-smith-tools:pr-prep:definition:subject
 */
export const SubjectSchema: v.GenericSchema<unknown, Subject> = rt.define<Subject>("urn:urn-smith-tools:pr-prep:definition:subject", rt.string());

/**
 * The path of one file, from the root of the repository
 *
 * @intent Names one file of a change
 * @see urn:urn-smith-tools:pr-prep:definition:path
 */
export type Path = string & v.Brand<"urn:urn-smith-tools:pr-prep:definition:path">;

/**
 * The path of one file, from the root of the repository
 *
 * @intent Names one file of a change
 * @see urn:urn-smith-tools:pr-prep:definition:path
 */
export const PathSchema: v.GenericSchema<unknown, Path> = rt.define<Path>("urn:urn-smith-tools:pr-prep:definition:path", rt.string());

/**
 * The paths of the files that a change touches
 *
 * @intent Holds the files to check
 * @see urn:urn-smith-tools:pr-prep:definition:paths
 */
export type Paths = Path[] & v.Brand<"urn:urn-smith-tools:pr-prep:definition:paths">;

/**
 * The paths of the files that a change touches
 *
 * @intent Holds the files to check
 * @see urn:urn-smith-tools:pr-prep:definition:paths
 */
export const PathsSchema: v.GenericSchema<unknown, Paths> = rt.define<Paths>("urn:urn-smith-tools:pr-prep:definition:paths", rt.list(PathSchema));

/**
 * The name of the tool that the agent calls, such as Bash or an MCP tool
 *
 * @intent Catches a pull request that an MCP tool creates, with no shell command
 * @see urn:urn-smith-tools:pr-prep:definition:tool-name
 */
export type ToolName = string & v.Brand<"urn:urn-smith-tools:pr-prep:definition:tool-name">;

/**
 * The name of the tool that the agent calls, such as Bash or an MCP tool
 *
 * @intent Catches a pull request that an MCP tool creates, with no shell command
 * @see urn:urn-smith-tools:pr-prep:definition:tool-name
 */
export const ToolNameSchema: v.GenericSchema<unknown, ToolName> = rt.define<ToolName>("urn:urn-smith-tools:pr-prep:definition:tool-name", rt.string());

/**
 * The shell command of a call, or an empty text for a call with no command
 *
 * @intent Holds the text that may create a pull request
 * @see urn:urn-smith-tools:pr-prep:definition:command
 */
export type Command = string & v.Brand<"urn:urn-smith-tools:pr-prep:definition:command">;

/**
 * The shell command of a call, or an empty text for a call with no command
 *
 * @intent Holds the text that may create a pull request
 * @see urn:urn-smith-tools:pr-prep:definition:command
 */
export const CommandSchema: v.GenericSchema<unknown, Command> = rt.define<Command>("urn:urn-smith-tools:pr-prep:definition:command", rt.string());

/**
 * One subject to read
 *
 * @intent Gives is-typed and commit-type their input
 * @see urn:urn-smith-tools:pr-prep:definition:subject-text
 */
export type SubjectTextFields = {
  subject: Subject;
};

/**
 * One subject to read
 *
 * @intent Gives is-typed and commit-type their input
 * @see urn:urn-smith-tools:pr-prep:definition:subject-text
 */
export type SubjectText = SubjectTextFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:subject-text">;

/**
 * One subject to read
 *
 * @intent Gives is-typed and commit-type their input
 * @see urn:urn-smith-tools:pr-prep:definition:subject-text
 */
export const SubjectTextSchema: v.GenericSchema<unknown, SubjectText> = rt.define<SubjectText>("urn:urn-smith-tools:pr-prep:definition:subject-text", rt.object({ subject: SubjectSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["subject"] }));

/**
 * The paths of the files that a change touches
 *
 * @intent Gives checks-of-files its input
 * @see urn:urn-smith-tools:pr-prep:definition:changed-files
 */
export type ChangedFilesFields = {
  paths: Paths;
};

/**
 * The paths of the files that a change touches
 *
 * @intent Gives checks-of-files its input
 * @see urn:urn-smith-tools:pr-prep:definition:changed-files
 */
export type ChangedFiles = ChangedFilesFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:changed-files">;

/**
 * The paths of the files that a change touches
 *
 * @intent Gives checks-of-files its input
 * @see urn:urn-smith-tools:pr-prep:definition:changed-files
 */
export const ChangedFilesSchema: v.GenericSchema<unknown, ChangedFiles> = rt.define<ChangedFiles>("urn:urn-smith-tools:pr-prep:definition:changed-files", rt.object({ paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["paths"] }));

/**
 * The name of one script in package.json
 *
 * @intent Names one check that check-commits runs
 * @see urn:urn-smith-tools:pr-prep:definition:script
 */
export type Script = string & v.Brand<"urn:urn-smith-tools:pr-prep:definition:script">;

/**
 * The name of one script in package.json
 *
 * @intent Names one check that check-commits runs
 * @see urn:urn-smith-tools:pr-prep:definition:script
 */
export const ScriptSchema: v.GenericSchema<unknown, Script> = rt.define<Script>("urn:urn-smith-tools:pr-prep:definition:script", rt.string());

/**
 * The names of the scripts in package.json that check-commits runs, in their order
 *
 * @intent Holds the checks of one change
 * @see urn:urn-smith-tools:pr-prep:definition:scripts
 */
export type Scripts = Script[] & v.Brand<"urn:urn-smith-tools:pr-prep:definition:scripts">;

/**
 * The names of the scripts in package.json that check-commits runs, in their order
 *
 * @intent Holds the checks of one change
 * @see urn:urn-smith-tools:pr-prep:definition:scripts
 */
export const ScriptsSchema: v.GenericSchema<unknown, Scripts> = rt.define<Scripts>("urn:urn-smith-tools:pr-prep:definition:scripts", rt.list(ScriptSchema));

/**
 * The name of the tool and the command of one call
 *
 * @intent Gives creates-pull-request its input
 * @see urn:urn-smith-tools:pr-prep:definition:tool-call
 */
export type ToolCallFields = {
  "tool-name": ToolName;
  command: Command;
};

/**
 * The name of the tool and the command of one call
 *
 * @intent Gives creates-pull-request its input
 * @see urn:urn-smith-tools:pr-prep:definition:tool-call
 */
export type ToolCall = ToolCallFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:tool-call">;

/**
 * The name of the tool and the command of one call
 *
 * @intent Gives creates-pull-request its input
 * @see urn:urn-smith-tools:pr-prep:definition:tool-call
 */
export const ToolCallSchema: v.GenericSchema<unknown, ToolCall> = rt.define<ToolCall>("urn:urn-smith-tools:pr-prep:definition:tool-call", rt.object({ "tool-name": ToolNameSchema, command: CommandSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["tool-name", "command"] }));

/**
 * The command of a call that creates a pull request, and the body that an MCP tool gets, or an empty text for each one that the call lacks
 *
 * @intent Gives has-description its input
 * @see urn:urn-smith-tools:pr-prep:definition:new-pull-request
 */
export type NewPullRequestFields = {
  command: Command;
  body: string;
};

/**
 * The command of a call that creates a pull request, and the body that an MCP tool gets, or an empty text for each one that the call lacks
 *
 * @intent Gives has-description its input
 * @see urn:urn-smith-tools:pr-prep:definition:new-pull-request
 */
export type NewPullRequest = NewPullRequestFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:new-pull-request">;

/**
 * The command of a call that creates a pull request, and the body that an MCP tool gets, or an empty text for each one that the call lacks
 *
 * @intent Gives has-description its input
 * @see urn:urn-smith-tools:pr-prep:definition:new-pull-request
 */
export const NewPullRequestSchema: v.GenericSchema<unknown, NewPullRequest> = rt.define<NewPullRequest>("urn:urn-smith-tools:pr-prep:definition:new-pull-request", rt.object({ command: CommandSchema, body: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["command", "body"] }));

/**
 * One command to read
 *
 * @intent Gives each operation that reads a branch or a repository its input
 * @see urn:urn-smith-tools:pr-prep:definition:command-text
 */
export type CommandTextFields = {
  command: Command;
};

/**
 * One command to read
 *
 * @intent Gives each operation that reads a branch or a repository its input
 * @see urn:urn-smith-tools:pr-prep:definition:command-text
 */
export type CommandText = CommandTextFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:command-text">;

/**
 * One command to read
 *
 * @intent Gives each operation that reads a branch or a repository its input
 * @see urn:urn-smith-tools:pr-prep:definition:command-text
 */
export const CommandTextSchema: v.GenericSchema<unknown, CommandText> = rt.define<CommandText>("urn:urn-smith-tools:pr-prep:definition:command-text", rt.object({ command: CommandSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["command"] }));

export interface PrPrepImplementation {
  /**
   * The word at the start of a typed subject
   *
   * @intent Reads the type the same way for the commit rules and the pull request summary
   * @see urn:urn-smith-tools:pr-prep:operation:commit-type
   */
  commitType: {
    typed(input: SubjectTextFields): string;
  };
  /**
   * The value of the head field or the --head flag
   *
   * @intent Finds the branch that must be prepared, even when it is not the branch checked out
   * @see urn:urn-smith-tools:pr-prep:operation:head-branch
   */
  headBranch: {
    named(input: CommandTextFields): string;
  };
  /**
   * The value of the base field, the --base flag or the -B flag
   *
   * @intent Finds the branch that the pull request stacks on
   * @see urn:urn-smith-tools:pr-prep:operation:base-branch
   */
  baseBranch: {
    named(input: CommandTextFields): string;
  };
  /**
   * The owner and name from the repos/owner/name/pulls path of the command
   *
   * @intent Finds the repository of the pull request without asking git
   * @see urn:urn-smith-tools:pr-prep:operation:repo
   */
  repo: {
    named(input: CommandTextFields): string;
  };
}

/**
 * True when the subject starts with a word, an optional scope in parentheses, an optional ! and a colon
 *
 * @intent Tells a Conventional Commits subject from one with no type
 * @see urn:urn-smith-tools:pr-prep:operation:is-typed
 */
export function isTyped(input: SubjectTextFields): boolean {
  return core.matches({ text: input.subject, regex: rt.parseOrFail(core.RegexSchema, "[a-zA-Z0-9_]+(\\([^)]*\\))?!?:(.|\\n|\\r)*", "urn:urn-smith-tools:pr-prep:operation:is-typed") });
}

/**
 * The word at the start of a typed subject
 *
 * @intent Reads the type the same way for the commit rules and the pull request summary
 * @see urn:urn-smith-tools:pr-prep:operation:commit-type
 */
export type CommitTypeResult = { output: "typed"; value: string } | { output: "untyped" };

/**
 * The word at the start of a typed subject
 *
 * @intent Reads the type the same way for the commit rules and the pull request summary
 * @see urn:urn-smith-tools:pr-prep:operation:commit-type
 */
export function commitType(input: SubjectTextFields): CommitTypeResult {
  if (isTyped(input)) return { output: "typed", value: implementation.commitType.typed(input) };
  return { output: "untyped" };
}

/**
 * The name of the output of commit-type whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:commit-type
 */
export function commitTypeOutputName(input: SubjectTextFields): "typed" | "untyped" {
  if (isTyped(input)) return "typed";
  return "untyped";
}

/**
 * The package.json scripts that check-commits runs for a change: lint:markdown, lint:prose and build:sites when each path ends with .md in any case, and otherwise test, lint, lint:markdown, lint:prose, build and build:sites
 *
 * @intent Runs the test suite only for a change that can alter what the tests check
 * @see urn:urn-smith-tools:pr-prep:operation:checks-of-files
 */
export function checksOfFiles(input: ChangedFilesFields): Scripts {
  return (core.all<string>({ list: (input.paths as never), holds: ({ item: file }) => core.endsWith({ text: core.caseFold({ text: file }), part: ".md" }) }) ? rt.parseOrFail(ScriptsSchema, ["lint:markdown", "lint:prose", "build:sites"], "urn:urn-smith-tools:pr-prep:operation:checks-of-files") : rt.parseOrFail(ScriptsSchema, ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"], "urn:urn-smith-tools:pr-prep:operation:checks-of-files"));
}

/**
 * True for a tool whose name ends with create_pull_request, for gh pr create, and for a gh api call to the pulls list of a repository that is not a GET
 *
 * @intent Catches every way an agent can create a pull request, and lets every read through
 * @see urn:urn-smith-tools:pr-prep:operation:creates-pull-request
 */
export function createsPullRequest(input: ToolCallFields): boolean {
  return (core.endsWith({ text: input["tool-name"], part: "create_pull_request" }) || (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[^a-zA-Z0-9_])?gh[ \\t\\n\\r]+pr[ \\t\\n\\r]+create([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:pr-prep:operation:creates-pull-request") }) || (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[^a-zA-Z0-9_])?gh[ \\t\\n\\r]+api([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:pr-prep:operation:creates-pull-request") }) && (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[^a-zA-Z0-9_])?repos/[^ \\t\\n\\r/]+/[^ \\t\\n\\r/]+/pulls([\"' \\t\\n\\r](.|\\n|\\r)*)?", "urn:urn-smith-tools:pr-prep:operation:creates-pull-request") }) && core.not({ value: core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*(-X|--method)[ \\t\\n\\r]*GET([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:pr-prep:operation:creates-pull-request") }) })))));
}

/**
 * True when a call that creates a pull request also gives it a description
 *
 * @intent Lets the gate refuse text that is not the pull request summary
 * @see urn:urn-smith-tools:pr-prep:operation:has-description
 */
export function hasDescription(input: NewPullRequestFields): boolean {
  return (core.matches({ text: input.body, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*[^ \\t\\n\\r](.|\\n|\\r)*", "urn:urn-smith-tools:pr-prep:operation:has-description") }) || (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[ \\t\\n\\r])?(-[fF]|--field|--raw-field)[= \\t\\n\\r]*([\"']body=[^\"']|body=([\"'][ \\t\\n\\r]*)?[^ \\t\\n\\r\"'])(.|\\n|\\r)*", "urn:urn-smith-tools:pr-prep:operation:has-description") }) || (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[ \\t\\n\\r])?(--body[= \\t\\n\\r]+|-b[= \\t\\n\\r]*)([\"'][ \\t\\n\\r]*)?[^ \\t\\n\\r\"'](.|\\n|\\r)*", "urn:urn-smith-tools:pr-prep:operation:has-description") }) || (core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[ \\t\\n\\r])?(--input|--body-file|--fill|--fill-first|--fill-verbose|--template|-T)([= \\t\\n\\r](.|\\n|\\r)*)?", "urn:urn-smith-tools:pr-prep:operation:has-description") }) || core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[^a-zA-Z0-9_])?gh[ \\t\\n\\r]+pr[ \\t\\n\\r]+create[ \\t\\n\\r]((.|\\n|\\r)*[ \\t\\n\\r])?-[fF](.|\\n|\\r)*", "urn:urn-smith-tools:pr-prep:operation:has-description") })))));
}

/**
 * True when the command holds a head field or a --head flag with a value
 *
 * @intent Tells a command that names its head branch from one that does not
 * @see urn:urn-smith-tools:pr-prep:operation:has-head
 */
export function hasHead(input: CommandTextFields): boolean {
  return core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*(-[fF][ \\t\\n\\r]+head=|--head[= \\t\\n\\r]+)[\"']?[^ \\t\\n\\r\"'](.|\\n|\\r)*", "urn:urn-smith-tools:pr-prep:operation:has-head") });
}

/**
 * The value of the head field or the --head flag
 *
 * @intent Finds the branch that must be prepared, even when it is not the branch checked out
 * @see urn:urn-smith-tools:pr-prep:operation:head-branch
 */
export type HeadBranchResult = { output: "named"; value: string } | { output: "unnamed" };

/**
 * The value of the head field or the --head flag
 *
 * @intent Finds the branch that must be prepared, even when it is not the branch checked out
 * @see urn:urn-smith-tools:pr-prep:operation:head-branch
 */
export function headBranch(input: CommandTextFields): HeadBranchResult {
  if (hasHead(input)) return { output: "named", value: implementation.headBranch.named(input) };
  return { output: "unnamed" };
}

/**
 * The name of the output of head-branch whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:head-branch
 */
export function headBranchOutputName(input: CommandTextFields): "named" | "unnamed" {
  if (hasHead(input)) return "named";
  return "unnamed";
}

/**
 * True when the command holds a base field, a --base flag or a -B flag with a value
 *
 * @intent Tells a command that names its base branch from one that does not
 * @see urn:urn-smith-tools:pr-prep:operation:has-base
 */
export function hasBase(input: CommandTextFields): boolean {
  return core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*(-[fF][ \\t\\n\\r]+base=|(--base|-B)[= \\t\\n\\r]+)[\"']?[^ \\t\\n\\r\"'](.|\\n|\\r)*", "urn:urn-smith-tools:pr-prep:operation:has-base") });
}

/**
 * The value of the base field, the --base flag or the -B flag
 *
 * @intent Finds the branch that the pull request stacks on
 * @see urn:urn-smith-tools:pr-prep:operation:base-branch
 */
export type BaseBranchResult = { output: "named"; value: string } | { output: "unnamed" };

/**
 * The value of the base field, the --base flag or the -B flag
 *
 * @intent Finds the branch that the pull request stacks on
 * @see urn:urn-smith-tools:pr-prep:operation:base-branch
 */
export function baseBranch(input: CommandTextFields): BaseBranchResult {
  if (hasBase(input)) return { output: "named", value: implementation.baseBranch.named(input) };
  return { output: "unnamed" };
}

/**
 * The name of the output of base-branch whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:base-branch
 */
export function baseBranchOutputName(input: CommandTextFields): "named" | "unnamed" {
  if (hasBase(input)) return "named";
  return "unnamed";
}

/**
 * True when the command holds a repos/owner/name/pulls path
 *
 * @intent Tells a command that names its repository from one that does not
 * @see urn:urn-smith-tools:pr-prep:operation:has-repo
 */
export function hasRepo(input: CommandTextFields): boolean {
  return core.matches({ text: input.command, regex: rt.parseOrFail(core.RegexSchema, "((.|\\n|\\r)*[^a-zA-Z0-9_])?repos/[^ \\t\\n\\r/\"']+/[^ \\t\\n\\r/\"']+/pulls([^a-zA-Z0-9_](.|\\n|\\r)*)?", "urn:urn-smith-tools:pr-prep:operation:has-repo") });
}

/**
 * The owner and name from the repos/owner/name/pulls path of the command
 *
 * @intent Finds the repository of the pull request without asking git
 * @see urn:urn-smith-tools:pr-prep:operation:repo
 */
export type RepoResult = { output: "named"; value: string } | { output: "unnamed" };

/**
 * The owner and name from the repos/owner/name/pulls path of the command
 *
 * @intent Finds the repository of the pull request without asking git
 * @see urn:urn-smith-tools:pr-prep:operation:repo
 */
export function repo(input: CommandTextFields): RepoResult {
  if (hasRepo(input)) return { output: "named", value: implementation.repo.named(input) };
  return { output: "unnamed" };
}

/**
 * The name of the output of repo whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:repo
 */
export function repoOutputName(input: CommandTextFields): "named" | "unnamed" {
  if (hasRepo(input)) return "named";
  return "unnamed";
}
