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
 * @intent Names one file that a commit changes
 * @see urn:urn-smith-tools:pr-prep:definition:path
 */
export type Path = string & v.Brand<"urn:urn-smith-tools:pr-prep:definition:path">;

/**
 * The path of one file, from the root of the repository
 *
 * @intent Names one file that a commit changes
 * @see urn:urn-smith-tools:pr-prep:definition:path
 */
export const PathSchema: v.GenericSchema<unknown, Path> = rt.define<Path>("urn:urn-smith-tools:pr-prep:definition:path", rt.string());

/**
 * The paths of the files that a commit changes
 *
 * @intent Holds the files to check
 * @see urn:urn-smith-tools:pr-prep:definition:paths
 */
export type Paths = Path[] & v.Brand<"urn:urn-smith-tools:pr-prep:definition:paths">;

/**
 * The paths of the files that a commit changes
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
 * The subject of a commit and the paths of the files that it changes
 *
 * @intent Gives markdown-in-code-commit its input
 * @see urn:urn-smith-tools:pr-prep:definition:commit-files
 */
export type CommitFilesFields = {
  subject: Subject;
  paths: Paths;
};

/**
 * The subject of a commit and the paths of the files that it changes
 *
 * @intent Gives markdown-in-code-commit its input
 * @see urn:urn-smith-tools:pr-prep:definition:commit-files
 */
export type CommitFiles = CommitFilesFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:commit-files">;

/**
 * The subject of a commit and the paths of the files that it changes
 *
 * @intent Gives markdown-in-code-commit its input
 * @see urn:urn-smith-tools:pr-prep:definition:commit-files
 */
export const CommitFilesSchema: v.GenericSchema<unknown, CommitFiles> = rt.define<CommitFiles>("urn:urn-smith-tools:pr-prep:definition:commit-files", rt.object({ subject: SubjectSchema, paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["subject", "paths"] }));

/**
 * The paths of the files that a commit changes
 *
 * @intent Gives checks-of-commit its input
 * @see urn:urn-smith-tools:pr-prep:definition:changed-files
 */
export type ChangedFilesFields = {
  paths: Paths;
};

/**
 * The paths of the files that a commit changes
 *
 * @intent Gives checks-of-commit its input
 * @see urn:urn-smith-tools:pr-prep:definition:changed-files
 */
export type ChangedFiles = ChangedFilesFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:changed-files">;

/**
 * The paths of the files that a commit changes
 *
 * @intent Gives checks-of-commit its input
 * @see urn:urn-smith-tools:pr-prep:definition:changed-files
 */
export const ChangedFilesSchema: v.GenericSchema<unknown, ChangedFiles> = rt.define<ChangedFiles>("urn:urn-smith-tools:pr-prep:definition:changed-files", rt.object({ paths: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["paths"] }));

/**
 * The name of one script in package.json
 *
 * @intent Names one check that check-commits runs for a commit
 * @see urn:urn-smith-tools:pr-prep:definition:script
 */
export type Script = string & v.Brand<"urn:urn-smith-tools:pr-prep:definition:script">;

/**
 * The name of one script in package.json
 *
 * @intent Names one check that check-commits runs for a commit
 * @see urn:urn-smith-tools:pr-prep:definition:script
 */
export const ScriptSchema: v.GenericSchema<unknown, Script> = rt.define<Script>("urn:urn-smith-tools:pr-prep:definition:script", rt.string());

/**
 * The names of the scripts in package.json that check-commits runs, in their order
 *
 * @intent Holds the checks of one commit
 * @see urn:urn-smith-tools:pr-prep:definition:scripts
 */
export type Scripts = Script[] & v.Brand<"urn:urn-smith-tools:pr-prep:definition:scripts">;

/**
 * The names of the scripts in package.json that check-commits runs, in their order
 *
 * @intent Holds the checks of one commit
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

/**
 * The path of one file
 *
 * @intent Gives is-test-file its input
 * @see urn:urn-smith-tools:pr-prep:definition:file-path
 */
export type FilePathFields = {
  path: Path;
};

/**
 * The path of one file
 *
 * @intent Gives is-test-file its input
 * @see urn:urn-smith-tools:pr-prep:definition:file-path
 */
export type FilePath = FilePathFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:file-path">;

/**
 * The path of one file
 *
 * @intent Gives is-test-file its input
 * @see urn:urn-smith-tools:pr-prep:definition:file-path
 */
export const FilePathSchema: v.GenericSchema<unknown, FilePath> = rt.define<FilePath>("urn:urn-smith-tools:pr-prep:definition:file-path", rt.object({ path: PathSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["path"] }));

