import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./command-line.implementation.ts";

/**
 * The words after urn-smith on the command line, in their order
 *
 * @intent Holds what a person or an agent writes
 * @see urn:urn-smith:command-line:definition:words
 */
export type Words = string[] & v.Brand<"urn:urn-smith:command-line:definition:words">;

/** The words after urn-smith on the command line, in their order, before URN Smith checks it */
export type UncheckedWords = string[] & Partial<v.Brand<"urn:urn-smith:command-line:definition:words">>;

/**
 * The words after urn-smith on the command line, in their order
 *
 * @intent Holds what a person or an agent writes
 * @see urn:urn-smith:command-line:definition:words
 */
export const WordsSchema: v.GenericSchema<unknown, Words> = rt.define<Words>("urn:urn-smith:command-line:definition:words", rt.list(rt.string()));

/**
 * The names of the commands that the help tells about, in the order of the usage
 *
 * @intent Promises which help comes for which words, and leaves its text free to improve
 * @see urn:urn-smith:command-line:definition:help-topics
 */
export type HelpTopics = string[] & v.Brand<"urn:urn-smith:command-line:definition:help-topics">;

/** The names of the commands that the help tells about, in the order of the usage, before URN Smith checks it */
export type UncheckedHelpTopics = string[] & Partial<v.Brand<"urn:urn-smith:command-line:definition:help-topics">>;

/**
 * The names of the commands that the help tells about, in the order of the usage
 *
 * @intent Promises which help comes for which words, and leaves its text free to improve
 * @see urn:urn-smith:command-line:definition:help-topics
 */
export const HelpTopicsSchema: v.GenericSchema<unknown, HelpTopics> = rt.define<HelpTopics>("urn:urn-smith:command-line:definition:help-topics", rt.list(rt.string()), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("1") }));

/**
 * The words of one command line
 *
 * @intent Types the input of each operation that reads a command line
 * @see urn:urn-smith:command-line:definition:words-input
 */
export type WordsInputFields = {
  words: Words;
};

/**
 * The words of one command line
 *
 * @intent Types the input of each operation that reads a command line
 * @see urn:urn-smith:command-line:definition:words-input
 */
export type WordsInput = WordsInputFields & v.Brand<"urn:urn-smith:command-line:definition:words-input">;

/** The words of one command line, before URN Smith checks it */
export type UncheckedWordsInput = {
  words: UncheckedWords;
};

/**
 * The words of one command line
 *
 * @intent Types the input of each operation that reads a command line
 * @see urn:urn-smith:command-line:definition:words-input
 */
export const WordsInputSchema: v.GenericSchema<unknown, WordsInput> = rt.define<WordsInput>("urn:urn-smith:command-line:definition:words-input", rt.object({ words: WordsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["words"] }));

/**
 * The files and the folders of a command, with at least one
 *
 * @intent Names the contracts that a command reads as one set
 * @see urn:urn-smith:command-line:definition:paths
 */
export type Paths = string[] & v.Brand<"urn:urn-smith:command-line:definition:paths">;

/** The files and the folders of a command, with at least one, before URN Smith checks it */
export type UncheckedPaths = string[] & Partial<v.Brand<"urn:urn-smith:command-line:definition:paths">>;

/**
 * The files and the folders of a command, with at least one
 *
 * @intent Names the contracts that a command reads as one set
 * @see urn:urn-smith:command-line:definition:paths
 */
export const PathsSchema: v.GenericSchema<unknown, Paths> = rt.define<Paths>("urn:urn-smith:command-line:definition:paths", rt.list(rt.string()), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("1") }));

/**
 * A command that can also fail for a warning, written as its name, then [--strict] <file or folder>...
 *
 * @intent Types the commands that can print a warning
 * @see urn:urn-smith:command-line:definition:strict-command
 */
export type StrictCommandFields = {
  strict: boolean;
  paths: Paths;
};

/**
 * A command that can also fail for a warning, written as its name, then [--strict] <file or folder>...
 *
 * @intent Types the commands that can print a warning
 * @see urn:urn-smith:command-line:definition:strict-command
 */
export type StrictCommand = StrictCommandFields & v.Brand<"urn:urn-smith:command-line:definition:strict-command">;

/** A command that can also fail for a warning, written as its name, then [--strict] <file or folder>..., before URN Smith checks it */
export type UncheckedStrictCommand = {
  strict: boolean;
  paths: UncheckedPaths;
};

/**
 * A command that can also fail for a warning, written as its name, then [--strict] <file or folder>...
 *
 * @intent Types the commands that can print a warning
 * @see urn:urn-smith:command-line:definition:strict-command
 */
