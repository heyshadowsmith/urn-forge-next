import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./no-comments.implementation.ts";

/**
 * The name of the file to lint, as the caller received it
 *
 * @intent Decides whether the file is generated, and which parser reads it
 * @see urn:urn-smith-tools:no-comments:definition:file-name
 */
export type FileName = string & v.Brand<"urn:urn-smith-tools:no-comments:definition:file-name">;

/** The name of the file to lint, as the caller received it, before URN Smith checks it */
export type UncheckedFileName = string & Partial<v.Brand<"urn:urn-smith-tools:no-comments:definition:file-name">>;

/**
 * The name of the file to lint, as the caller received it
 *
 * @intent Decides whether the file is generated, and which parser reads it
 * @see urn:urn-smith-tools:no-comments:definition:file-name
 */
export const FileNameSchema: v.GenericSchema<unknown, FileName> = rt.define<FileName>("urn:urn-smith-tools:no-comments:definition:file-name", rt.string());

/**
 * The text of the file
 *
 * @intent Holds the code whose comments the linter finds
 * @see urn:urn-smith-tools:no-comments:definition:source
 */
export type Source = string & v.Brand<"urn:urn-smith-tools:no-comments:definition:source">;

/** The text of the file, before URN Smith checks it */
export type UncheckedSource = string & Partial<v.Brand<"urn:urn-smith-tools:no-comments:definition:source">>;

/**
 * The text of the file
 *
 * @intent Holds the code whose comments the linter finds
 * @see urn:urn-smith-tools:no-comments:definition:source
 */
export const SourceSchema: v.GenericSchema<unknown, Source> = rt.define<Source>("urn:urn-smith-tools:no-comments:definition:source", rt.string());

/**
 * The language of a file, which picks the parser that finds its comments
 *
 * @intent Bans comments in YAML files as well as in code
 * @see urn:urn-smith-tools:no-comments:definition:language
 */
export type Language = string & v.Brand<"urn:urn-smith-tools:no-comments:definition:language">;

/** The language of a file, which picks the parser that finds its comments, before URN Smith checks it */
export type UncheckedLanguage = string & Partial<v.Brand<"urn:urn-smith-tools:no-comments:definition:language">>;

/**
 * The language of a file, which picks the parser that finds its comments
 *
 * @intent Bans comments in YAML files as well as in code
 * @see urn:urn-smith-tools:no-comments:definition:language
 */
export const LanguageSchema: v.GenericSchema<unknown, Language> = rt.define<Language>("urn:urn-smith-tools:no-comments:definition:language", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["typescript", "yaml"] }));

/**
 * The line where a comment starts, counted from 1
 *
 * @intent Points the reader at the comment to remove
 * @see urn:urn-smith-tools:no-comments:definition:line
 */
export type Line = rt.Decimal & v.Brand<"urn:urn-smith-tools:no-comments:definition:line">;

/** The line where a comment starts, counted from 1, before URN Smith checks it */
export type UncheckedLine = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:no-comments:definition:line">>;

/**
 * The line where a comment starts, counted from 1
 *
 * @intent Points the reader at the comment to remove
 * @see urn:urn-smith-tools:no-comments:definition:line
 */