/**
 * The path of one test file, whether it lists the files of the repository, and the paths that it reaches through its imports and the paths that it names
 *
 * @intent Holds the facts of one test file that decide if a change runs it
 * @see urn:urn-smith-tools:pr-prep:definition:test-file
 */
export type TestFileFields = {
  path: Path;
  "lists-files": boolean;
  reaches: Paths;
};

/**
 * The path of one test file, whether it lists the files of the repository, and the paths that it reaches through its imports and the paths that it names
 *
 * @intent Holds the facts of one test file that decide if a change runs it
 * @see urn:urn-smith-tools:pr-prep:definition:test-file
 */
export type TestFile = TestFileFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:test-file">;

/**
 * The path of one test file, whether it lists the files of the repository, and the paths that it reaches through its imports and the paths that it names
 *
 * @intent Holds the facts of one test file that decide if a change runs it
 * @see urn:urn-smith-tools:pr-prep:definition:test-file
 */
export const TestFileSchema: v.GenericSchema<unknown, TestFile> = rt.define<TestFile>("urn:urn-smith-tools:pr-prep:definition:test-file", rt.object({ path: PathSchema, "lists-files": rt.boolean(), reaches: PathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["path", "lists-files", "reaches"] }));

/**
 * The test files of the repository, in their order
 *
 * @intent Holds the test files to pick from
 * @see urn:urn-smith-tools:pr-prep:definition:test-files
 */
export type TestFiles = TestFile[] & v.Brand<"urn:urn-smith-tools:pr-prep:definition:test-files">;

/**
 * The test files of the repository, in their order
 *
 * @intent Holds the test files to pick from
 * @see urn:urn-smith-tools:pr-prep:definition:test-files
 */
export const TestFilesSchema: v.GenericSchema<unknown, TestFiles> = rt.define<TestFiles>("urn:urn-smith-tools:pr-prep:definition:test-files", rt.list(TestFileSchema));

/**
 * The paths of the files that a change holds, and the test files of the repository
 *
 * @intent Gives each operation that picks tests its input
 * @see urn:urn-smith-tools:pr-prep:definition:tested-change
 */
export type TestedChangeFields = {
  paths: Paths;
  tests: TestFiles;
};

/**
 * The paths of the files that a change holds, and the test files of the repository
 *
 * @intent Gives each operation that picks tests its input
 * @see urn:urn-smith-tools:pr-prep:definition:tested-change
 */
export type TestedChange = TestedChangeFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:tested-change">;

/**
 * The paths of the files that a change holds, and the test files of the repository
 *
 * @intent Gives each operation that picks tests its input
 * @see urn:urn-smith-tools:pr-prep:definition:tested-change
 */
export const TestedChangeSchema: v.GenericSchema<unknown, TestedChange> = rt.define<TestedChange>("urn:urn-smith-tools:pr-prep:definition:tested-change", rt.object({ paths: PathsSchema, tests: TestFilesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["paths", "tests"] }));

/**
 * How much of the test suite a change runs, none of it, the picked test files or the whole suite
 *
 * @intent Names the three answers of test-scope
 * @see urn:urn-smith-tools:pr-prep:definition:test-scope
 */
export type TestScope = string & v.Brand<"urn:urn-smith-tools:pr-prep:definition:test-scope">;

/**
 * How much of the test suite a change runs, none of it, the picked test files or the whole suite
 *
 * @intent Names the three answers of test-scope
 * @see urn:urn-smith-tools:pr-prep:definition:test-scope
 */
export const TestScopeSchema: v.GenericSchema<unknown, TestScope> = rt.define<TestScope>("urn:urn-smith-tools:pr-prep:definition:test-scope", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck, { choices: ["none", "picked", "whole"] }));

/**
 * Whether a commit of the branch follows the standing reason, and the verdict of the risk scan when the branch has a risk report
 *
 * @intent Gives can-use-standing-reason its input
 * @see urn:urn-smith-tools:pr-prep:definition:scored-branch
 */
export type ScoredBranchFields = {
  "follows-standing-reason": boolean;
  verdict?: string;
};

/**
 * Whether a commit of the branch follows the standing reason, and the verdict of the risk scan when the branch has a risk report
 *
 * @intent Gives can-use-standing-reason its input
 * @see urn:urn-smith-tools:pr-prep:definition:scored-branch
 */
export type ScoredBranch = ScoredBranchFields & v.Brand<"urn:urn-smith-tools:pr-prep:definition:scored-branch">;

/**
 * Whether a commit of the branch follows the standing reason, and the verdict of the risk scan when the branch has a risk report
 *
 * @intent Gives can-use-standing-reason its input
 * @see urn:urn-smith-tools:pr-prep:definition:scored-branch
 */