export const StrictCommandSchema: v.GenericSchema<unknown, StrictCommand> = rt.define<StrictCommand>("urn:urn-smith:command-line:definition:strict-command", rt.object({ strict: rt.boolean(), paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["strict", "paths"] }));

/**
 * The command that starts a contract, written as its name, then --out <contract folder> urn:<namespace>:<domain>
 *
 * @intent Types the command that runs before any contract exists
 * @see urn:urn-smith:command-line:definition:stub-command
 */
export type StubCommandFields = {
  out: string;
  namespace: string;
  domain: string;
};

/**
 * The command that starts a contract, written as its name, then --out <contract folder> urn:<namespace>:<domain>
 *
 * @intent Types the command that runs before any contract exists
 * @see urn:urn-smith:command-line:definition:stub-command
 */
export type StubCommand = StubCommandFields & v.Brand<"urn:urn-smith:command-line:definition:stub-command">;

/** The command that starts a contract, written as its name, then --out <contract folder> urn:<namespace>:<domain>, before URN Smith checks it */
export type UncheckedStubCommand = {
  out: string;
  namespace: string;
  domain: string;
};

/**
 * The command that starts a contract, written as its name, then --out <contract folder> urn:<namespace>:<domain>
 *
 * @intent Types the command that runs before any contract exists
 * @see urn:urn-smith:command-line:definition:stub-command
 */
export const StubCommandSchema: v.GenericSchema<unknown, StubCommand> = rt.define<StubCommand>("urn:urn-smith:command-line:definition:stub-command", rt.object({ out: rt.string(), namespace: rt.string(), domain: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["out", "namespace", "domain"] }));

/**
 * A command that writes files, written as its name, then --out <contract folder> <file or folder>...
 *
 * @intent Types the commands that write the files of a contract into a folder
 * @see urn:urn-smith:command-line:definition:out-command
 */
export type OutCommandFields = {
  out: string;
  paths: Paths;
};

/**
 * A command that writes files, written as its name, then --out <contract folder> <file or folder>...
 *
 * @intent Types the commands that write the files of a contract into a folder
 * @see urn:urn-smith:command-line:definition:out-command
 */
export type OutCommand = OutCommandFields & v.Brand<"urn:urn-smith:command-line:definition:out-command">;

/** A command that writes files, written as its name, then --out <contract folder> <file or folder>..., before URN Smith checks it */
export type UncheckedOutCommand = {
  out: string;
  paths: UncheckedPaths;
};

/**
 * A command that writes files, written as its name, then --out <contract folder> <file or folder>...
 *
 * @intent Types the commands that write the files of a contract into a folder
 * @see urn:urn-smith:command-line:definition:out-command
 */
export const OutCommandSchema: v.GenericSchema<unknown, OutCommand> = rt.define<OutCommand>("urn:urn-smith:command-line:definition:out-command", rt.object({ out: rt.string(), paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["out", "paths"] }));

/**
 * A command with no option, written as its name, then <file or folder>...
 *
 * @intent Types the commands that need only the contracts
 * @see urn:urn-smith:command-line:definition:paths-command
 */
export type PathsCommandFields = {
  paths: Paths;
};

/**
 * A command with no option, written as its name, then <file or folder>...
 *
 * @intent Types the commands that need only the contracts
 * @see urn:urn-smith:command-line:definition:paths-command
 */
export type PathsCommand = PathsCommandFields & v.Brand<"urn:urn-smith:command-line:definition:paths-command">;

/** A command with no option, written as its name, then <file or folder>..., before URN Smith checks it */
export type UncheckedPathsCommand = {
  paths: UncheckedPaths;
};

/**
 * A command with no option, written as its name, then <file or folder>...
 *
 * @intent Types the commands that need only the contracts
 * @see urn:urn-smith:command-line:definition:paths-command
 */
export const PathsCommandSchema: v.GenericSchema<unknown, PathsCommand> = rt.define<PathsCommand>("urn:urn-smith:command-line:definition:paths-command", rt.object({ paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["paths"] }));

/**
 * A command that looks at what changed, written as its name, then [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD
 *
 * @intent Types the command that changes only the code that is new since a Git ref
 * @see urn:urn-smith:command-line:definition:base-command
 */
export type BaseCommandFields = {
  base: string;
  paths: Paths;
};

/**
 * A command that looks at what changed, written as its name, then [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD
 *
 * @intent Types the command that changes only the code that is new since a Git ref
 * @see urn:urn-smith:command-line:definition:base-command
 */
export type BaseCommand = BaseCommandFields & v.Brand<"urn:urn-smith:command-line:definition:base-command">;

