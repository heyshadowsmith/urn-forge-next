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

/** The subject line of a commit, before URN Smith checks it */
export type UncheckedSubject = string & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:subject">>;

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

/** The path of one file, from the root of the repository, before URN Smith checks it */
export type UncheckedPath = string & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:path">>;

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

/** The paths of the files that a change touches, before URN Smith checks it */
export type UncheckedPaths = UncheckedPath[] & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:paths">>;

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

/** The name of the tool that the agent calls, such as Bash or an MCP tool, before URN Smith checks it */
export type UncheckedToolName = string & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:tool-name">>;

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

/** The shell command of a call, or an empty text for a call with no command, before URN Smith checks it */
export type UncheckedCommand = string & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:command">>;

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

/** One subject to read, before URN Smith checks it */
export type UncheckedSubjectText = {
  subject: UncheckedSubject;
};

/**
 * One subject to read
 *
 * @intent Gives is-typed and commit-type their input
 * @see urn:urn-smith-tools:pr-prep:definition:subject-text
 */
export const SubjectTextSchema: v.GenericSchema<unknown, SubjectText> = rt.define<SubjectText>("urn:urn-smith-tools:pr-prep:definition:subject-text", rt.object({ subject: SubjectSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["subject"] }));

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

/** The paths of the files that a change touches, before URN Smith checks it */
export type UncheckedChangedFiles = {
  paths: UncheckedPaths;
};

/**
 * The paths of the files that a change touches
 *
 * @intent Gives checks-of-files its input
 * @see urn:urn-smith-tools:pr-prep:definition:changed-files
 */
export const ChangedFilesSchema: v.GenericSchema<unknown, ChangedFiles> = rt.define<ChangedFiles>("urn:urn-smith-tools:pr-prep:definition:changed-files", rt.object({ paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["paths"] }));

/**
 * The name of one script in package.json
 *
 * @intent Names one check that check-commits runs
 * @see urn:urn-smith-tools:pr-prep:definition:script
 */
export type Script = string & v.Brand<"urn:urn-smith-tools:pr-prep:definition:script">;

/** The name of one script in package.json, before URN Smith checks it */
export type UncheckedScript = string & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:script">>;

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

/** The names of the scripts in package.json that check-commits runs, in their order, before URN Smith checks it */
export type UncheckedScripts = UncheckedScript[] & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:scripts">>;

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

/** The name of the tool and the command of one call, before URN Smith checks it */
export type UncheckedToolCall = {
  "tool-name": UncheckedToolName;
  command: UncheckedCommand;
};

/**
 * The name of the tool and the command of one call
 *
 * @intent Gives creates-pull-request its input
 * @see urn:urn-smith-tools:pr-prep:definition:tool-call
 */
export const ToolCallSchema: v.GenericSchema<unknown, ToolCall> = rt.define<ToolCall>("urn:urn-smith-tools:pr-prep:definition:tool-call", rt.object({ "tool-name": ToolNameSchema, command: CommandSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["tool-name", "command"] }));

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

/** The command of a call that creates a pull request, and the body that an MCP tool gets, or an empty text for each one that the call lacks, before URN Smith checks it */
export type UncheckedNewPullRequest = {
  command: UncheckedCommand;
  body: string;
};

/**
 * The command of a call that creates a pull request, and the body that an MCP tool gets, or an empty text for each one that the call lacks
 *
 * @intent Gives has-description its input
 * @see urn:urn-smith-tools:pr-prep:definition:new-pull-request
 */