export const ScoredBranchSchema: v.GenericSchema<unknown, ScoredBranch> = rt.define<ScoredBranch>("urn:urn-smith-tools:pr-prep:definition:scored-branch", rt.object({ "follows-standing-reason": rt.boolean(), verdict: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["follows-standing-reason"] }));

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
  if (isTyped({ subject: input.subject })) return { output: "typed", value: implementation.commitType.typed(input) };
  return { output: "untyped" };
}

/**
 * The name of the output of commit-type whose guard holds for the input, found without the core
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:commit-type
 */
export function commitTypeOutputName(input: SubjectTextFields): "typed" | "untyped" {
  if (isTyped({ subject: input.subject })) return "typed";
  return "untyped";
}

/**
 * No paths for a docs or instruction commit, and otherwise the paths that end with .md in any case, in their order
 *
 * @intent Finds the Markdown that belongs in its own commit
 * @see urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit
 */
export function markdownInCodeCommit(input: CommitFilesFields): Paths {
  return rt.parseOrFail(PathsSchema, core.filter<string>({ list: (input.paths as never), holds: ({ item: file }) => (core.not({ value: core.matches({ text: input.subject, regex: rt.parseOrFail(core.RegexSchema, "(docs|instruction)(\\([^)]*\\))?!?:(.|\\n|\\r)*", "urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit") }) }) && core.endsWith({ text: core.caseFold({ text: file }), part: ".md" })) }), "urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit");
}

/**
 * The package.json scripts that check-commits runs for a commit: lint:markdown, lint:prose and build:sites when each path ends with .md in any case, and otherwise test, lint, lint:markdown, lint:prose, build and build:sites
 *
 * @intent Runs the test suite only for a commit that can change what the tests check
 * @see urn:urn-smith-tools:pr-prep:operation:checks-of-commit
 */