/** A command that looks at what changed, written as its name, then [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD, before URN Smith checks it */
export type UncheckedBaseCommand = {
  base: string;
  paths: UncheckedPaths;
};

/**
 * A command that looks at what changed, written as its name, then [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD
 *
 * @intent Types the command that changes only the code that is new since a Git ref
 * @see urn:urn-smith:command-line:definition:base-command
 */
export const BaseCommandSchema: v.GenericSchema<unknown, BaseCommand> = rt.define<BaseCommand>("urn:urn-smith:command-line:definition:base-command", rt.object({ base: rt.string(), paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["base", "paths"] }));

/**
 * The verify command, written as verify [--strict] [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD. When each command passes, it prints one line with the number of contracts, operations, scenarios and changes
 *
 * @intent Types the command that runs each check, each test and the challenge in their order
 * @see urn:urn-smith:command-line:definition:verify-command
 */
export type VerifyCommandFields = {
  strict: boolean;
  base: string;
  paths: Paths;
};

/**
 * The verify command, written as verify [--strict] [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD. When each command passes, it prints one line with the number of contracts, operations, scenarios and changes
 *
 * @intent Types the command that runs each check, each test and the challenge in their order
 * @see urn:urn-smith:command-line:definition:verify-command
 */
export type VerifyCommand = VerifyCommandFields & v.Brand<"urn:urn-smith:command-line:definition:verify-command">;

/** The verify command, written as verify [--strict] [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD. When each command passes, it prints one line with the number of contracts, operations, scenarios and changes, before URN Smith checks it */
export type UncheckedVerifyCommand = {
  strict: boolean;
  base: string;
  paths: UncheckedPaths;
};

/**
 * The verify command, written as verify [--strict] [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD. When each command passes, it prints one line with the number of contracts, operations, scenarios and changes
 *
 * @intent Types the command that runs each check, each test and the challenge in their order
 * @see urn:urn-smith:command-line:definition:verify-command
 */
export const VerifyCommandSchema: v.GenericSchema<unknown, VerifyCommand> = rt.define<VerifyCommand>("urn:urn-smith:command-line:definition:verify-command", rt.object({ strict: rt.boolean(), base: rt.string(), paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["strict", "base", "paths"] }));

/**
 * One of the thirteen commands that each do one job, or verify, with its options and its paths
 *
 * @intent Tells the program what to do
 * @see urn:urn-smith:command-line:definition:command
 */
export type Command = (({ kind: "generate-contract-stub" } & StubCommand) | ({ kind: "check-contract" } & StrictCommand) | ({ kind: "generate-code" } & OutCommand) | ({ kind: "generate-implementation-stub" } & OutCommand) | ({ kind: "generate-scenario-stubs" } & OutCommand) | ({ kind: "check-scenarios" } & PathsCommand) | ({ kind: "check-coverage" } & PathsCommand) | ({ kind: "check-types" } & PathsCommand) | ({ kind: "check-purity" } & PathsCommand) | ({ kind: "check-waivers" } & PathsCommand) | ({ kind: "test-scenarios" } & PathsCommand) | ({ kind: "test-inputs" } & StrictCommand) | ({ kind: "challenge-scenarios" } & BaseCommand) | ({ kind: "verify" } & VerifyCommand)) & v.Brand<"urn:urn-smith:command-line:definition:command">;

/** One of the thirteen commands that each do one job, or verify, with its options and its paths, before URN Smith checks it */
export type UncheckedCommand = (({ kind: "generate-contract-stub" } & UncheckedStubCommand) | ({ kind: "check-contract" } & UncheckedStrictCommand) | ({ kind: "generate-code" } & UncheckedOutCommand) | ({ kind: "generate-implementation-stub" } & UncheckedOutCommand) | ({ kind: "generate-scenario-stubs" } & UncheckedOutCommand) | ({ kind: "check-scenarios" } & UncheckedPathsCommand) | ({ kind: "check-coverage" } & UncheckedPathsCommand) | ({ kind: "check-types" } & UncheckedPathsCommand) | ({ kind: "check-purity" } & UncheckedPathsCommand) | ({ kind: "check-waivers" } & UncheckedPathsCommand) | ({ kind: "test-scenarios" } & UncheckedPathsCommand) | ({ kind: "test-inputs" } & UncheckedStrictCommand) | ({ kind: "challenge-scenarios" } & UncheckedBaseCommand) | ({ kind: "verify" } & UncheckedVerifyCommand));