export const NewPullRequestSchema: v.GenericSchema<unknown, NewPullRequest> = rt.define<NewPullRequest>("urn:urn-smith-tools:pr-prep:definition:new-pull-request", rt.object({ command: CommandSchema, body: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command", "body"] }));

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

/** One command to read, before URN Smith checks it */
export type UncheckedCommandText = {
  command: UncheckedCommand;
};

/**
 * One command to read
 *
 * @intent Gives each operation that reads a branch or a repository its input
 * @see urn:urn-smith-tools:pr-prep:definition:command-text
 */
export const CommandTextSchema: v.GenericSchema<unknown, CommandText> = rt.define<CommandText>("urn:urn-smith-tools:pr-prep:definition:command-text", rt.object({ command: CommandSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }));

/**
 * The number of a pull request or a stack on GitHub
 *
 * @intent Names one pull request or one stack
 * @see urn:urn-smith-tools:pr-prep:definition:pull-number
 */
export type PullNumber = rt.Decimal & v.Brand<"urn:urn-smith-tools:pr-prep:definition:pull-number">;

/** The number of a pull request or a stack on GitHub, before URN Smith checks it */
export type UncheckedPullNumber = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:pull-number">>;

/**
 * The number of a pull request or a stack on GitHub
 *
 * @intent Names one pull request or one stack
 * @see urn:urn-smith-tools:pr-prep:definition:pull-number
 */
export const PullNumberSchema: v.GenericSchema<unknown, PullNumber> = rt.define<PullNumber>("urn:urn-smith-tools:pr-prep:definition:pull-number", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * One pull request of a stack, with its state
 *
 * @intent Tells which pull request is the top of a stack, and if it is open
 * @see urn:urn-smith-tools:pr-prep:definition:stack-pull
 */
export type StackPullFields = {
  number: PullNumber;
  state: string;
};

/**
 * One pull request of a stack, with its state
 *
 * @intent Tells which pull request is the top of a stack, and if it is open
 * @see urn:urn-smith-tools:pr-prep:definition:stack-pull
 */
export type StackPull = StackPullFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:stack-pull">;

/** One pull request of a stack, with its state, before URN Smith checks it */
export type UncheckedStackPull = {
  number: UncheckedPullNumber;
  state: string;
};

/**
 * One pull request of a stack, with its state
 *
 * @intent Tells which pull request is the top of a stack, and if it is open
 * @see urn:urn-smith-tools:pr-prep:definition:stack-pull
 */
export const StackPullSchema: v.GenericSchema<unknown, StackPull> = rt.define<StackPull>("urn:urn-smith-tools:pr-prep:definition:stack-pull", rt.object({ number: PullNumberSchema, state: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["number", "state"] }));

/**
 * The pull requests of a stack, from the bottom to the top
 *
 * @intent Holds the order in which the stack merges
 * @see urn:urn-smith-tools:pr-prep:definition:stack-pulls
 */
export type StackPulls = StackPull[] & v.Brand<"urn:urn-smith-tools:pr-prep:definition:stack-pulls">;

/** The pull requests of a stack, from the bottom to the top, before URN Smith checks it */
export type UncheckedStackPulls = UncheckedStackPull[] & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:stack-pulls">>;

/**
 * The pull requests of a stack, from the bottom to the top
 *
 * @intent Holds the order in which the stack merges
 * @see urn:urn-smith-tools:pr-prep:definition:stack-pulls
 */
export const StackPullsSchema: v.GenericSchema<unknown, StackPulls> = rt.define<StackPulls>("urn:urn-smith-tools:pr-prep:definition:stack-pulls", rt.list(StackPullSchema));

/**
 * One GitHub stack, with its pull requests and whether it is open
 *
 * @intent Tells if a new pull request can join the stack
 * @see urn:urn-smith-tools:pr-prep:definition:stack
 */
export type StackFields = {
  number: PullNumber;
  open: boolean;
  pulls: StackPulls;
};

/**
 * One GitHub stack, with its pull requests and whether it is open
 *
 * @intent Tells if a new pull request can join the stack
 * @see urn:urn-smith-tools:pr-prep:definition:stack
 */
export type Stack = StackFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:stack">;

/** One GitHub stack, with its pull requests and whether it is open, before URN Smith checks it */
export type UncheckedStack = {
  number: UncheckedPullNumber;
  open: boolean;
  pulls: UncheckedStackPulls;
};

/**
 * One GitHub stack, with its pull requests and whether it is open
 *
 * @intent Tells if a new pull request can join the stack
 * @see urn:urn-smith-tools:pr-prep:definition:stack
 */
export const StackSchema: v.GenericSchema<unknown, Stack> = rt.define<Stack>("urn:urn-smith-tools:pr-prep:definition:stack", rt.object({ number: PullNumberSchema, open: rt.boolean(), pulls: StackPullsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["number", "open", "pulls"] }));

/**
 * The stacks of the repository
 *
 * @intent Holds the stacks that a new pull request can join
 * @see urn:urn-smith-tools:pr-prep:definition:stacks
 */
export type Stacks = Stack[] & v.Brand<"urn:urn-smith-tools:pr-prep:definition:stacks">;

/** The stacks of the repository, before URN Smith checks it */
export type UncheckedStacks = UncheckedStack[] & Partial<v.Brand<"urn:urn-smith-tools:pr-prep:definition:stacks">>;

/**
 * The stacks of the repository
 *
 * @intent Holds the stacks that a new pull request can join
 * @see urn:urn-smith-tools:pr-prep:definition:stacks
 */
export const StacksSchema: v.GenericSchema<unknown, Stacks> = rt.define<Stacks>("urn:urn-smith-tools:pr-prep:definition:stacks", rt.list(StackSchema));

/**
 * The branch and the head commit of a new pull request, the commit that was prepared and the verdict of the risk report of the head commit when they exist, its base branch, the open pull request with that branch as its head when one exists, the stacks, and the error when GitHub did not give them
 *
 * @intent Holds what decides if a pull request can open
 * @see urn:urn-smith-tools:pr-prep:definition:pull-request-facts
 */
export type PullRequestFactsFields = {
  branch: string;
  "head-commit": string;
  "prepared-commit"?: string;
  verdict?: string;
  base: string;
  "base-pull"?: PullNumber;
  stacks: Stacks;
  "stacks-error"?: string;
};

/**
 * The branch and the head commit of a new pull request, the commit that was prepared and the verdict of the risk report of the head commit when they exist, its base branch, the open pull request with that branch as its head when one exists, the stacks, and the error when GitHub did not give them
 *
 * @intent Holds what decides if a pull request can open
 * @see urn:urn-smith-tools:pr-prep:definition:pull-request-facts
 */
export type PullRequestFacts = PullRequestFactsFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:pull-request-facts">;

/** The branch and the head commit of a new pull request, the commit that was prepared and the verdict of the risk report of the head commit when they exist, its base branch, the open pull request with that branch as its head when one exists, the stacks, and the error when GitHub did not give them, before URN Smith checks it */
export type UncheckedPullRequestFacts = {
  branch: string;
  "head-commit": string;
  "prepared-commit"?: string;
  verdict?: string;
  base: string;
  "base-pull"?: UncheckedPullNumber;
  stacks: UncheckedStacks;
  "stacks-error"?: string;
};

/**
 * The branch and the head commit of a new pull request, the commit that was prepared and the verdict of the risk report of the head commit when they exist, its base branch, the open pull request with that branch as its head when one exists, the stacks, and the error when GitHub did not give them
 *
 * @intent Holds what decides if a pull request can open
 * @see urn:urn-smith-tools:pr-prep:definition:pull-request-facts
 */
export const PullRequestFactsSchema: v.GenericSchema<unknown, PullRequestFacts> = rt.define<PullRequestFacts>("urn:urn-smith-tools:pr-prep:definition:pull-request-facts", rt.object({ branch: rt.string(), "head-commit": rt.string(), "prepared-commit": rt.string(), verdict: rt.string(), base: rt.string(), "base-pull": PullNumberSchema, stacks: StacksSchema, "stacks-error": rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["branch", "head-commit", "base", "stacks"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface PrPrepImplementation {
  /**
   * True when the subject starts with a word, an optional scope in parentheses, an optional ! and a colon
   *
   * @intent Tells a Conventional Commits subject from one with no type
   * @see urn:urn-smith-tools:pr-prep:operation:is-typed
   */
  isTyped(input: SubjectTextFields): boolean;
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
   * The package.json scripts that check-commits runs for a change: lint:markdown, lint:prose and build:sites when each path ends with .md in any case, and otherwise test, lint, lint:markdown, lint:prose, build and build:sites
   *
   * @intent Runs the test suite only for a change that can alter what the tests check
   * @see urn:urn-smith-tools:pr-prep:operation:checks-of-files
   */
  checksOfFiles(input: ChangedFilesFields): UncheckedScripts;
  /**
   * True for a tool whose name ends with create_pull_request, for gh pr create, and for a gh api call to the pulls list of a repository, also with a shell variable for its owner and name, that is not a GET
   *
   * @intent Catches every way an agent can create a pull request, and lets every read through
   * @see urn:urn-smith-tools:pr-prep:operation:creates-pull-request
   */
  createsPullRequest(input: ToolCallFields): boolean;
  /**
   * True when a call that creates a pull request also gives it a description
   *
   * @intent Lets the gate refuse text that is not the pull request summary
   * @see urn:urn-smith-tools:pr-prep:operation:has-description
   */
  hasDescription(input: NewPullRequestFields): boolean;
  /**
   * True when the command holds a head field or a --head flag with a value
   *
   * @intent Tells a command that names its head branch from one that does not
   * @see urn:urn-smith-tools:pr-prep:operation:has-head
   */
  hasHead(input: CommandTextFields): boolean;
  /**
   * True when the head field or the --head flag of the command holds a $ or a backtick, so the shell fills it in later
   *
   * @intent Lets the gate refuse a branch name that it cannot read
   * @see urn:urn-smith-tools:pr-prep:operation:has-variable-head
   */
  hasVariableHead(input: CommandTextFields): boolean;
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
   * True when the command holds a base field, a --base flag or a -B flag with a value
   *
   * @intent Tells a command that names its base branch from one that does not
   * @see urn:urn-smith-tools:pr-prep:operation:has-base
   */
  hasBase(input: CommandTextFields): boolean;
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
   * True when the command holds a repos/owner/name/pulls path
   *
   * @intent Tells a command that names its repository from one that does not
   * @see urn:urn-smith-tools:pr-prep:operation:has-repo
   */
  hasRepo(input: CommandTextFields): boolean;
  /**
   * The owner and name from the repos/owner/name/pulls path of the command
   *
   * @intent Finds the repository of the pull request without asking git
   * @see urn:urn-smith-tools:pr-prep:operation:repo
   */
  repo: {
    named(input: CommandTextFields): string;
  };
  /**
   * True when the branch is not prepared, has commits after it was prepared, or has no risk report or an invalid one, and when the base is not main and the stacks are not known, no open pull request has the base as its head, or that pull request is not the top of its open stack
   *
   * @intent Stops a pull request that skipped its checks, or that could merge into a branch that is not main
   * @see urn:urn-smith-tools:pr-prep:operation:is-blocked
   */
  isBlocked(input: PullRequestFactsFields): boolean;
  /**
   * Allows the pull request, or refuses it with the first reason, in the order of is-blocked, and what to do
   *
   * @intent Gives the gate one answer, and tells the agent how to go on
   * @see urn:urn-smith-tools:pr-prep:operation:open-pull-request
   */
  openPullRequest: {
    refused(input: PullRequestFactsFields): string;
  };
}

const isTyped$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["subject"] }))];

/**
 * True when the subject starts with a word, an optional scope in parentheses, an optional ! and a colon
 *
 * @intent Tells a Conventional Commits subject from one with no type
 * @see urn:urn-smith-tools:pr-prep:operation:is-typed
 */
export function isTyped(input: SubjectTextFields): boolean {
  return isTyped$(rt.received(SubjectTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:is-typed", ...isTyped$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:pr-prep:operation:is-typed
 */
export function isTyped$(input: SubjectTextFields): boolean {
  return rt.returned(rt.boolean(), implementation.isTyped(input), "urn:urn-smith-tools:pr-prep:operation:is-typed");
}

/**
 * The word at the start of a typed subject
 *
 * @intent Reads the type the same way for the commit rules and the pull request summary
 * @see urn:urn-smith-tools:pr-prep:operation:commit-type
 */
export type CommitTypeResult = { output: "typed"; value: string } | { output: "untyped" };

const commitType$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["subject"] }))];

/**
 * The word at the start of a typed subject
 *
 * @intent Reads the type the same way for the commit rules and the pull request summary
 * @see urn:urn-smith-tools:pr-prep:operation:commit-type
 */
export function commitType(input: SubjectTextFields): CommitTypeResult {
  input = rt.received(SubjectTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:commit-type", ...commitType$rules);
  if (isTyped$(input)) return { output: "typed", value: rt.returned(rt.string(), implementation.commitType.typed(input), "urn:urn-smith-tools:pr-prep:operation:commit-type") };
  return { output: "untyped" };
}

/**
 * The name of the output of commit-type whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:commit-type
 */
export function commitTypeOutputName(input: SubjectTextFields): "typed" | "untyped" {
  input = rt.received(SubjectTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:commit-type", ...commitType$rules);
  if (isTyped$(input)) return "typed";
  return "untyped";
}

const checksOfFiles$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["paths"] }))];

/**
 * The package.json scripts that check-commits runs for a change: lint:markdown, lint:prose and build:sites when each path ends with .md in any case, and otherwise test, lint, lint:markdown, lint:prose, build and build:sites
 *
 * @intent Runs the test suite only for a change that can alter what the tests check
 * @see urn:urn-smith-tools:pr-prep:operation:checks-of-files
 */
export function checksOfFiles(input: ChangedFilesFields): Scripts {
  input = rt.received(ChangedFilesSchema, input, "urn:urn-smith-tools:pr-prep:operation:checks-of-files", ...checksOfFiles$rules);
  return rt.returned(ScriptsSchema, implementation.checksOfFiles(input), "urn:urn-smith-tools:pr-prep:operation:checks-of-files");
}

const createsPullRequest$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["tool-name", "command"] }))];