export const LineSchema: v.GenericSchema<unknown, Line> = rt.define<Line>("urn:urn-smith-tools:no-comments:definition:line", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * The column where a comment starts, counted from 1
 *
 * @intent Points the reader at the exact place on the line
 * @see urn:urn-smith-tools:no-comments:definition:column
 */
export type Column = rt.Decimal & v.Brand<"urn:urn-smith-tools:no-comments:definition:column">;

/** The column where a comment starts, counted from 1, before URN Smith checks it */
export type UncheckedColumn = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:no-comments:definition:column">>;

/**
 * The column where a comment starts, counted from 1
 *
 * @intent Points the reader at the exact place on the line
 * @see urn:urn-smith-tools:no-comments:definition:column
 */
export const ColumnSchema: v.GenericSchema<unknown, Column> = rt.define<Column>("urn:urn-smith-tools:no-comments:definition:column", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * The offset in the source of the first character of a comment, counted from 0
 *
 * @intent Lets a fix remove exactly the text of the comment
 * @see urn:urn-smith-tools:no-comments:definition:start
 */
export type Start = rt.Decimal & v.Brand<"urn:urn-smith-tools:no-comments:definition:start">;

/** The offset in the source of the first character of a comment, counted from 0, before URN Smith checks it */
export type UncheckedStart = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:no-comments:definition:start">>;

/**
 * The offset in the source of the first character of a comment, counted from 0
 *
 * @intent Lets a fix remove exactly the text of the comment
 * @see urn:urn-smith-tools:no-comments:definition:start
 */
export const StartSchema: v.GenericSchema<unknown, Start> = rt.define<Start>("urn:urn-smith-tools:no-comments:definition:start", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * The offset in the source just after the last character of a comment
 *
 * @intent Lets a fix remove exactly the text of the comment, and nothing after it
 * @see urn:urn-smith-tools:no-comments:definition:end
 */
export type End = rt.Decimal & v.Brand<"urn:urn-smith-tools:no-comments:definition:end">;

/** The offset in the source just after the last character of a comment, before URN Smith checks it */
export type UncheckedEnd = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:no-comments:definition:end">>;

/**
 * The offset in the source just after the last character of a comment
 *
 * @intent Lets a fix remove exactly the text of the comment, and nothing after it
 * @see urn:urn-smith-tools:no-comments:definition:end
 */
export const EndSchema: v.GenericSchema<unknown, End> = rt.define<End>("urn:urn-smith-tools:no-comments:definition:end", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * One comment in a file
 *
 * @intent Holds one comment that the agent must remove
 * @see urn:urn-smith-tools:no-comments:definition:problem
 */
export type ProblemFields = {
  line: Line;
  column: Column;
  start: Start;
  end: End;
};

/**
 * One comment in a file
 *
 * @intent Holds one comment that the agent must remove
 * @see urn:urn-smith-tools:no-comments:definition:problem
 */
export type Problem = ProblemFields & v.Brand<"urn:urn-smith-tools:no-comments:definition:problem">;

/** One comment in a file, before URN Smith checks it */
export type UncheckedProblem = {
  line: UncheckedLine;
  column: UncheckedColumn;
  start: UncheckedStart;
  end: UncheckedEnd;
};

/**
 * One comment in a file
 *
 * @intent Holds one comment that the agent must remove
 * @see urn:urn-smith-tools:no-comments:definition:problem
 */
export const ProblemSchema: v.GenericSchema<unknown, Problem> = rt.define<Problem>("urn:urn-smith-tools:no-comments:definition:problem", rt.object({ line: LineSchema, column: ColumnSchema, start: StartSchema, end: EndSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line", "column", "start", "end"] }));

/**
 * The comments of a file, in the order of the file
 *
 * @intent Gives the caller every comment it reports
 * @see urn:urn-smith-tools:no-comments:definition:problems
 */
export type Problems = Problem[] & v.Brand<"urn:urn-smith-tools:no-comments:definition:problems">;

/** The comments of a file, in the order of the file, before URN Smith checks it */
export type UncheckedProblems = UncheckedProblem[] & Partial<v.Brand<"urn:urn-smith-tools:no-comments:definition:problems">>;

/**
 * The comments of a file, in the order of the file
 *
 * @intent Gives the caller every comment it reports
 * @see urn:urn-smith-tools:no-comments:definition:problems
 */
export const ProblemsSchema: v.GenericSchema<unknown, Problems> = rt.define<Problems>("urn:urn-smith-tools:no-comments:definition:problems", rt.list(ProblemSchema));

/**
 * One file name to read
 *
 * @intent Gives language-of its input
 * @see urn:urn-smith-tools:no-comments:definition:file-name-text
 */
export type FileNameTextFields = {
  "file-name": FileName;
};

/**
 * One file name to read
 *
 * @intent Gives language-of its input
 * @see urn:urn-smith-tools:no-comments:definition:file-name-text
 */
export type FileNameText = FileNameTextFields & v.Brand<"urn:urn-smith-tools:no-comments:definition:file-name-text">;

/** One file name to read, before URN Smith checks it */
export type UncheckedFileNameText = {
  "file-name": UncheckedFileName;
};

/**
 * One file name to read
 *
 * @intent Gives language-of its input
 * @see urn:urn-smith-tools:no-comments:definition:file-name-text
 */
export const FileNameTextSchema: v.GenericSchema<unknown, FileNameText> = rt.define<FileNameText>("urn:urn-smith-tools:no-comments:definition:file-name-text", rt.object({ "file-name": FileNameSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["file-name"] }));

/**
 * The text of a file and its language
 *
 * @intent Gives find-comments the text and the parser to use
 * @see urn:urn-smith-tools:no-comments:definition:source-text
 */
export type SourceTextFields = {
  source: Source;
  language: Language;
};

/**
 * The text of a file and its language
 *
 * @intent Gives find-comments the text and the parser to use
 * @see urn:urn-smith-tools:no-comments:definition:source-text
 */
export type SourceText = SourceTextFields & v.Brand<"urn:urn-smith-tools:no-comments:definition:source-text">;

/** The text of a file and its language, before URN Smith checks it */
export type UncheckedSourceText = {
  source: UncheckedSource;
  language: UncheckedLanguage;
};

/**
 * The text of a file and its language
 *
 * @intent Gives find-comments the text and the parser to use
 * @see urn:urn-smith-tools:no-comments:definition:source-text
 */
export const SourceTextSchema: v.GenericSchema<unknown, SourceText> = rt.define<SourceText>("urn:urn-smith-tools:no-comments:definition:source-text", rt.object({ source: SourceSchema, language: LanguageSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["source", "language"] }));

/**
 * The name and the text of one file to lint
 *
 * @intent Gives lint and its conditions their input
 * @see urn:urn-smith-tools:no-comments:definition:file
 */
export type FileFields = {
  "file-name": FileName;
  source: Source;
};

/**
 * The name and the text of one file to lint
 *
 * @intent Gives lint and its conditions their input
 * @see urn:urn-smith-tools:no-comments:definition:file
 */
export type File = FileFields & v.Brand<"urn:urn-smith-tools:no-comments:definition:file">;

/** The name and the text of one file to lint, before URN Smith checks it */
export type UncheckedFile = {
  "file-name": UncheckedFileName;
  source: UncheckedSource;
};

/**
 * The name and the text of one file to lint
 *
 * @intent Gives lint and its conditions their input
 * @see urn:urn-smith-tools:no-comments:definition:file
 */
export const FileSchema: v.GenericSchema<unknown, File> = rt.define<File>("urn:urn-smith-tools:no-comments:definition:file", rt.object({ "file-name": FileNameSchema, source: SourceSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["file-name", "source"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface NoCommentsImplementation {
  /**
   * yaml when the file name ends with .yml or .yaml, and typescript otherwise
   *
   * @intent Picks the parser that reads the file the way its tools read it
   * @see urn:urn-smith-tools:no-comments:operation:language-of
   */
  languageOf(input: FileNameTextFields): UncheckedLanguage;
  /**
   * True when the last part of the file name has .generated. or _generated. after at least one other character
   *
   * @intent Uses the same marker as the build, so the linter skips exactly the files the build may write
   * @see urn:urn-smith-tools:no-comments:operation:has-generated-file-name
   */
  hasGeneratedFileName(input: FileFields): boolean;
  /**
   * The line and column, each counted from 1, and the start and end offsets of each comment of the source in its language, except a shebang, in the order of the source
   *
   * @intent Finds every comment that the agent must remove, and never mistakes a string, a regular expression or a block scalar for one
   * @see urn:urn-smith-tools:no-comments:operation:find-comments
   */
  findComments(input: SourceTextFields): UncheckedProblems;
  /**
   * True when the file has at least one comment in the language of its name
   *
   * @intent Tells a file that the linter flags from a clean one
   * @see urn:urn-smith-tools:no-comments:operation:has-comments
   */
  hasComments(input: FileFields): boolean;
  /**
   * Skips a generated file, flags a file with comments with each comment, and passes a file with none
   *
   * @intent Gives every file exactly one verdict, and points each failure at its comments
   * @see urn:urn-smith-tools:no-comments:operation:lint
   */
  lint: {
    flagged(input: FileFields): UncheckedProblems;
  };
}

const languageOf$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["file-name"] }))];

/**
 * yaml when the file name ends with .yml or .yaml, and typescript otherwise
 *
 * @intent Picks the parser that reads the file the way its tools read it
 * @see urn:urn-smith-tools:no-comments:operation:language-of
 */
export function languageOf(input: FileNameTextFields): Language {
  input = rt.received(FileNameTextSchema, input, "urn:urn-smith-tools:no-comments:operation:language-of", ...languageOf$rules);
  return rt.returned(LanguageSchema, implementation.languageOf(input), "urn:urn-smith-tools:no-comments:operation:language-of");
}

const hasGeneratedFileName$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["file-name", "source"] }))];

/**
 * True when the last part of the file name has .generated. or _generated. after at least one other character
 *
 * @intent Uses the same marker as the build, so the linter skips exactly the files the build may write
 * @see urn:urn-smith-tools:no-comments:operation:has-generated-file-name
 */
export function hasGeneratedFileName(input: FileFields): boolean {
  return hasGeneratedFileName$(rt.received(FileSchema, input, "urn:urn-smith-tools:no-comments:operation:has-generated-file-name", ...hasGeneratedFileName$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:no-comments:operation:has-generated-file-name
 */
export function hasGeneratedFileName$(input: FileFields): boolean {
  return rt.returned(rt.boolean(), implementation.hasGeneratedFileName(input), "urn:urn-smith-tools:no-comments:operation:has-generated-file-name");
}

const findComments$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["source", "language"] }))];

/**
 * The line and column, each counted from 1, and the start and end offsets of each comment of the source in its language, except a shebang, in the order of the source
 *
 * @intent Finds every comment that the agent must remove, and never mistakes a string, a regular expression or a block scalar for one
 * @see urn:urn-smith-tools:no-comments:operation:find-comments
 */
export function findComments(input: SourceTextFields): Problems {
  input = rt.received(SourceTextSchema, input, "urn:urn-smith-tools:no-comments:operation:find-comments", ...findComments$rules);
  return rt.returned(ProblemsSchema, implementation.findComments(input), "urn:urn-smith-tools:no-comments:operation:find-comments");
}

const hasComments$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["file-name", "source"] }))];