/**
 * One of the thirteen commands that each do one job, or verify, with its options and its paths
 *
 * @intent Tells the program what to do
 * @see urn:urn-smith:command-line:definition:command
 */
export const CommandSchema: v.GenericSchema<unknown, Command> = rt.define<Command>("urn:urn-smith:command-line:definition:command", rt.unionByTag("kind", { "generate-contract-stub": StubCommandSchema, "check-contract": StrictCommandSchema, "generate-code": OutCommandSchema, "generate-implementation-stub": OutCommandSchema, "generate-scenario-stubs": OutCommandSchema, "check-scenarios": PathsCommandSchema, "check-coverage": PathsCommandSchema, "check-types": PathsCommandSchema, "check-purity": PathsCommandSchema, "check-waivers": PathsCommandSchema, "test-scenarios": PathsCommandSchema, "test-inputs": StrictCommandSchema, "challenge-scenarios": BaseCommandSchema, verify: VerifyCommandSchema }));

/**
 * What a command found. understood is false when the words were not a command. errors and warnings say whether the command printed at least one of them.
 *
 * @intent Gives the exit code all that it depends on
 * @see urn:urn-smith:command-line:definition:run-result
 */
export type RunResultFields = {
  understood: boolean;
  strict: boolean;
  errors: boolean;
  warnings: boolean;
};

/**
 * What a command found. understood is false when the words were not a command. errors and warnings say whether the command printed at least one of them.
 *
 * @intent Gives the exit code all that it depends on
 * @see urn:urn-smith:command-line:definition:run-result
 */
export type RunResult = RunResultFields & v.Brand<"urn:urn-smith:command-line:definition:run-result">;

/** What a command found. understood is false when the words were not a command. errors and warnings say whether the command printed at least one of them., before URN Smith checks it */
export type UncheckedRunResult = {
  understood: boolean;
  strict: boolean;
  errors: boolean;
  warnings: boolean;
};

/**
 * What a command found. understood is false when the words were not a command. errors and warnings say whether the command printed at least one of them.
 *
 * @intent Gives the exit code all that it depends on
 * @see urn:urn-smith:command-line:definition:run-result
 */
export const RunResultSchema: v.GenericSchema<unknown, RunResult> = rt.define<RunResult>("urn:urn-smith:command-line:definition:run-result", rt.object({ understood: rt.boolean(), strict: rt.boolean(), errors: rt.boolean(), warnings: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["understood", "strict", "errors", "warnings"] }));

/**
 * An error, which always fails a command, or a warning, which fails it only with --strict
 *
 * @intent Tells an author what must change
 * @see urn:urn-smith:command-line:definition:printed-severity
 */
export type PrintedSeverity = string & v.Brand<"urn:urn-smith:command-line:definition:printed-severity">;

/** An error, which always fails a command, or a warning, which fails it only with --strict, before URN Smith checks it */
export type UncheckedPrintedSeverity = string & Partial<v.Brand<"urn:urn-smith:command-line:definition:printed-severity">>;

/**
 * An error, which always fails a command, or a warning, which fails it only with --strict
 *
 * @intent Tells an author what must change
 * @see urn:urn-smith:command-line:definition:printed-severity
 */
export const PrintedSeveritySchema: v.GenericSchema<unknown, PrintedSeverity> = rt.define<PrintedSeverity>("urn:urn-smith:command-line:definition:printed-severity", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["error", "warning"] }));

/**
 * A problem to print, with its place, its severity, the URN of the rule that it breaks and its message. It may also have what the author wrote, what the place allows, the name that is nearest to what the author wrote, and the fix when only one is possible
 *
 * @intent Holds what an author needs to know about the problem
 * @see urn:urn-smith:command-line:definition:printed-problem
 */
export type PrintedProblemFields = {
  place: string;
  severity: PrintedSeverity;
  rule: string;
  message: string;
  found?: string;
  allowed?: string;
  nearest?: string;
  fix?: string;
};

/**
 * A problem to print, with its place, its severity, the URN of the rule that it breaks and its message. It may also have what the author wrote, what the place allows, the name that is nearest to what the author wrote, and the fix when only one is possible
 *
 * @intent Holds what an author needs to know about the problem
 * @see urn:urn-smith:command-line:definition:printed-problem
 */
export type PrintedProblem = PrintedProblemFields & v.Brand<"urn:urn-smith:command-line:definition:printed-problem">;

/** A problem to print, with its place, its severity, the URN of the rule that it breaks and its message. It may also have what the author wrote, what the place allows, the name that is nearest to what the author wrote, and the fix when only one is possible, before URN Smith checks it */
export type UncheckedPrintedProblem = {
  place: string;
  severity: UncheckedPrintedSeverity;
  rule: string;
  message: string;
  found?: string;
  allowed?: string;
  nearest?: string;
  fix?: string;
};