export function checksOfCommit(input: ChangedFilesFields): Scripts {
  return (core.all<string>({ list: (input.paths as never), holds: ({ item: file }) => core.endsWith({ text: core.caseFold({ text: file }), part: ".md" }) }) ? rt.parseOrFail(ScriptsSchema, ["lint:markdown", "lint:prose", "build:sites"], "urn:urn-smith-tools:pr-prep:operation:checks-of-commit") : rt.parseOrFail(ScriptsSchema, ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"], "urn:urn-smith-tools:pr-prep:operation:checks-of-commit"));
}

/**
 * True for a path in tools or products/urn-smith that ends with .test.ts
 *
 * @intent Tells the files that npm test runs from the files that they check
 * @see urn:urn-smith-tools:pr-prep:operation:is-test-file
 */
export function isTestFile(input: FilePathFields): boolean {
  return core.matches({ text: input.path, regex: rt.parseOrFail(core.RegexSchema, "(tools|products/urn-smith)/(.|\\n|\\r)*\\.test\\.ts", "urn:urn-smith-tools:pr-prep:operation:is-test-file") });
}

/**
 * The paths that do not end with .md and are not a LICENSE file, in their order
 *
 * @intent Leaves out the files that no test needs to run for
 * @see urn:urn-smith-tools:pr-prep:operation:code-paths
 */
export function codePaths(input: ChangedFilesFields): Paths {
  return rt.parseOrFail(PathsSchema, core.filter<string>({ list: (input.paths as never), holds: ({ item: file }) => core.not({ value: core.matches({ text: file, regex: rt.parseOrFail(core.RegexSchema, "(.|\\n|\\r)*\\.md|((.|\\n|\\r)*/)?LICENSE", "urn:urn-smith-tools:pr-prep:operation:code-paths") }) }) }), "urn:urn-smith-tools:pr-prep:operation:code-paths");
}

/**
 * The code paths that do not end with .ts, in their order
 *
 * @intent Finds the files that a test can read in a way that no import shows
 * @see urn:urn-smith-tools:pr-prep:operation:untraced-paths
 */
export function untracedPaths(input: ChangedFilesFields): Paths {
  return rt.parseOrFail(PathsSchema, core.filter<string>({ list: (codePaths({ paths: input.paths }) as never), holds: ({ item: file }) => core.not({ value: core.endsWith({ text: file, part: ".ts" }) }) }), "urn:urn-smith-tools:pr-prep:operation:untraced-paths");
}

/**
 * The code paths that end with .ts, are not test files and are not in the reaches of a test file, in their order
 *
 * @intent Finds the files that no test imports or names, so that a change to one never skips the tests in silence
 * @see urn:urn-smith-tools:pr-prep:operation:unreached-paths
 */
export function unreachedPaths(input: TestedChangeFields): Paths {
  return rt.parseOrFail(PathsSchema, core.filter<string>({ list: (codePaths({ paths: input.paths }) as never), holds: ({ item: file }) => ((core.endsWith({ text: file, part: ".ts" }) && core.not({ value: isTestFile({ path: rt.parseOrFail(PathSchema, file, "urn:urn-smith-tools:pr-prep:operation:unreached-paths") }) })) && core.not({ value: core.exists<TestFile>({ list: (input.tests as never), holds: ({ item: test }) => core.containsItem<string>({ list: (test.reaches as never), item: file }) }) })) }), "urn:urn-smith-tools:pr-prep:operation:unreached-paths");
}

/**
 * None when the change holds no code path, whole when it holds an untraced or an unreached path, and otherwise picked
 *
 * @intent Runs the whole suite when the tests that a change can break are not certain
 * @see urn:urn-smith-tools:pr-prep:operation:test-scope
 */
export function testScope(input: TestedChangeFields): TestScope {
  return (core.equals<rt.Decimal>({ left: core.size<string>({ list: (codePaths({ paths: input.paths }) as never) }), right: rt.Decimal.of("0") }) ? rt.parseOrFail(TestScopeSchema, "none", "urn:urn-smith-tools:pr-prep:operation:test-scope") : ((core.equals<rt.Decimal>({ left: core.size<string>({ list: (untracedPaths({ paths: input.paths }) as never) }), right: rt.Decimal.of("0") }) && core.equals<rt.Decimal>({ left: core.size<string>({ list: (unreachedPaths({ paths: input.paths, tests: input.tests }) as never) }), right: rt.Decimal.of("0") })) ? rt.parseOrFail(TestScopeSchema, "picked", "urn:urn-smith-tools:pr-prep:operation:test-scope") : rt.parseOrFail(TestScopeSchema, "whole", "urn:urn-smith-tools:pr-prep:operation:test-scope")));
}

/**
 * When the test scope is picked, the test files that list files, that changed or that reach a changed path, in their order, and otherwise no test files
 *
 * @intent Runs each test that the change can break, and no other
 * @see urn:urn-smith-tools:pr-prep:operation:picked-tests
 */
export function pickedTests(input: TestedChangeFields): TestFiles {
  const scope = testScope({ paths: input.paths, tests: input.tests });
  return rt.parseOrFail(TestFilesSchema, core.filter<TestFile>({ list: (input.tests as never), holds: ({ item: test }) => (core.equals<string>({ left: scope, right: "picked" }) && (test["lists-files"] || core.exists<string>({ list: (input.paths as never), holds: ({ item: file }) => (core.equals<string>({ left: test.path, right: file }) || core.containsItem<string>({ list: (test.reaches as never), item: file })) }))) }), "urn:urn-smith-tools:pr-prep:operation:picked-tests");
}

/**
 * True when no commit follows the standing reason, or when the verdict of the risk scan is auto
 *
 * @intent Stops a branch that skips the question to the human but does not score auto
 * @see urn:urn-smith-tools:pr-prep:operation:can-use-standing-reason
 */
export function canUseStandingReason(input: ScoredBranchFields): boolean {
  return (core.not({ value: input["follows-standing-reason"] }) || (rt.has(input, ["verdict"]) && core.equals<string>({ left: (rt.read(input, ["verdict"]) as string), right: "auto" })));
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
  if (hasHead({ command: input.command })) return { output: "named", value: implementation.headBranch.named(input) };
  return { output: "unnamed" };
}

/**
 * The name of the output of head-branch whose guard holds for the input, found without the core
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:head-branch
 */
export function headBranchOutputName(input: CommandTextFields): "named" | "unnamed" {
  if (hasHead({ command: input.command })) return "named";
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
  if (hasBase({ command: input.command })) return { output: "named", value: implementation.baseBranch.named(input) };
  return { output: "unnamed" };
}

/**
 * The name of the output of base-branch whose guard holds for the input, found without the core
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:base-branch
 */
export function baseBranchOutputName(input: CommandTextFields): "named" | "unnamed" {
  if (hasBase({ command: input.command })) return "named";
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
  if (hasRepo({ command: input.command })) return { output: "named", value: implementation.repo.named(input) };
  return { output: "unnamed" };
}

/**
 * The name of the output of repo whose guard holds for the input, found without the core
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:pr-prep:operation:repo
 */
export function repoOutputName(input: CommandTextFields): "named" | "unnamed" {
  if (hasRepo({ command: input.command })) return "named";
  return "unnamed";
}
