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

/** A version as package.json pins it or as a tool prints it, such as 24.x or v24.21.0, before URN Smith checks it */
export type UncheckedVersion = string & Partial<v.Brand<"urn:urn-smith-tools:doctor:definition:version">>;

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

/** The major number of a version, or 0 when the version has none, before URN Smith checks it */
export type UncheckedMajor = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:doctor:definition:major">>;

/**
 * The major number of a version, or 0 when the version has none
 *
 * @intent Compares Node.js versions by their major number only
 * @see urn:urn-smith-tools:doctor:definition:major
 */
export const MajorSchema: v.GenericSchema<unknown, Major> = rt.define<Major>("urn:urn-smith-tools:doctor:definition:major", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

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

/** One version to read, before URN Smith checks it */
export type UncheckedVersionText = {
  version: UncheckedVersion;
};

/**
 * One version to read
 *
 * @intent Gives has-major and major-of their one input
 * @see urn:urn-smith-tools:doctor:definition:version-text
 */
export const VersionTextSchema: v.GenericSchema<unknown, VersionText> = rt.define<VersionText>("urn:urn-smith-tools:doctor:definition:version-text", rt.object({ version: VersionSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["version"] }));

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

/** The Node.js range that package.json pins and the version that runs, before URN Smith checks it */
export type UncheckedNodeCheck = {
  "node-range": UncheckedVersion;
  "node-version": UncheckedVersion;
};

/**
 * The Node.js range that package.json pins and the version that runs
 *
 * @intent Holds what the decision about Node.js reads
 * @see urn:urn-smith-tools:doctor:definition:node-check
 */
export const NodeCheckSchema: v.GenericSchema<unknown, NodeCheck> = rt.define<NodeCheck>("urn:urn-smith-tools:doctor:definition:node-check", rt.object({ "node-range": VersionSchema, "node-version": VersionSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["node-range", "node-version"] }));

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

/** The result of one check, with the name of the tool or file, whether it passed, whether the repository needs it, what the check found, and the fix when there is one, before URN Smith checks it */
export type UncheckedCheckResult = {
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
export const CheckResultSchema: v.GenericSchema<unknown, CheckResult> = rt.define<CheckResult>("urn:urn-smith-tools:doctor:definition:check-result", rt.object({ name: rt.string(), ok: rt.boolean(), required: rt.boolean(), detail: rt.string(), fix: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name", "ok", "required", "detail"] }));

/**
 * The results of all checks, in the order of the checks
 *
 * @intent Holds what decides if the doctor fails
 * @see urn:urn-smith-tools:doctor:definition:check-results
 */
export type CheckResults = CheckResult[] & v.Brand<"urn:urn-smith-tools:doctor:definition:check-results">;

/** The results of all checks, in the order of the checks, before URN Smith checks it */
export type UncheckedCheckResults = UncheckedCheckResult[] & Partial<v.Brand<"urn:urn-smith-tools:doctor:definition:check-results">>;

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

/** Whether the doctor runs in CI, and whether the GitHub CLI is signed in, before URN Smith checks it */
export type UncheckedGithubFacts = {
  "in-ci": boolean;
  "signed-in": boolean;
};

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

/** Whether a settings file is not there, is not valid JSON, or was read, before URN Smith checks it */
export type UncheckedFileState = string & Partial<v.Brand<"urn:urn-smith-tools:doctor:definition:file-state">>;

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

/** The names of the settings of a file whose value is a text, before URN Smith checks it */
export type UncheckedSettingNames = string[] & Partial<v.Brand<"urn:urn-smith-tools:doctor:definition:setting-names">>;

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

/** The folder of a docs site, the state of its vercel.json file, and the settings that the file sets, before URN Smith checks it */
export type UncheckedVercelFacts = {
  site: string;
  state: UncheckedFileState;
  settings: UncheckedSettingNames;
};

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

/** The results of all checks, before URN Smith checks it */
export type UncheckedResultsText = {
  results: UncheckedCheckResults;
};

/**
 * The results of all checks
 *
 * @intent Gives fails its one input
 * @see urn:urn-smith-tools:doctor:definition:results-text
 */
export const ResultsTextSchema: v.GenericSchema<unknown, ResultsText> = rt.define<ResultsText>("urn:urn-smith-tools:doctor:definition:results-text", rt.object({ results: CheckResultsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["results"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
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
  majorOf(input: VersionTextFields): UncheckedMajor;
  /**
   * True when the version that runs has a major number, and it is the major number of the range
   *
   * @intent Lets Node.js pass only with the pinned major version
   * @see urn:urn-smith-tools:doctor:operation:node-ok
   */
  nodeOk(input: NodeCheckFields): boolean;
  /**
   * A result that passes in CI or when the GitHub CLI is signed in, and that is never required
   *
   * @intent Warns about a GitHub CLI that cannot open pull requests, and never fails the doctor for it
   * @see urn:urn-smith-tools:doctor:operation:check-github
   */
  checkGithub(input: GithubFactsFields): UncheckedCheckResult;
  /**
   * A required result that passes when the vercel.json file of the site sets framework, installCommand, outputDirectory and ignoreCommand, and that names each one that it does not set
   *
   * @intent Finds a site that Vercel would build with the wrong settings
   * @see urn:urn-smith-tools:doctor:operation:check-vercel
   */
  checkVercel(input: VercelFactsFields): UncheckedCheckResult;
  /**
   * True when a required check did not pass
   *
   * @intent Lets a warning through, and stops on a missing tool or setting
   * @see urn:urn-smith-tools:doctor:operation:fails
   */
  fails(input: ResultsTextFields): boolean;
}

const hasMajor$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["version"] }))];

/**
 * True when the version, after any spaces at its start, starts with digits after an optional v
 *
 * @intent Tells a version with a major number from a missing or unreadable one
 * @see urn:urn-smith-tools:doctor:operation:has-major
 */
export function hasMajor(input: VersionTextFields): boolean {
  input = rt.received(VersionTextSchema, input, "urn:urn-smith-tools:doctor:operation:has-major", ...hasMajor$rules);
  return rt.returned(rt.boolean(), implementation.hasMajor(input), "urn:urn-smith-tools:doctor:operation:has-major");
}

const majorOf$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["version"] }))];

