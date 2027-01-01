import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./tool-build.implementation.ts";

/**
 * Paths, file names or lines of output, in their order
 *
 * @intent Lists what the tool build reads or reports
 * @see urn:urn-smith-tools:tool-build:definition:values
 */
export type Values = string[] & v.Brand<"urn:urn-smith-tools:tool-build:definition:values">;

/** Paths, file names or lines of output, in their order, before URN Smith checks it */
export type UncheckedValues = string[] & Partial<v.Brand<"urn:urn-smith-tools:tool-build:definition:values">>;

/**
 * Paths, file names or lines of output, in their order
 *
 * @intent Lists what the tool build reads or reports
 * @see urn:urn-smith-tools:tool-build:definition:values
 */
export const ValuesSchema: v.GenericSchema<unknown, Values> = rt.define<Values>("urn:urn-smith-tools:tool-build:definition:values", rt.list(rt.string()));

/**
 * A folder and the names of the files in it
 *
 * @intent Gives the tool build the files of one folder
 * @see urn:urn-smith-tools:tool-build:definition:folder-files
 */
export type FolderFilesFields = {
  path: string;
  files: Values;
};

/**
 * A folder and the names of the files in it
 *
 * @intent Gives the tool build the files of one folder
 * @see urn:urn-smith-tools:tool-build:definition:folder-files
 */
export type FolderFiles = FolderFilesFields & v.Brand<"urn:urn-smith-tools:tool-build:definition:folder-files">;

/** A folder and the names of the files in it, before URN Smith checks it */
export type UncheckedFolderFiles = {
  path: string;
  files: UncheckedValues;
};

/**
 * A folder and the names of the files in it
 *
 * @intent Gives the tool build the files of one folder
 * @see urn:urn-smith-tools:tool-build:definition:folder-files
 */
export const FolderFilesSchema: v.GenericSchema<unknown, FolderFiles> = rt.define<FolderFiles>("urn:urn-smith-tools:tool-build:definition:folder-files", rt.object({ path: rt.string(), files: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "files"] }));

/**
 * Folders and the names of their files
 *
 * @intent Lists the folders that may hold a tool
 * @see urn:urn-smith-tools:tool-build:definition:folder-list
 */
export type FolderList = FolderFiles[] & v.Brand<"urn:urn-smith-tools:tool-build:definition:folder-list">;

/** Folders and the names of their files, before URN Smith checks it */
export type UncheckedFolderList = UncheckedFolderFiles[] & Partial<v.Brand<"urn:urn-smith-tools:tool-build:definition:folder-list">>;

/**
 * Folders and the names of their files
 *
 * @intent Lists the folders that may hold a tool
 * @see urn:urn-smith-tools:tool-build:definition:folder-list
 */
export const FolderListSchema: v.GenericSchema<unknown, FolderList> = rt.define<FolderList>("urn:urn-smith-tools:tool-build:definition:folder-list", rt.list(FolderFilesSchema));

/**
 * The folders right under the tools folder, with the names of their files
 *
 * @intent Gives tool-folders the folders it picks from
 * @see urn:urn-smith-tools:tool-build:definition:tool-candidates
 */
export type ToolCandidatesFields = {
  folders: FolderList;
};

/**
 * The folders right under the tools folder, with the names of their files
 *
 * @intent Gives tool-folders the folders it picks from
 * @see urn:urn-smith-tools:tool-build:definition:tool-candidates
 */
export type ToolCandidates = ToolCandidatesFields & v.Brand<"urn:urn-smith-tools:tool-build:definition:tool-candidates">;

/** The folders right under the tools folder, with the names of their files, before URN Smith checks it */
export type UncheckedToolCandidates = {
  folders: UncheckedFolderList;
};

/**
 * The folders right under the tools folder, with the names of their files
 *
 * @intent Gives tool-folders the folders it picks from
 * @see urn:urn-smith-tools:tool-build:definition:tool-candidates
 */