/**
 * A problem to print, with its place, its severity, the URN of the rule that it breaks and its message. It may also have what the author wrote, what the place allows, the name that is nearest to what the author wrote, and the fix when only one is possible
 *
 * @intent Holds what an author needs to know about the problem
 * @see urn:urn-smith:command-line:definition:printed-problem
 */
export const PrintedProblemSchema: v.GenericSchema<unknown, PrintedProblem> = rt.define<PrintedProblem>("urn:urn-smith:command-line:definition:printed-problem", rt.object({ place: rt.string(), severity: PrintedSeveritySchema, rule: rt.string(), message: rt.string(), found: rt.string(), allowed: rt.string(), nearest: rt.string(), fix: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["place", "severity", "rule", "message"] }));

/**
 * The lines that a command prints for one problem, without color
 *
 * @intent Lets a program read each problem the same way
 * @see urn:urn-smith:command-line:definition:printed-lines
 */
export type PrintedLines = string[] & v.Brand<"urn:urn-smith:command-line:definition:printed-lines">;

/** The lines that a command prints for one problem, without color, before URN Smith checks it */
export type UncheckedPrintedLines = string[] & Partial<v.Brand<"urn:urn-smith:command-line:definition:printed-lines">>;

/**
 * The lines that a command prints for one problem, without color
 *
 * @intent Lets a program read each problem the same way
 * @see urn:urn-smith:command-line:definition:printed-lines
 */
export const PrintedLinesSchema: v.GenericSchema<unknown, PrintedLines> = rt.define<PrintedLines>("urn:urn-smith:command-line:definition:printed-lines", rt.list(rt.string()));

/**
 * The name of one of the thirteen commands that each do one job, with a hyphen between its words
 *
 * @intent Names a command in what URN Smith knows about a project
 * @see urn:urn-smith:command-line:definition:command-name
 */
export type CommandName = string & v.Brand<"urn:urn-smith:command-line:definition:command-name">;

/** The name of one of the thirteen commands that each do one job, with a hyphen between its words, before URN Smith checks it */
export type UncheckedCommandName = string & Partial<v.Brand<"urn:urn-smith:command-line:definition:command-name">>;

/**
 * The name of one of the thirteen commands that each do one job, with a hyphen between its words
 *
 * @intent Names a command in what URN Smith knows about a project
 * @see urn:urn-smith:command-line:definition:command-name
 */
export const CommandNameSchema: v.GenericSchema<unknown, CommandName> = rt.define<CommandName>("urn:urn-smith:command-line:definition:command-name", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["generate-contract-stub", "check-contract", "generate-code", "generate-implementation-stub", "generate-scenario-stubs", "check-scenarios", "check-coverage", "check-types", "check-purity", "check-waivers", "test-scenarios", "test-inputs", "challenge-scenarios"] }));

/**
 * The command to run, and what is wrong in the files that it reads. generated-files-old also says that a generated file is missing, and part-not-covered that a scenario is missing for a part of an operation
 *
 * @intent Types the input of the operations that find the command to run first
 * @see urn:urn-smith:command-line:definition:project-facts
 */
export type ProjectFactsFields = {
  command: CommandName;
  "contract-broken": boolean;
  "generated-files-old": boolean;
  "implementation-missing": boolean;
  "scenarios-missing": boolean;
  "waivers-wrong": boolean;
  "scenarios-invalid": boolean;
  "scenario-fails": boolean;
  "part-not-covered": boolean;
};

/**
 * The command to run, and what is wrong in the files that it reads. generated-files-old also says that a generated file is missing, and part-not-covered that a scenario is missing for a part of an operation
 *
 * @intent Types the input of the operations that find the command to run first
 * @see urn:urn-smith:command-line:definition:project-facts
 */
export type ProjectFacts = ProjectFactsFields & v.Brand<"urn:urn-smith:command-line:definition:project-facts">;

/** The command to run, and what is wrong in the files that it reads. generated-files-old also says that a generated file is missing, and part-not-covered that a scenario is missing for a part of an operation, before URN Smith checks it */
export type UncheckedProjectFacts = {
  command: UncheckedCommandName;
  "contract-broken": boolean;
  "generated-files-old": boolean;
  "implementation-missing": boolean;
  "scenarios-missing": boolean;
  "waivers-wrong": boolean;
  "scenarios-invalid": boolean;
  "scenario-fails": boolean;
  "part-not-covered": boolean;
};

