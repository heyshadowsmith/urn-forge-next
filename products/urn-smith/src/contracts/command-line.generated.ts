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
 * The verify command, written as verify [--strict] [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD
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
 * The verify command, written as verify [--strict] [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD
 *
 * @intent Types the command that runs each check, each test and the challenge in their order
 * @see urn:urn-smith:command-line:definition:verify-command
 */
export type VerifyCommand = VerifyCommandFields & v.Brand<"urn:urn-smith:command-line:definition:verify-command">;

/** The verify command, written as verify [--strict] [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD, before URN Smith checks it */
export type UncheckedVerifyCommand = {
  strict: boolean;
  base: string;
  paths: UncheckedPaths;
};

/**
 * The verify command, written as verify [--strict] [--base <ref>] <file or folder>.... The base is the Git ref after --base, or HEAD
 *
 * @intent Types the command that runs each check, each test and the challenge in their order
 * @see urn:urn-smith:command-line:definition:verify-command
 */
export const VerifyCommandSchema: v.GenericSchema<unknown, VerifyCommand> = rt.define<VerifyCommand>("urn:urn-smith:command-line:definition:verify-command", rt.object({ strict: rt.boolean(), base: rt.string(), paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["strict", "base", "paths"] }));

/**
 * One of the twelve commands that each do one job, or verify, with its options and its paths
 *
 * @intent Tells the program what to do
 * @see urn:urn-smith:command-line:definition:command
 */
export type Command = (({ kind: "check-contract" } & StrictCommand) | ({ kind: "generate-code" } & OutCommand) | ({ kind: "generate-implementation-stub" } & OutCommand) | ({ kind: "generate-scenario-stubs" } & OutCommand) | ({ kind: "check-scenarios" } & PathsCommand) | ({ kind: "check-coverage" } & PathsCommand) | ({ kind: "check-types" } & PathsCommand) | ({ kind: "check-purity" } & PathsCommand) | ({ kind: "check-waivers" } & PathsCommand) | ({ kind: "test-scenarios" } & PathsCommand) | ({ kind: "test-inputs" } & StrictCommand) | ({ kind: "challenge-scenarios" } & BaseCommand) | ({ kind: "verify" } & VerifyCommand)) & v.Brand<"urn:urn-smith:command-line:definition:command">;

/** One of the twelve commands that each do one job, or verify, with its options and its paths, before URN Smith checks it */
export type UncheckedCommand = (({ kind: "check-contract" } & UncheckedStrictCommand) | ({ kind: "generate-code" } & UncheckedOutCommand) | ({ kind: "generate-implementation-stub" } & UncheckedOutCommand) | ({ kind: "generate-scenario-stubs" } & UncheckedOutCommand) | ({ kind: "check-scenarios" } & UncheckedPathsCommand) | ({ kind: "check-coverage" } & UncheckedPathsCommand) | ({ kind: "check-types" } & UncheckedPathsCommand) | ({ kind: "check-purity" } & UncheckedPathsCommand) | ({ kind: "check-waivers" } & UncheckedPathsCommand) | ({ kind: "test-scenarios" } & UncheckedPathsCommand) | ({ kind: "test-inputs" } & UncheckedStrictCommand) | ({ kind: "challenge-scenarios" } & UncheckedBaseCommand) | ({ kind: "verify" } & UncheckedVerifyCommand));

/**
 * One of the twelve commands that each do one job, or verify, with its options and its paths
 *
 * @intent Tells the program what to do
 * @see urn:urn-smith:command-line:definition:command
 */
export const CommandSchema: v.GenericSchema<unknown, Command> = rt.define<Command>("urn:urn-smith:command-line:definition:command", rt.unionByTag("kind", { "check-contract": StrictCommandSchema, "generate-code": OutCommandSchema, "generate-implementation-stub": OutCommandSchema, "generate-scenario-stubs": OutCommandSchema, "check-scenarios": PathsCommandSchema, "check-coverage": PathsCommandSchema, "check-types": PathsCommandSchema, "check-purity": PathsCommandSchema, "check-waivers": PathsCommandSchema, "test-scenarios": PathsCommandSchema, "test-inputs": StrictCommandSchema, "challenge-scenarios": BaseCommandSchema, verify: VerifyCommandSchema }));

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
 * A problem to print, with its place, its severity, the URN of the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows and an example of one or more lines
 *
 * @intent Holds what an author needs to fix the problem
 * @see urn:urn-smith:command-line:definition:printed-problem
 */
export type PrintedProblemFields = {
  place: string;
  severity: PrintedSeverity;
  rule: string;
  message: string;
  found?: string;
  allowed?: string;
  fix: string;
  example?: string;
};

/**
 * A problem to print, with its place, its severity, the URN of the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows and an example of one or more lines
 *
 * @intent Holds what an author needs to fix the problem
 * @see urn:urn-smith:command-line:definition:printed-problem
 */
export type PrintedProblem = PrintedProblemFields & v.Brand<"urn:urn-smith:command-line:definition:printed-problem">;

/** A problem to print, with its place, its severity, the URN of the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows and an example of one or more lines, before URN Smith checks it */
export type UncheckedPrintedProblem = {
  place: string;
  severity: UncheckedPrintedSeverity;
  rule: string;
  message: string;
  found?: string;
  allowed?: string;
  fix: string;
  example?: string;
};

/**
 * A problem to print, with its place, its severity, the URN of the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows and an example of one or more lines
 *
 * @intent Holds what an author needs to fix the problem
 * @see urn:urn-smith:command-line:definition:printed-problem
 */
export const PrintedProblemSchema: v.GenericSchema<unknown, PrintedProblem> = rt.define<PrintedProblem>("urn:urn-smith:command-line:definition:printed-problem", rt.object({ place: rt.string(), severity: PrintedSeveritySchema, rule: rt.string(), message: rt.string(), found: rt.string(), allowed: rt.string(), fix: rt.string(), example: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["place", "severity", "rule", "message", "fix"] }));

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

export interface CommandLineImplementation {
  /**
   * True when --help is the first word, or comes right after a command or the first word of one, such as check --help and check types --help
   *
   * @intent Lets a person or an agent ask how to use the commands
   * @see urn:urn-smith:command-line:operation:asks-for-help
   */
  asksForHelp(input: WordsInputFields): boolean;
  /**
   * True when the words are a command, with its options before its paths and in the order of the usage. A word that starts with -- is never a path, a folder or a Git ref, so an unknown option is not part of a command
   *
   * @intent Refuses a misplaced option, in place of reading it as a file
   * @see urn:urn-smith:command-line:operation:is-command
   */
  isCommand(input: WordsInputFields): boolean;
  /**
   * What the words ask for. help and wrong-usage give the usage of each command that starts with the same words, or of all commands. The text goes to the standard output for help, and to the standard error for wrong usage
   *
   * @intent Reads each command line the same way
   * @see urn:urn-smith:command-line:operation:read-command
   */
  readCommand: {
    help(input: WordsInputFields): string;
    command(input: WordsInputFields): UncheckedCommand;
    wrongUsage(input: WordsInputFields): string;
  };
  /**
   * 2 when the words were not a command. Otherwise 1 when the command found an error, or a warning with --strict. Otherwise 0, also after help
   *
   * @intent Tells a script or an agent whether there is something to fix
   * @see urn:urn-smith:command-line:operation:exit-code
   */
  exitCode(input: RunResultFields): rt.Decimal;
  /**
   * The lines of a problem. The first line has the place, the severity and the rule, and the second line has the message. Then come found, allowed, fix and example, each with its label and only when the problem has it. A command can print more lines after these, such as cause or change
   *
   * @intent Prints each problem of each command in one form
   * @see urn:urn-smith:command-line:operation:problem-lines
   */
  problemLines(input: PrintedProblemFields): UncheckedPrintedLines;
}

/**
 * True when --help is the first word, or comes right after a command or the first word of one, such as check --help and check types --help
 *
 * @intent Lets a person or an agent ask how to use the commands
 * @see urn:urn-smith:command-line:operation:asks-for-help
 */
export function asksForHelp(input: WordsInputFields): boolean {
  return asksForHelp$(rt.frozen(rt.parseOrFail(WordsInputSchema, input, "urn:urn-smith:command-line:operation:asks-for-help")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:command-line:operation:asks-for-help
 */
export function asksForHelp$(input: WordsInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.asksForHelp(input), "urn:urn-smith:command-line:operation:asks-for-help");
}

/**
 * True when the words are a command, with its options before its paths and in the order of the usage. A word that starts with -- is never a path, a folder or a Git ref, so an unknown option is not part of a command
 *
 * @intent Refuses a misplaced option, in place of reading it as a file
 * @see urn:urn-smith:command-line:operation:is-command
 */
export function isCommand(input: WordsInputFields): boolean {
  return isCommand$(rt.frozen(rt.parseOrFail(WordsInputSchema, input, "urn:urn-smith:command-line:operation:is-command")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:command-line:operation:is-command
 */
export function isCommand$(input: WordsInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.isCommand(input), "urn:urn-smith:command-line:operation:is-command");
}

/**
 * What the words ask for. help and wrong-usage give the usage of each command that starts with the same words, or of all commands. The text goes to the standard output for help, and to the standard error for wrong usage
 *
 * @intent Reads each command line the same way
 * @see urn:urn-smith:command-line:operation:read-command
 */
export type ReadCommandResult = { output: "help"; value: string } | { output: "command"; value: Command } | { output: "wrong-usage"; value: string };

/**
 * What the words ask for. help and wrong-usage give the usage of each command that starts with the same words, or of all commands. The text goes to the standard output for help, and to the standard error for wrong usage
 *
 * @intent Reads each command line the same way
 * @see urn:urn-smith:command-line:operation:read-command
 */
export function readCommand(input: WordsInputFields): ReadCommandResult {
  input = rt.frozen(rt.parseOrFail(WordsInputSchema, input, "urn:urn-smith:command-line:operation:read-command"));
  if (asksForHelp$(input)) return { output: "help", value: rt.parseOrFail(rt.string(), implementation.readCommand.help(input), "urn:urn-smith:command-line:operation:read-command") };
  if (isCommand$(input)) return { output: "command", value: rt.parseOrFail(CommandSchema, implementation.readCommand.command(input), "urn:urn-smith:command-line:operation:read-command") };
  return { output: "wrong-usage", value: rt.parseOrFail(rt.string(), implementation.readCommand.wrongUsage(input), "urn:urn-smith:command-line:operation:read-command") };
}

/**
 * The name of the output of read-command whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith:command-line:operation:read-command
 */
export function readCommandOutputName(input: WordsInputFields): "help" | "command" | "wrong-usage" {
  input = rt.frozen(rt.parseOrFail(WordsInputSchema, input, "urn:urn-smith:command-line:operation:read-command"));
  if (asksForHelp$(input)) return "help";
  if (isCommand$(input)) return "command";
  return "wrong-usage";
}

/**
 * 2 when the words were not a command. Otherwise 1 when the command found an error, or a warning with --strict. Otherwise 0, also after help
 *
 * @intent Tells a script or an agent whether there is something to fix
 * @see urn:urn-smith:command-line:operation:exit-code
 */
export function exitCode(input: RunResultFields): rt.Decimal {
  input = rt.frozen(rt.parseOrFail(RunResultSchema, input, "urn:urn-smith:command-line:operation:exit-code"));
  return rt.parseOrFail(rt.decimal(), implementation.exitCode(input), "urn:urn-smith:command-line:operation:exit-code");
}

/**
 * The lines of a problem. The first line has the place, the severity and the rule, and the second line has the message. Then come found, allowed, fix and example, each with its label and only when the problem has it. A command can print more lines after these, such as cause or change
 *
 * @intent Prints each problem of each command in one form
 * @see urn:urn-smith:command-line:operation:problem-lines
 */
export function problemLines(input: PrintedProblemFields): PrintedLines {
  input = rt.frozen(rt.parseOrFail(PrintedProblemSchema, input, "urn:urn-smith:command-line:operation:problem-lines"));
  return rt.parseOrFail(PrintedLinesSchema, implementation.problemLines(input), "urn:urn-smith:command-line:operation:problem-lines");
}