/**
 * True for a tool whose name ends with create_pull_request, for gh pr create, and for a gh api call to the pulls list of a repository, also with a shell variable for its owner and name, that is not a GET
 *
 * @intent Catches every way an agent can create a pull request, and lets every read through
 * @see urn:urn-smith-tools:pr-prep:operation:creates-pull-request
 */
export function createsPullRequest(input: ToolCallFields): boolean {
  input = rt.received(ToolCallSchema, input, "urn:urn-smith-tools:pr-prep:operation:creates-pull-request", ...createsPullRequest$rules);
  return rt.returned(rt.boolean(), implementation.createsPullRequest(input), "urn:urn-smith-tools:pr-prep:operation:creates-pull-request");
}

const hasDescription$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command", "body"] }))];

/**
 * True when a call that creates a pull request also gives it a description
 *
 * @intent Lets the gate refuse text that is not the pull request summary
 * @see urn:urn-smith-tools:pr-prep:operation:has-description
 */
export function hasDescription(input: NewPullRequestFields): boolean {
  input = rt.received(NewPullRequestSchema, input, "urn:urn-smith-tools:pr-prep:operation:has-description", ...hasDescription$rules);
  return rt.returned(rt.boolean(), implementation.hasDescription(input), "urn:urn-smith-tools:pr-prep:operation:has-description");
}