/**
 * The command to run, and what is wrong in the files that it reads. generated-files-old also says that a generated file is missing, and part-not-covered that a scenario is missing for a part of an operation
 *
 * @intent Types the input of the operations that find the command to run first
 * @see urn:urn-smith:command-line:definition:project-facts
 */
export const ProjectFactsSchema: v.GenericSchema<unknown, ProjectFacts> = rt.define<ProjectFacts>("urn:urn-smith:command-line:definition:project-facts", rt.object({ command: CommandNameSchema, "contract-broken": rt.boolean(), "generated-files-old": rt.boolean(), "implementation-missing": rt.boolean(), "scenarios-missing": rt.boolean(), "waivers-wrong": rt.boolean(), "scenarios-invalid": rt.boolean(), "scenario-fails": rt.boolean(), "part-not-covered": rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command", "contract-broken", "generated-files-old", "implementation-missing", "scenarios-missing", "waivers-wrong", "scenarios-invalid", "scenario-fails", "part-not-covered"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface CommandLineImplementation {
  /**
   * True when --help is the first word, or comes right after a command or the first word of one, such as check --help and check types --help
   *
   * @intent Lets a person or an agent ask how to use the commands
   * @see urn:urn-smith:command-line:operation:asks-for-help
   */
  asksForHelp(input: WordsInputFields): boolean;
  /**
   * True when --version is the only word
   *
   * @intent Lets a person or an agent ask which version of URN Smith is installed
   * @see urn:urn-smith:command-line:operation:asks-for-version
   */
  asksForVersion(input: WordsInputFields): boolean;
  /**
   * True when the words are a command, with its options before its paths and in the order of the usage. A word that starts with -- is never a path, a folder or a Git ref, so an unknown option is not part of a command
   *
   * @intent Refuses a misplaced option, in place of reading it as a file
   * @see urn:urn-smith:command-line:operation:is-command
   */
  isCommand(input: WordsInputFields): boolean;
  /**
   * What the words ask for. version is the version of the installed package. help names the commands that the help tells about: the one command before --help, each command that starts with the word before it, or all commands when --help comes first. wrong-usage gives a text that says what is wrong in the words, and the command to write. The version and the help go to the standard output, and the text for wrong usage to the standard error
   *
   * @intent Reads each command line the same way
   * @see urn:urn-smith:command-line:operation:read-command
   */
  readCommand: {
    help(input: WordsInputFields): UncheckedHelpTopics;
    command(input: WordsInputFields): UncheckedCommand;
    wrongUsage(input: WordsInputFields): string;
  };
  /**
   * 2 when the words were not a command. Otherwise 1 when the command found an error, or a warning with --strict. Otherwise 0, also after the version or help
   *
   * @intent Tells a script or an agent whether there is something to fix
   * @see urn:urn-smith:command-line:operation:exit-code
   */
  exitCode(input: RunResultFields): rt.Decimal;
  /**
   * The lines of a problem. The first line has the place, the severity and the rule, and the second line has the message. Then come found, allowed, nearest and fix, each with its label and only when the problem has it. A command can print more lines after these, such as cause or change. When many places have the same problem, a command prints it one time, with an also line for each other place
   *
   * @intent Prints each problem of each command in one form
   * @see urn:urn-smith:command-line:operation:problem-lines
   */
  problemLines(input: PrintedProblemFields): UncheckedPrintedLines;
  /**
   * True when a fact is true that stops the command. generate contract-stub and check contract need nothing first, and each other command needs a contract with no error. The other needs are in the description of next-command
   *
   * @intent Tells whether a command can do its whole job now
   * @see urn:urn-smith:command-line:operation:needs-earlier-command
   */
  needsEarlierCommand(input: ProjectFactsFields): boolean;
  /**
   * The command to run first, for the first fact that stops the command. A broken contract leads to check contract, and comes first. Then generate scenario-stubs, check types, check purity, test inputs, test scenarios and challenge scenarios need generated files that are not old, and an implementation. test scenarios, challenge scenarios, check scenarios and check coverage need scenarios. After that, check scenarios needs generated files that are not old, and challenge scenarios needs correct waivers. Next, check coverage, test scenarios and challenge scenarios need valid scenarios. Last, challenge scenarios needs scenarios that pass, and then a scenario for each part
   *
   * @intent Gives each command the same answer to what must happen before it
   * @see urn:urn-smith:command-line:operation:next-command
   */
  nextCommand: {
    runFirst(input: ProjectFactsFields): UncheckedCommandName;
  };
}

const asksForHelp$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["words"] }))];