/**
 * True when the file has at least one comment in the language of its name
 *
 * @intent Tells a file that the linter flags from a clean one
 * @see urn:urn-smith-tools:no-comments:operation:has-comments
 */
export function hasComments(input: FileFields): boolean {
  return hasComments$(rt.received(FileSchema, input, "urn:urn-smith-tools:no-comments:operation:has-comments", ...hasComments$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:no-comments:operation:has-comments
 */
export function hasComments$(input: FileFields): boolean {
  return rt.returned(rt.boolean(), implementation.hasComments(input), "urn:urn-smith-tools:no-comments:operation:has-comments");
}

/**
 * Skips a generated file, flags a file with comments with each comment, and passes a file with none
 *
 * @intent Gives every file exactly one verdict, and points each failure at its comments
 * @see urn:urn-smith-tools:no-comments:operation:lint
 */
export type LintResult = { output: "skipped" } | { output: "flagged"; value: Problems } | { output: "clean" };

const lint$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["file-name", "source"] }))];

/**
 * Skips a generated file, flags a file with comments with each comment, and passes a file with none
 *
 * @intent Gives every file exactly one verdict, and points each failure at its comments
 * @see urn:urn-smith-tools:no-comments:operation:lint
 */
export function lint(input: FileFields): LintResult {
  input = rt.received(FileSchema, input, "urn:urn-smith-tools:no-comments:operation:lint", ...lint$rules);
  if (hasGeneratedFileName$(input)) return { output: "skipped" };
  if (hasComments$(input)) return { output: "flagged", value: rt.returned(ProblemsSchema, implementation.lint.flagged(input), "urn:urn-smith-tools:no-comments:operation:lint") };
  return { output: "clean" };
}

/**
 * The name of the output of lint whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:no-comments:operation:lint
 */
export function lintOutputName(input: FileFields): "skipped" | "flagged" | "clean" {
  input = rt.received(FileSchema, input, "urn:urn-smith-tools:no-comments:operation:lint", ...lint$rules);
  if (hasGeneratedFileName$(input)) return "skipped";
  if (hasComments$(input)) return "flagged";
  return "clean";
}