const hasHead$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * True when the command holds a head field or a --head flag with a value
 *
 * @intent Tells a command that names its head branch from one that does not
 * @see urn:urn-smith-tools:pr-prep:operation:has-head
 */
export function hasHead(input: CommandTextFields): boolean {
  return hasHead$(rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:has-head", ...hasHead$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:pr-prep:operation:has-head
 */
export function hasHead$(input: CommandTextFields): boolean {
  return rt.returned(rt.boolean(), implementation.hasHead(input), "urn:urn-smith-tools:pr-prep:operation:has-head");
}

const hasVariableHead$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * True when the head field or the --head flag of the command holds a $ or a backtick, so the shell fills it in later
 *
 * @intent Lets the gate refuse a branch name that it cannot read
 * @see urn:urn-smith-tools:pr-prep:operation:has-variable-head
 */
export function hasVariableHead(input: CommandTextFields): boolean {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:has-variable-head", ...hasVariableHead$rules);
  return rt.returned(rt.boolean(), implementation.hasVariableHead(input), "urn:urn-smith-tools:pr-prep:operation:has-variable-head");
}

/**
 * The value of the head field or the --head flag
 *
 * @intent Finds the branch that must be prepared, even when it is not the branch checked out
 * @see urn:urn-smith-tools:pr-prep:operation:head-branch
 */
export type HeadBranchResult = { output: "named"; value: string } | { output: "unnamed" };

const headBranch$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * The value of the head field or the --head flag
 *
 * @intent Finds the branch that must be prepared, even when it is not the branch checked out
 * @see urn:urn-smith-tools:pr-prep:operation:head-branch
 */
export function headBranch(input: CommandTextFields): HeadBranchResult {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:head-branch", ...headBranch$rules);
  if (hasHead$(input)) return { output: "named", value: rt.returned(rt.string(), implementation.headBranch.named(input), "urn:urn-smith-tools:pr-prep:operation:head-branch") };
  return { output: "unnamed" };
}

/**
 * The name of the output of head-branch whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:head-branch
 */
export function headBranchOutputName(input: CommandTextFields): "named" | "unnamed" {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:head-branch", ...headBranch$rules);
  if (hasHead$(input)) return "named";
  return "unnamed";
}

const hasBase$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * True when the command holds a base field, a --base flag or a -B flag with a value
 *
 * @intent Tells a command that names its base branch from one that does not
 * @see urn:urn-smith-tools:pr-prep:operation:has-base
 */
export function hasBase(input: CommandTextFields): boolean {
  return hasBase$(rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:has-base", ...hasBase$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:pr-prep:operation:has-base
 */
export function hasBase$(input: CommandTextFields): boolean {
  return rt.returned(rt.boolean(), implementation.hasBase(input), "urn:urn-smith-tools:pr-prep:operation:has-base");
}

/**
 * The value of the base field, the --base flag or the -B flag
 *
 * @intent Finds the branch that the pull request stacks on
 * @see urn:urn-smith-tools:pr-prep:operation:base-branch
 */
export type BaseBranchResult = { output: "named"; value: string } | { output: "unnamed" };

const baseBranch$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * The value of the base field, the --base flag or the -B flag
 *
 * @intent Finds the branch that the pull request stacks on
 * @see urn:urn-smith-tools:pr-prep:operation:base-branch
 */
export function baseBranch(input: CommandTextFields): BaseBranchResult {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:base-branch", ...baseBranch$rules);
  if (hasBase$(input)) return { output: "named", value: rt.returned(rt.string(), implementation.baseBranch.named(input), "urn:urn-smith-tools:pr-prep:operation:base-branch") };
  return { output: "unnamed" };
}

/**
 * The name of the output of base-branch whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:base-branch
 */
export function baseBranchOutputName(input: CommandTextFields): "named" | "unnamed" {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:base-branch", ...baseBranch$rules);
  if (hasBase$(input)) return "named";
  return "unnamed";
}

const hasRepo$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * True when the command holds a repos/owner/name/pulls path
 *
 * @intent Tells a command that names its repository from one that does not
 * @see urn:urn-smith-tools:pr-prep:operation:has-repo
 */
export function hasRepo(input: CommandTextFields): boolean {
  return hasRepo$(rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:has-repo", ...hasRepo$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:pr-prep:operation:has-repo
 */
export function hasRepo$(input: CommandTextFields): boolean {
  return rt.returned(rt.boolean(), implementation.hasRepo(input), "urn:urn-smith-tools:pr-prep:operation:has-repo");
}

/**
 * The owner and name from the repos/owner/name/pulls path of the command
 *
 * @intent Finds the repository of the pull request without asking git
 * @see urn:urn-smith-tools:pr-prep:operation:repo
 */
export type RepoResult = { output: "named"; value: string } | { output: "unnamed" };

const repo$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command"] }))];

/**
 * The owner and name from the repos/owner/name/pulls path of the command
 *
 * @intent Finds the repository of the pull request without asking git
 * @see urn:urn-smith-tools:pr-prep:operation:repo
 */
export function repo(input: CommandTextFields): RepoResult {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:repo", ...repo$rules);
  if (hasRepo$(input)) return { output: "named", value: rt.returned(rt.string(), implementation.repo.named(input), "urn:urn-smith-tools:pr-prep:operation:repo") };
  return { output: "unnamed" };
}

/**
 * The name of the output of repo whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:repo
 */
export function repoOutputName(input: CommandTextFields): "named" | "unnamed" {
  input = rt.received(CommandTextSchema, input, "urn:urn-smith-tools:pr-prep:operation:repo", ...repo$rules);
  if (hasRepo$(input)) return "named";
  return "unnamed";
}

const isBlocked$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["branch", "head-commit", "base", "stacks"] }))];

/**
 * True when the branch is not prepared, has commits after it was prepared, or has no risk report or an invalid one, and when the base is not main and the stacks are not known, no open pull request has the base as its head, or that pull request is not the top of its open stack
 *
 * @intent Stops a pull request that skipped its checks, or that could merge into a branch that is not main
 * @see urn:urn-smith-tools:pr-prep:operation:is-blocked
 */
export function isBlocked(input: PullRequestFactsFields): boolean {
  return isBlocked$(rt.received(PullRequestFactsSchema, input, "urn:urn-smith-tools:pr-prep:operation:is-blocked", ...isBlocked$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:pr-prep:operation:is-blocked
 */
export function isBlocked$(input: PullRequestFactsFields): boolean {
  return rt.returned(rt.boolean(), implementation.isBlocked(input), "urn:urn-smith-tools:pr-prep:operation:is-blocked");
}

/**
 * Allows the pull request, or refuses it with the first reason, in the order of is-blocked, and what to do
 *
 * @intent Gives the gate one answer, and tells the agent how to go on
 * @see urn:urn-smith-tools:pr-prep:operation:open-pull-request
 */
export type OpenPullRequestResult = { output: "refused"; value: string } | { output: "allowed" };

const openPullRequest$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["branch", "head-commit", "base", "stacks"] }))];

/**
 * Allows the pull request, or refuses it with the first reason, in the order of is-blocked, and what to do
 *
 * @intent Gives the gate one answer, and tells the agent how to go on
 * @see urn:urn-smith-tools:pr-prep:operation:open-pull-request
 */
export function openPullRequest(input: PullRequestFactsFields): OpenPullRequestResult {
  input = rt.received(PullRequestFactsSchema, input, "urn:urn-smith-tools:pr-prep:operation:open-pull-request", ...openPullRequest$rules);
  if (isBlocked$(input)) return { output: "refused", value: rt.returned(rt.string(), implementation.openPullRequest.refused(input), "urn:urn-smith-tools:pr-prep:operation:open-pull-request") };
  return { output: "allowed" };
}

/**
 * The name of the output of open-pull-request whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:open-pull-request
 */
export function openPullRequestOutputName(input: PullRequestFactsFields): "refused" | "allowed" {
  input = rt.received(PullRequestFactsSchema, input, "urn:urn-smith-tools:pr-prep:operation:open-pull-request", ...openPullRequest$rules);
  if (isBlocked$(input)) return "refused";
  return "allowed";
}