/**
 * The digits at the start of the version, after any spaces and an optional v, or 0 when it has none
 *
 * @intent Compares Node.js versions by their major number only, as engines.node pins it
 * @see urn:urn-smith-tools:doctor:operation:major-of
 */
export function majorOf(input: VersionTextFields): Major {
  input = rt.received(VersionTextSchema, input, "urn:urn-smith-tools:doctor:operation:major-of", ...majorOf$rules);
  return rt.returned(MajorSchema, implementation.majorOf(input), "urn:urn-smith-tools:doctor:operation:major-of");
}

const nodeOk$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["node-range", "node-version"] }))];

/**
 * True when the version that runs has a major number, and it is the major number of the range
 *
 * @intent Lets Node.js pass only with the pinned major version
 * @see urn:urn-smith-tools:doctor:operation:node-ok
 */
export function nodeOk(input: NodeCheckFields): boolean {
  input = rt.received(NodeCheckSchema, input, "urn:urn-smith-tools:doctor:operation:node-ok", ...nodeOk$rules);
  return rt.returned(rt.boolean(), implementation.nodeOk(input), "urn:urn-smith-tools:doctor:operation:node-ok");
}

const checkGithub$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["in-ci", "signed-in"] }))];

/**
 * A result that passes in CI or when the GitHub CLI is signed in, and that is never required
 *
 * @intent Warns about a GitHub CLI that cannot open pull requests, and never fails the doctor for it
 * @see urn:urn-smith-tools:doctor:operation:check-github
 */
export function checkGithub(input: GithubFactsFields): CheckResult {
  input = rt.received(GithubFactsSchema, input, "urn:urn-smith-tools:doctor:operation:check-github", ...checkGithub$rules);
  return rt.returned(CheckResultSchema, implementation.checkGithub(input), "urn:urn-smith-tools:doctor:operation:check-github");
}

const checkVercel$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["site", "state", "settings"] }))];

/**
 * A required result that passes when the vercel.json file of the site sets framework, installCommand, outputDirectory and ignoreCommand, and that names each one that it does not set
 *
 * @intent Finds a site that Vercel would build with the wrong settings
 * @see urn:urn-smith-tools:doctor:operation:check-vercel
 */
export function checkVercel(input: VercelFactsFields): CheckResult {
  input = rt.received(VercelFactsSchema, input, "urn:urn-smith-tools:doctor:operation:check-vercel", ...checkVercel$rules);
  return rt.returned(CheckResultSchema, implementation.checkVercel(input), "urn:urn-smith-tools:doctor:operation:check-vercel");
}

const fails$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["results"] }))];

/**
 * True when a required check did not pass
 *
 * @intent Lets a warning through, and stops on a missing tool or setting
 * @see urn:urn-smith-tools:doctor:operation:fails
 */
export function fails(input: ResultsTextFields): boolean {
  input = rt.received(ResultsTextSchema, input, "urn:urn-smith-tools:doctor:operation:fails", ...fails$rules);
  return rt.returned(rt.boolean(), implementation.fails(input), "urn:urn-smith-tools:doctor:operation:fails");
}