/**
 * True when --help is the first word, or comes right after a command or the first word of one, such as check --help and check types --help
 *
 * @intent Lets a person or an agent ask how to use the commands
 * @see urn:urn-smith:command-line:operation:asks-for-help
 */
export function asksForHelp(input: WordsInputFields): boolean {
  return asksForHelp$(rt.received(WordsInputSchema, input, "urn:urn-smith:command-line:operation:asks-for-help", ...asksForHelp$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:command-line:operation:asks-for-help
 */
export function asksForHelp$(input: WordsInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.asksForHelp(input), "urn:urn-smith:command-line:operation:asks-for-help");
}

const asksForVersion$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["words"] }))];

/**
 * True when --version is the only word
 *
 * @intent Lets a person or an agent ask which version of URN Smith is installed
 * @see urn:urn-smith:command-line:operation:asks-for-version
 */
export function asksForVersion(input: WordsInputFields): boolean {
  return asksForVersion$(rt.received(WordsInputSchema, input, "urn:urn-smith:command-line:operation:asks-for-version", ...asksForVersion$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:command-line:operation:asks-for-version
 */
export function asksForVersion$(input: WordsInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.asksForVersion(input), "urn:urn-smith:command-line:operation:asks-for-version");
}

const isCommand$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["words"] }))];

/**
 * True when the words are a command, with its options before its paths and in the order of the usage. A word that starts with -- is never a path, a folder or a Git ref, so an unknown option is not part of a command
 *
 * @intent Refuses a misplaced option, in place of reading it as a file
 * @see urn:urn-smith:command-line:operation:is-command
 */
export function isCommand(input: WordsInputFields): boolean {
  return isCommand$(rt.received(WordsInputSchema, input, "urn:urn-smith:command-line:operation:is-command", ...isCommand$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:command-line:operation:is-command
 */
export function isCommand$(input: WordsInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.isCommand(input), "urn:urn-smith:command-line:operation:is-command");
}

/**
 * What the words ask for. version is the version of the installed package. help names the commands that the help tells about: the one command before --help, each command that starts with the word before it, or all commands when --help comes first. wrong-usage gives a text that says what is wrong in the words, and the command to write. The version and the help go to the standard output, and the text for wrong usage to the standard error
 *
 * @intent Reads each command line the same way
 * @see urn:urn-smith:command-line:operation:read-command
 */
export type ReadCommandResult = { output: "version" } | { output: "help"; value: HelpTopics } | { output: "command"; value: Command } | { output: "wrong-usage"; value: string };

const readCommand$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["words"] }))];

/**
 * What the words ask for. version is the version of the installed package. help names the commands that the help tells about: the one command before --help, each command that starts with the word before it, or all commands when --help comes first. wrong-usage gives a text that says what is wrong in the words, and the command to write. The version and the help go to the standard output, and the text for wrong usage to the standard error
 *
 * @intent Reads each command line the same way
 * @see urn:urn-smith:command-line:operation:read-command
 */
export function readCommand(input: WordsInputFields): ReadCommandResult {
  input = rt.received(WordsInputSchema, input, "urn:urn-smith:command-line:operation:read-command", ...readCommand$rules);
  if (asksForVersion$(input)) return { output: "version" };
  if (asksForHelp$(input)) return { output: "help", value: rt.returned(HelpTopicsSchema, implementation.readCommand.help(input), "urn:urn-smith:command-line:operation:read-command") };
  if (isCommand$(input)) return { output: "command", value: rt.returned(CommandSchema, implementation.readCommand.command(input), "urn:urn-smith:command-line:operation:read-command") };
  return { output: "wrong-usage", value: rt.returned(rt.string(), implementation.readCommand.wrongUsage(input), "urn:urn-smith:command-line:operation:read-command") };
}

/**
 * The name of the output of read-command whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith:command-line:operation:read-command
 */
export function readCommandOutputName(input: WordsInputFields): "version" | "help" | "command" | "wrong-usage" {
  input = rt.received(WordsInputSchema, input, "urn:urn-smith:command-line:operation:read-command", ...readCommand$rules);
  if (asksForVersion$(input)) return "version";
  if (asksForHelp$(input)) return "help";
  if (isCommand$(input)) return "command";
  return "wrong-usage";
}

const exitCode$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["understood", "strict", "errors", "warnings"] }))];

/**
 * 2 when the words were not a command. Otherwise 1 when the command found an error, or a warning with --strict. Otherwise 0, also after the version or help
 *
 * @intent Tells a script or an agent whether there is something to fix
 * @see urn:urn-smith:command-line:operation:exit-code
 */
