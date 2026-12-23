import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./doctor.implementation.ts";

/**
 * A version as package.json pins it or as a tool prints it, such as 24.x or v24.21.0
 *
 * @intent Holds the text that a major version is read from
 * @see urn:urn-smith-tools:doctor:definition:version
 */
export type Version = string & v.Brand<"urn:urn-smith-tools:doctor:definition:version">;

/**
 * A version as package.json pins it or as a tool prints it, such as 24.x or v24.21.0
 *
 * @intent Holds the text that a major version is read from
 * @see urn:urn-smith-tools:doctor:definition:version
 */
export const VersionSchema: v.GenericSchema<unknown, Version> = rt.define<Version>("urn:urn-smith-tools:doctor:definition:version", rt.string());

/**
 * The major number of a version, or 0 when the version has none
 *
 * @intent Compares Node.js versions by their major number only
 * @see urn:urn-smith-tools:doctor:definition:major
 */
export type Major = rt.Decimal & v.Brand<"urn:urn-smith-tools:doctor:definition:major">;

/**
 * The major number of a version, or 0 when the version has none
 *
 * @intent Compares Node.js versions by their major number only
 * @see urn:urn-smith-tools:doctor:definition:major
 */
export const MajorSchema: v.GenericSchema<unknown, Major> = rt.define<Major>("urn:urn-smith-tools:doctor:definition:major", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * What vale --version prints
 *
 * @intent Holds the text that names the installed Vale version
 * @see urn:urn-smith-tools:doctor:definition:vale-output
 */
export type ValeOutput = string & v.Brand<"urn:urn-smith-tools:doctor:definition:vale-output">;

/**
 * What vale --version prints
 *
 * @intent Holds the text that names the installed Vale version
 * @see urn:urn-smith-tools:doctor:definition:vale-output
 */
export const ValeOutputSchema: v.GenericSchema<unknown, ValeOutput> = rt.define<ValeOutput>("urn:urn-smith-tools:doctor:definition:vale-output", rt.string());

/**
 * One version to read
 *
 * @intent Gives has-major and major-of their one input
 * @see urn:urn-smith-tools:doctor:definition:version-text
 */
export type VersionTextFields = {
  version: Version;
};

/**
 * One version to read
 *
 * @intent Gives has-major and major-of their one input
 * @see urn:urn-smith-tools:doctor:definition:version-text
 */
export type VersionText = VersionTextFields & v.Brand<"urn:urn-smith-tools:doctor:definition:version-text">;

/**
 * One version to read
 *
 * @intent Gives has-major and major-of their one input
 * @see urn:urn-smith-tools:doctor:definition:version-text
 */
export const VersionTextSchema: v.GenericSchema<unknown, VersionText> = rt.define<VersionText>("urn:urn-smith-tools:doctor:definition:version-text", rt.object({ version: VersionSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["version"] }));

/**
 * The output of vale --version
 *
 * @intent Gives vale-version-of its one input
 * @see urn:urn-smith-tools:doctor:definition:vale-text
 */
export type ValeTextFields = {
  "vale-output": ValeOutput;
};

/**
 * The output of vale --version
 *
 * @intent Gives vale-version-of its one input
 * @see urn:urn-smith-tools:doctor:definition:vale-text
 */
export type ValeText = ValeTextFields & v.Brand<"urn:urn-smith-tools:doctor:definition:vale-text">;

/**
 * The output of vale --version
 *
 * @intent Gives vale-version-of its one input
 * @see urn:urn-smith-tools:doctor:definition:vale-text
 */
export const ValeTextSchema: v.GenericSchema<unknown, ValeText> = rt.define<ValeText>("urn:urn-smith-tools:doctor:definition:vale-text", rt.object({ "vale-output": ValeOutputSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["vale-output"] }));

/**
 * The Node.js range that package.json pins and the version that runs
 *
 * @intent Holds what the decision about Node.js reads
 * @see urn:urn-smith-tools:doctor:definition:node-check
 */
export type NodeCheckFields = {
  "node-range": Version;
  "node-version": Version;
};

/**
 * The Node.js range that package.json pins and the version that runs
 *
 * @intent Holds what the decision about Node.js reads
 * @see urn:urn-smith-tools:doctor:definition:node-check
 */
export type NodeCheck = NodeCheckFields & v.Brand<"urn:urn-smith-tools:doctor:definition:node-check">;

/**
 * The Node.js range that package.json pins and the version that runs
 *
 * @intent Holds what the decision about Node.js reads
 * @see urn:urn-smith-tools:doctor:definition:node-check
 */
export const NodeCheckSchema: v.GenericSchema<unknown, NodeCheck> = rt.define<NodeCheck>("urn:urn-smith-tools:doctor:definition:node-check", rt.object({ "node-range": VersionSchema, "node-version": VersionSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["node-range", "node-version"] }));

/**
 * The Vale version that package.json pins and what vale --version prints
 *
 * @intent Holds what the decision about Vale reads
 * @see urn:urn-smith-tools:doctor:definition:vale-check
 */
export type ValeCheckFields = {
  "vale-wanted": Version;
  "vale-output": ValeOutput;
};

/**
 * The Vale version that package.json pins and what vale --version prints
 *
 * @intent Holds what the decision about Vale reads
 * @see urn:urn-smith-tools:doctor:definition:vale-check
 */
export type ValeCheck = ValeCheckFields & v.Brand<"urn:urn-smith-tools:doctor:definition:vale-check">;

/**
 * The Vale version that package.json pins and what vale --version prints
 *
 * @intent Holds what the decision about Vale reads
 * @see urn:urn-smith-tools:doctor:definition:vale-check
 */
export const ValeCheckSchema: v.GenericSchema<unknown, ValeCheck> = rt.define<ValeCheck>("urn:urn-smith-tools:doctor:definition:vale-check", rt.object({ "vale-wanted": VersionSchema, "vale-output": ValeOutputSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["vale-wanted", "vale-output"] }));

/**
 * The result of one check, with the name of the tool or file, whether it passed, whether the repository needs it, what the check found, and the fix when there is one
 *
 * @intent Tells a person or an agent what to install or to correct
 * @see urn:urn-smith-tools:doctor:definition:check-result
 */
export type CheckResultFields = {
  name: string;
  ok: boolean;
  required: boolean;
  detail: string;
  fix?: string;
};

/**
 * The result of one check, with the name of the tool or file, whether it passed, whether the repository needs it, what the check found, and the fix when there is one
 *
 * @intent Tells a person or an agent what to install or to correct
 * @see urn:urn-smith-tools:doctor:definition:check-result
 */
export type CheckResult = CheckResultFields & v.Brand<"urn:urn-smith-tools:doctor:definition:check-result">;

/**
 * The result of one check, with the name of the tool or file, whether it passed, whether the repository needs it, what the check found, and the fix when there is one
 *
 * @intent Tells a person or an agent what to install or to correct
 * @see urn:urn-smith-tools:doctor:definition:check-result
 */
export const CheckResultSchema: v.GenericSchema<unknown, CheckResult> = rt.define<CheckResult>("urn:urn-smith-tools:doctor:definition:check-result", rt.object({ name: rt.string(), ok: rt.boolean(), required: rt.boolean(), detail: rt.string(), fix: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name", "ok", "required", "detail"] }));

/**
 * The results of all checks, in the order of the checks
 *
 * @intent Holds what decides if the doctor fails
 * @see urn:urn-smith-tools:doctor:definition:check-results
 */
export type CheckResults = CheckResult[] & v.Brand<"urn:urn-smith-tools:doctor:definition:check-results">;

/**
 * The results of all checks, in the order of the checks
 *
 * @intent Holds what decides if the doctor fails
 * @see urn:urn-smith-tools:doctor:definition:check-results
 */
export const CheckResultsSchema: v.GenericSchema<unknown, CheckResults> = rt.define<CheckResults>("urn:urn-smith-tools:doctor:definition:check-results", rt.list(CheckResultSchema));

/**
 * Whether the doctor runs in CI, and whether the GitHub CLI is signed in
 *
 * @intent Holds what the check of the GitHub CLI reads
 * @see urn:urn-smith-tools:doctor:definition:github-facts
 */
export type GithubFactsFields = {
  "in-ci": boolean;
  "signed-in": boolean;
};

/**
 * Whether the doctor runs in CI, and whether the GitHub CLI is signed in
 *
 * @intent Holds what the check of the GitHub CLI reads
 * @see urn:urn-smith-tools:doctor:definition:github-facts
 */
export type GithubFacts = GithubFactsFields & v.Brand<"urn:urn-smith-tools:doctor:definition:github-facts">;

/**
 * Whether the doctor runs in CI, and whether the GitHub CLI is signed in
 *
 * @intent Holds what the check of the GitHub CLI reads
 * @see urn:urn-smith-tools:doctor:definition:github-facts
 */
export const GithubFactsSchema: v.GenericSchema<unknown, GithubFacts> = rt.define<GithubFacts>("urn:urn-smith-tools:doctor:definition:github-facts", rt.object({ "in-ci": rt.boolean(), "signed-in": rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["in-ci", "signed-in"] }));

/**
 * Whether a settings file is not there, is not valid JSON, or was read
 *
 * @intent Separates the three ways that the check of a settings file goes
 * @see urn:urn-smith-tools:doctor:definition:file-state
 */
export type FileState = string & v.Brand<"urn:urn-smith-tools:doctor:definition:file-state">;

/**
 * Whether a settings file is not there, is not valid JSON, or was read
 *
 * @intent Separates the three ways that the check of a settings file goes
 * @see urn:urn-smith-tools:doctor:definition:file-state
 */
export const FileStateSchema: v.GenericSchema<unknown, FileState> = rt.define<FileState>("urn:urn-smith-tools:doctor:definition:file-state", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["missing", "broken", "read"] }));

/**
 * The names of the settings of a file whose value is a text
 *
 * @intent Lets a check find the settings that are not there
 * @see urn:urn-smith-tools:doctor:definition:setting-names
 */
export type SettingNames = string[] & v.Brand<"urn:urn-smith-tools:doctor:definition:setting-names">;

/**
 * The names of the settings of a file whose value is a text
 *
 * @intent Lets a check find the settings that are not there
 * @see urn:urn-smith-tools:doctor:definition:setting-names
 */
export const SettingNamesSchema: v.GenericSchema<unknown, SettingNames> = rt.define<SettingNames>("urn:urn-smith-tools:doctor:definition:setting-names", rt.list(rt.string()));

/**
 * The folder of a docs site, the state of its vercel.json file, and the settings that the file sets
 *
 * @intent Holds what the check of the Vercel settings reads
 * @see urn:urn-smith-tools:doctor:definition:vercel-facts
 */
export type VercelFactsFields = {
  site: string;
  state: FileState;
  settings: SettingNames;
};

/**
 * The folder of a docs site, the state of its vercel.json file, and the settings that the file sets
 *
 * @intent Holds what the check of the Vercel settings reads
 * @see urn:urn-smith-tools:doctor:definition:vercel-facts
 */
export type VercelFacts = VercelFactsFields & v.Brand<"urn:urn-smith-tools:doctor:definition:vercel-facts">;

/**
 * The folder of a docs site, the state of its vercel.json file, and the settings that the file sets
 *
 * @intent Holds what the check of the Vercel settings reads
 * @see urn:urn-smith-tools:doctor:definition:vercel-facts
 */
export const VercelFactsSchema: v.GenericSchema<unknown, VercelFacts> = rt.define<VercelFacts>("urn:urn-smith-tools:doctor:definition:vercel-facts", rt.object({ site: rt.string(), state: FileStateSchema, settings: SettingNamesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["site", "state", "settings"] }));

/**
 * The results of all checks
 *
 * @intent Gives fails its one input
 * @see urn:urn-smith-tools:doctor:definition:results-text
 */
export type ResultsTextFields = {
  results: CheckResults;
};

/**
 * The results of all checks
 *
 * @intent Gives fails its one input
 * @see urn:urn-smith-tools:doctor:definition:results-text
 */
export type ResultsText = ResultsTextFields & v.Brand<"urn:urn-smith-tools:doctor:definition:results-text">;

/**
 * The results of all checks
 *
 * @intent Gives fails its one input
 * @see urn:urn-smith-tools:doctor:definition:results-text
 */
export const ResultsTextSchema: v.GenericSchema<unknown, ResultsText> = rt.define<ResultsText>("urn:urn-smith-tools:doctor:definition:results-text", rt.object({ results: CheckResultsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["results"] }));

export interface DoctorImplementation {
  /**
   * True when the version, after any spaces at its start, starts with digits after an optional v
   *
   * @intent Tells a version with a major number from a missing or unreadable one
   * @see urn:urn-smith-tools:doctor:operation:has-major
   */
  hasMajor(input: VersionTextFields): boolean;
  /**
   * The digits at the start of the version, after any spaces and an optional v, or 0 when it has none
   *
   * @intent Compares Node.js versions by their major number only, as engines.node pins it
   * @see urn:urn-smith-tools:doctor:operation:major-of
   */
  majorOf(input: VersionTextFields): Major;
  /**
   * The first run of three dot-separated numbers in the output, or an empty text when it has none
   *
   * @intent Reads the installed Vale version however the release labels it
   * @see urn:urn-smith-tools:doctor:operation:vale-version-of
   */
  valeVersionOf(input: ValeTextFields): string;
  /**
   * True when the version that runs has a major number, and it is the major number of the range
   *
   * @intent Lets Node.js pass only with the pinned major version
   * @see urn:urn-smith-tools:doctor:operation:node-ok
   */
  nodeOk(input: NodeCheckFields): boolean;
  /**
   * True when the Vale version in the output is the pinned version
   *
   * @intent Lets Vale pass only at the pinned version, so a Vale with other rules never passes the prose check
   * @see urn:urn-smith-tools:doctor:operation:vale-ok
   */
  valeOk(input: ValeCheckFields): boolean;
  /**
   * A result that passes in CI or when the GitHub CLI is signed in, and that is never required
   *
   * @intent Warns about a GitHub CLI that cannot open pull requests, and never fails the doctor for it
   * @see urn:urn-smith-tools:doctor:operation:check-github
   */
  checkGithub(input: GithubFactsFields): CheckResult;
  /**
   * A required result that passes when the vercel.json file of the site sets framework, installCommand, outputDirectory and ignoreCommand, and that names each one that it does not set
   *
   * @intent Finds a site that Vercel would build with the wrong settings
   * @see urn:urn-smith-tools:doctor:operation:check-vercel
   */
  checkVercel(input: VercelFactsFields): CheckResult;
  /**
   * True when a required check did not pass
   *
   * @intent Lets a warning through, and stops on a missing tool or setting
   * @see urn:urn-smith-tools:doctor:operation:fails
   */
  fails(input: ResultsTextFields): boolean;
}

/**
 * True when the version, after any spaces at its start, starts with digits after an optional v
 *
 * @intent Tells a version with a major number from a missing or unreadable one
 * @see urn:urn-smith-tools:doctor:operation:has-major
 */
export function hasMajor(input: VersionTextFields): boolean {
  input = rt.frozen(rt.parseOrFail(VersionTextSchema, input, "urn:urn-smith-tools:doctor:operation:has-major"));
  return rt.parseOrFail(rt.boolean(), implementation.hasMajor(input), "urn:urn-smith-tools:doctor:operation:has-major");
}

/**
 * The digits at the start of the version, after any spaces and an optional v, or 0 when it has none
 *
 * @intent Compares Node.js versions by their major number only, as engines.node pins it
 * @see urn:urn-smith-tools:doctor:operation:major-of
 */
export function majorOf(input: VersionTextFields): Major {
  input = rt.frozen(rt.parseOrFail(VersionTextSchema, input, "urn:urn-smith-tools:doctor:operation:major-of"));
  return rt.parseOrFail(MajorSchema, implementation.majorOf(input), "urn:urn-smith-tools:doctor:operation:major-of");
}

/**
 * The first run of three dot-separated numbers in the output, or an empty text when it has none
 *
 * @intent Reads the installed Vale version however the release labels it
 * @see urn:urn-smith-tools:doctor:operation:vale-version-of
 */
export function valeVersionOf(input: ValeTextFields): string {
  input = rt.frozen(rt.parseOrFail(ValeTextSchema, input, "urn:urn-smith-tools:doctor:operation:vale-version-of"));
  return rt.parseOrFail(rt.string(), implementation.valeVersionOf(input), "urn:urn-smith-tools:doctor:operation:vale-version-of");
}

/**
 * True when the version that runs has a major number, and it is the major number of the range
 *
 * @intent Lets Node.js pass only with the pinned major version
 * @see urn:urn-smith-tools:doctor:operation:node-ok
 */
export function nodeOk(input: NodeCheckFields): boolean {
  input = rt.frozen(rt.parseOrFail(NodeCheckSchema, input, "urn:urn-smith-tools:doctor:operation:node-ok"));
  return rt.parseOrFail(rt.boolean(), implementation.nodeOk(input), "urn:urn-smith-tools:doctor:operation:node-ok");
}

/**
 * True when the Vale version in the output is the pinned version
 *
 * @intent Lets Vale pass only at the pinned version, so a Vale with other rules never passes the prose check
 * @see urn:urn-smith-tools:doctor:operation:vale-ok
 */
export function valeOk(input: ValeCheckFields): boolean {
  input = rt.frozen(rt.parseOrFail(ValeCheckSchema, input, "urn:urn-smith-tools:doctor:operation:vale-ok"));
  return rt.parseOrFail(rt.boolean(), implementation.valeOk(input), "urn:urn-smith-tools:doctor:operation:vale-ok");
}

/**
 * A result that passes in CI or when the GitHub CLI is signed in, and that is never required
 *
 * @intent Warns about a GitHub CLI that cannot open pull requests, and never fails the doctor for it
 * @see urn:urn-smith-tools:doctor:operation:check-github
 */
export function checkGithub(input: GithubFactsFields): CheckResult {
  input = rt.frozen(rt.parseOrFail(GithubFactsSchema, input, "urn:urn-smith-tools:doctor:operation:check-github"));
  return rt.parseOrFail(CheckResultSchema, implementation.checkGithub(input), "urn:urn-smith-tools:doctor:operation:check-github");
}

/**
 * A required result that passes when the vercel.json file of the site sets framework, installCommand, outputDirectory and ignoreCommand, and that names each one that it does not set
 *
 * @intent Finds a site that Vercel would build with the wrong settings
 * @see urn:urn-smith-tools:doctor:operation:check-vercel
 */
export function checkVercel(input: VercelFactsFields): CheckResult {
  input = rt.frozen(rt.parseOrFail(VercelFactsSchema, input, "urn:urn-smith-tools:doctor:operation:check-vercel"));
  return rt.parseOrFail(CheckResultSchema, implementation.checkVercel(input), "urn:urn-smith-tools:doctor:operation:check-vercel");
}

/**
 * True when a required check did not pass
 *
 * @intent Lets a warning through, and stops on a missing tool or setting
 * @see urn:urn-smith-tools:doctor:operation:fails
 */
export function fails(input: ResultsTextFields): boolean {
  input = rt.frozen(rt.parseOrFail(ResultsTextSchema, input, "urn:urn-smith-tools:doctor:operation:fails"));
  return rt.parseOrFail(rt.boolean(), implementation.fails(input), "urn:urn-smith-tools:doctor:operation:fails");
}