export const ToolCandidatesSchema: v.GenericSchema<unknown, ToolCandidates> = rt.define<ToolCandidates>("urn:urn-smith-tools:tool-build:definition:tool-candidates", rt.object({ folders: FolderListSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folders"] }));

/**
 * A tool folder and what URN Smith printed to stdout and stderr when it failed
 *
 * @intent Gives build-failure the output it reports
 * @see urn:urn-smith-tools:tool-build:definition:build-output
 */
export type BuildOutputFields = {
  folder: string;
  stdout: string;
  stderr: string;
};

/**
 * A tool folder and what URN Smith printed to stdout and stderr when it failed
 *
 * @intent Gives build-failure the output it reports
 * @see urn:urn-smith-tools:tool-build:definition:build-output
 */
export type BuildOutput = BuildOutputFields & v.Brand<"urn:urn-smith-tools:tool-build:definition:build-output">;

/** A tool folder and what URN Smith printed to stdout and stderr when it failed, before URN Smith checks it */
export type UncheckedBuildOutput = {
  folder: string;
  stdout: string;
  stderr: string;
};

/**
 * A tool folder and what URN Smith printed to stdout and stderr when it failed
 *
 * @intent Gives build-failure the output it reports
 * @see urn:urn-smith-tools:tool-build:definition:build-output
 */
export const BuildOutputSchema: v.GenericSchema<unknown, BuildOutput> = rt.define<BuildOutput>("urn:urn-smith-tools:tool-build:definition:build-output", rt.object({ folder: rt.string(), stdout: rt.string(), stderr: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folder", "stdout", "stderr"] }));

/**
 * A file that URN Smith writes, whether the tool folder has it, and whether its copy there is the same as what URN Smith writes
 *
 * @intent Gives build-differences the facts about one written file
 * @see urn:urn-smith-tools:tool-build:definition:written-file
 */
export type WrittenFileFields = {
  file: string;
  present: boolean;
  same: boolean;
};

/**
 * A file that URN Smith writes, whether the tool folder has it, and whether its copy there is the same as what URN Smith writes
 *
 * @intent Gives build-differences the facts about one written file
 * @see urn:urn-smith-tools:tool-build:definition:written-file
 */
export type WrittenFile = WrittenFileFields & v.Brand<"urn:urn-smith-tools:tool-build:definition:written-file">;

/** A file that URN Smith writes, whether the tool folder has it, and whether its copy there is the same as what URN Smith writes, before URN Smith checks it */
export type UncheckedWrittenFile = {
  file: string;
  present: boolean;
  same: boolean;
};

/**
 * A file that URN Smith writes, whether the tool folder has it, and whether its copy there is the same as what URN Smith writes
 *
 * @intent Gives build-differences the facts about one written file
 * @see urn:urn-smith-tools:tool-build:definition:written-file
 */
export const WrittenFileSchema: v.GenericSchema<unknown, WrittenFile> = rt.define<WrittenFile>("urn:urn-smith-tools:tool-build:definition:written-file", rt.object({ file: rt.string(), present: rt.boolean(), same: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["file", "present", "same"] }));

/**
 * The files that URN Smith writes, with their facts
 *
 * @intent Lists each file that build-differences compares
 * @see urn:urn-smith-tools:tool-build:definition:written-files
 */
export type WrittenFiles = WrittenFile[] & v.Brand<"urn:urn-smith-tools:tool-build:definition:written-files">;

/** The files that URN Smith writes, with their facts, before URN Smith checks it */
export type UncheckedWrittenFiles = UncheckedWrittenFile[] & Partial<v.Brand<"urn:urn-smith-tools:tool-build:definition:written-files">>;

/**
 * The files that URN Smith writes, with their facts
 *
 * @intent Lists each file that build-differences compares
 * @see urn:urn-smith-tools:tool-build:definition:written-files
 */
export const WrittenFilesSchema: v.GenericSchema<unknown, WrittenFiles> = rt.define<WrittenFiles>("urn:urn-smith-tools:tool-build:definition:written-files", rt.list(WrittenFileSchema));

/**
 * A tool folder, the files that URN Smith writes into it, and the names of the files it holds
 *
 * @intent Gives build-differences what it compares
 * @see urn:urn-smith-tools:tool-build:definition:difference-facts
 */
export type DifferenceFactsFields = {
  folder: string;
  written: WrittenFiles;
  files: Values;
};

/**
 * A tool folder, the files that URN Smith writes into it, and the names of the files it holds
 *
 * @intent Gives build-differences what it compares
 * @see urn:urn-smith-tools:tool-build:definition:difference-facts
 */
export type DifferenceFacts = DifferenceFactsFields & v.Brand<"urn:urn-smith-tools:tool-build:definition:difference-facts">;

/** A tool folder, the files that URN Smith writes into it, and the names of the files it holds, before URN Smith checks it */
export type UncheckedDifferenceFacts = {
  folder: string;
  written: UncheckedWrittenFiles;
  files: UncheckedValues;
};

/**
 * A tool folder, the files that URN Smith writes into it, and the names of the files it holds
 *
 * @intent Gives build-differences what it compares
 * @see urn:urn-smith-tools:tool-build:definition:difference-facts
 */
export const DifferenceFactsSchema: v.GenericSchema<unknown, DifferenceFacts> = rt.define<DifferenceFacts>("urn:urn-smith-tools:tool-build:definition:difference-facts", rt.object({ folder: rt.string(), written: WrittenFilesSchema, files: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folder", "written", "files"] }));

/**
 * A tool folder, the scratch copy that the type check ran in, and the type errors it found
 *
 * @intent Gives rebase-errors the errors whose paths it moves
 * @see urn:urn-smith-tools:tool-build:definition:type-error-facts
 */
export type TypeErrorFactsFields = {
  folder: string;
  copy: string;
  errors: Values;
};

/**
 * A tool folder, the scratch copy that the type check ran in, and the type errors it found
 *
 * @intent Gives rebase-errors the errors whose paths it moves
 * @see urn:urn-smith-tools:tool-build:definition:type-error-facts
 */
export type TypeErrorFacts = TypeErrorFactsFields & v.Brand<"urn:urn-smith-tools:tool-build:definition:type-error-facts">;

/** A tool folder, the scratch copy that the type check ran in, and the type errors it found, before URN Smith checks it */
export type UncheckedTypeErrorFacts = {
  folder: string;
  copy: string;
  errors: UncheckedValues;
};

/**
 * A tool folder, the scratch copy that the type check ran in, and the type errors it found
 *
 * @intent Gives rebase-errors the errors whose paths it moves
 * @see urn:urn-smith-tools:tool-build:definition:type-error-facts
 */
export const TypeErrorFactsSchema: v.GenericSchema<unknown, TypeErrorFacts> = rt.define<TypeErrorFacts>("urn:urn-smith-tools:tool-build:definition:type-error-facts", rt.object({ folder: rt.string(), copy: rt.string(), errors: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folder", "copy", "errors"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface ToolBuildImplementation {
  /**
   * The paths of the folders that hold a file whose name ends with .contract.yaml, in order
   *
   * @intent Finds each tool that URN Smith must match
   * @see urn:urn-smith-tools:tool-build:operation:tool-folders
   */
  toolFolders(input: ToolCandidatesFields): UncheckedValues;
  /**
   * The lines of stdout that are not wrote lines, or one line with what URN Smith printed to stderr
   *
   * @intent Tells the author why URN Smith failed for a tool
   * @see urn:urn-smith-tools:tool-build:operation:build-failure
   */
  buildFailure(input: BuildOutputFields): UncheckedValues;
  /**
   * Each written file that the tool folder lacks or holds with other text, and each generated file that URN Smith no longer writes, in order
   *
   * @intent Names each file of a tool that differs from what URN Smith writes
   * @see urn:urn-smith-tools:tool-build:operation:build-differences
   */
  buildDifferences(input: DifferenceFactsFields): UncheckedValues;
  /**
   * The path of each TypeScript file of a folder
   *
   * @intent Lists the files that the type check starts from
   * @see urn:urn-smith-tools:tool-build:operation:type-roots
   */
  typeRoots(input: FolderFilesFields): UncheckedValues;
  /**
   * The type errors, with each path in the scratch copy moved to the tool folder
   *
   * @intent Points each type error at the file in the tool folder
   * @see urn:urn-smith-tools:tool-build:operation:rebase-errors
   */
  rebaseErrors(input: TypeErrorFactsFields): UncheckedValues;
}

const toolFolders$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folders"] }))];

/**
 * The paths of the folders that hold a file whose name ends with .contract.yaml, in order
 *
 * @intent Finds each tool that URN Smith must match
 * @see urn:urn-smith-tools:tool-build:operation:tool-folders
 */
export function toolFolders(input: ToolCandidatesFields): Values {
  input = rt.received(ToolCandidatesSchema, input, "urn:urn-smith-tools:tool-build:operation:tool-folders", ...toolFolders$rules);
  return rt.returned(ValuesSchema, implementation.toolFolders(input), "urn:urn-smith-tools:tool-build:operation:tool-folders");
}

const buildFailure$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folder", "stdout", "stderr"] }))];

/**
 * The lines of stdout that are not wrote lines, or one line with what URN Smith printed to stderr
 *
 * @intent Tells the author why URN Smith failed for a tool
 * @see urn:urn-smith-tools:tool-build:operation:build-failure
 */
export function buildFailure(input: BuildOutputFields): Values {
  input = rt.received(BuildOutputSchema, input, "urn:urn-smith-tools:tool-build:operation:build-failure", ...buildFailure$rules);
  return rt.returned(ValuesSchema, implementation.buildFailure(input), "urn:urn-smith-tools:tool-build:operation:build-failure");
}

const buildDifferences$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folder", "written", "files"] }))];

/**
 * Each written file that the tool folder lacks or holds with other text, and each generated file that URN Smith no longer writes, in order
 *
 * @intent Names each file of a tool that differs from what URN Smith writes
 * @see urn:urn-smith-tools:tool-build:operation:build-differences
 */
export function buildDifferences(input: DifferenceFactsFields): Values {
  input = rt.received(DifferenceFactsSchema, input, "urn:urn-smith-tools:tool-build:operation:build-differences", ...buildDifferences$rules);
  return rt.returned(ValuesSchema, implementation.buildDifferences(input), "urn:urn-smith-tools:tool-build:operation:build-differences");
}

const typeRoots$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "files"] }))];

/**
 * The path of each TypeScript file of a folder
 *
 * @intent Lists the files that the type check starts from
 * @see urn:urn-smith-tools:tool-build:operation:type-roots
 */
export function typeRoots(input: FolderFilesFields): Values {
  input = rt.received(FolderFilesSchema, input, "urn:urn-smith-tools:tool-build:operation:type-roots", ...typeRoots$rules);
  return rt.returned(ValuesSchema, implementation.typeRoots(input), "urn:urn-smith-tools:tool-build:operation:type-roots");
}

const rebaseErrors$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folder", "copy", "errors"] }))];

/**
 * The type errors, with each path in the scratch copy moved to the tool folder
 *
 * @intent Points each type error at the file in the tool folder
 * @see urn:urn-smith-tools:tool-build:operation:rebase-errors
 */
export function rebaseErrors(input: TypeErrorFactsFields): Values {
  input = rt.received(TypeErrorFactsSchema, input, "urn:urn-smith-tools:tool-build:operation:rebase-errors", ...rebaseErrors$rules);
  return rt.returned(ValuesSchema, implementation.rebaseErrors(input), "urn:urn-smith-tools:tool-build:operation:rebase-errors");
}