export function exitCode(input: RunResultFields): rt.Decimal {
  input = rt.received(RunResultSchema, input, "urn:urn-smith:command-line:operation:exit-code", ...exitCode$rules);
  return rt.returned(rt.decimal(), implementation.exitCode(input), "urn:urn-smith:command-line:operation:exit-code");
}

const problemLines$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["place", "severity", "rule", "message"] }))];

/**
 * The lines of a problem. The first line has the place, the severity and the rule, and the second line has the message. Then come found, allowed, nearest and fix, each with its label and only when the problem has it. A command can print more lines after these, such as cause or change. When many places have the same problem, a command prints it one time, with an also line for each other place
 *
 * @intent Prints each problem of each command in one form
 * @see urn:urn-smith:command-line:operation:problem-lines
 */
export function problemLines(input: PrintedProblemFields): PrintedLines {
  input = rt.received(PrintedProblemSchema, input, "urn:urn-smith:command-line:operation:problem-lines", ...problemLines$rules);
  return rt.returned(PrintedLinesSchema, implementation.problemLines(input), "urn:urn-smith:command-line:operation:problem-lines");
}

const needsEarlierCommand$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command", "contract-broken", "generated-files-old", "implementation-missing", "scenarios-missing", "waivers-wrong", "scenarios-invalid", "scenario-fails", "part-not-covered"] }))];

/**
 * True when a fact is true that stops the command. generate contract-stub and check contract need nothing first, and each other command needs a contract with no error. The other needs are in the description of next-command
 *
 * @intent Tells whether a command can do its whole job now
 * @see urn:urn-smith:command-line:operation:needs-earlier-command
 */
export function needsEarlierCommand(input: ProjectFactsFields): boolean {
  return needsEarlierCommand$(rt.received(ProjectFactsSchema, input, "urn:urn-smith:command-line:operation:needs-earlier-command", ...needsEarlierCommand$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:command-line:operation:needs-earlier-command
 */
export function needsEarlierCommand$(input: ProjectFactsFields): boolean {
  return rt.returned(rt.boolean(), implementation.needsEarlierCommand(input), "urn:urn-smith:command-line:operation:needs-earlier-command");
}

/**
 * The command to run first, for the first fact that stops the command. A broken contract leads to check contract, and comes first. Then generate scenario-stubs, check types, check purity, test inputs, test scenarios and challenge scenarios need generated files that are not old, and an implementation. test scenarios, challenge scenarios, check scenarios and check coverage need scenarios. After that, check scenarios needs generated files that are not old, and challenge scenarios needs correct waivers. Next, check coverage, test scenarios and challenge scenarios need valid scenarios. Last, challenge scenarios needs scenarios that pass, and then a scenario for each part
 *
 * @intent Gives each command the same answer to what must happen before it
 * @see urn:urn-smith:command-line:operation:next-command
 */
export type NextCommandResult = { output: "run-first"; value: CommandName } | { output: "go-on" };

const nextCommand$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["command", "contract-broken", "generated-files-old", "implementation-missing", "scenarios-missing", "waivers-wrong", "scenarios-invalid", "scenario-fails", "part-not-covered"] }))];

/**
 * The command to run first, for the first fact that stops the command. A broken contract leads to check contract, and comes first. Then generate scenario-stubs, check types, check purity, test inputs, test scenarios and challenge scenarios need generated files that are not old, and an implementation. test scenarios, challenge scenarios, check scenarios and check coverage need scenarios. After that, check scenarios needs generated files that are not old, and challenge scenarios needs correct waivers. Next, check coverage, test scenarios and challenge scenarios need valid scenarios. Last, challenge scenarios needs scenarios that pass, and then a scenario for each part
 *
 * @intent Gives each command the same answer to what must happen before it
 * @see urn:urn-smith:command-line:operation:next-command
 */
export function nextCommand(input: ProjectFactsFields): NextCommandResult {
  input = rt.received(ProjectFactsSchema, input, "urn:urn-smith:command-line:operation:next-command", ...nextCommand$rules);
  if (needsEarlierCommand$(input)) return { output: "run-first", value: rt.returned(CommandNameSchema, implementation.nextCommand.runFirst(input), "urn:urn-smith:command-line:operation:next-command") };
  return { output: "go-on" };
}

/**
 * The name of the output of next-command whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith:command-line:operation:next-command
 */
export function nextCommandOutputName(input: ProjectFactsFields): "run-first" | "go-on" {
  input = rt.received(ProjectFactsSchema, input, "urn:urn-smith:command-line:operation:next-command", ...nextCommand$rules);
  if (needsEarlierCommand$(input)) return "run-first";
  return "go-on";
}
