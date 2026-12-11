import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.gen.ts";
import { core as hand } from "./doctor.core.ts";

/**
 * A version as package.json pins it or as a tool prints it, such as 24.x or v24.21.0
 *
 * @intent Holds the text that a major version is read from
 * @see urn:urn-forge:doctor:definition:version
 */
export type Version = string & v.Brand<"urn:urn-forge:doctor:definition:version">;

/**
 * A version as package.json pins it or as a tool prints it, such as 24.x or v24.21.0
 *
 * @intent Holds the text that a major version is read from
 * @see urn:urn-forge:doctor:definition:version
 */
export const VersionSchema: v.GenericSchema<unknown, Version> = rt.define<Version>("urn:urn-forge:doctor:definition:version", rt.string());

/**
 * The major number of a version, or 0 when the version has none
 *
 * @intent Compares Node.js versions by their major number only
 * @see urn:urn-forge:doctor:definition:major
 */
export type Major = rt.Decimal & v.Brand<"urn:urn-forge:doctor:definition:major">;

/**
 * The major number of a version, or 0 when the version has none
 *
 * @intent Compares Node.js versions by their major number only
 * @see urn:urn-forge:doctor:definition:major
 */
export const MajorSchema: v.GenericSchema<unknown, Major> = rt.define<Major>("urn:urn-forge:doctor:definition:major", rt.decimal(), rt.ruleCheck(core.scaleRule, core.scaleCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.minimumRule, core.minimumCheck, { bound: rt.Decimal.of("0") }));

/**
 * What vale --version prints
 *
 * @intent Holds the text that names the installed Vale version
 * @see urn:urn-forge:doctor:definition:vale-output
 */
export type ValeOutput = string & v.Brand<"urn:urn-forge:doctor:definition:vale-output">;

/**
 * What vale --version prints
 *
 * @intent Holds the text that names the installed Vale version
 * @see urn:urn-forge:doctor:definition:vale-output
 */
export const ValeOutputSchema: v.GenericSchema<unknown, ValeOutput> = rt.define<ValeOutput>("urn:urn-forge:doctor:definition:vale-output", rt.string());

/**
 * One version to read
 *
 * @intent Gives has-major and major-of their one input
 * @see urn:urn-forge:doctor:definition:version-text
 */
export type VersionTextFields = {
  version: Version;
};

/**
 * One version to read
 *
 * @intent Gives has-major and major-of their one input
 * @see urn:urn-forge:doctor:definition:version-text
 */
export type VersionText = VersionTextFields & v.Brand<"urn:urn-forge:doctor:definition:version-text">;

/**
 * One version to read
 *
 * @intent Gives has-major and major-of their one input
 * @see urn:urn-forge:doctor:definition:version-text
 */
export const VersionTextSchema: v.GenericSchema<unknown, VersionText> = rt.define<VersionText>("urn:urn-forge:doctor:definition:version-text", rt.object({ version: VersionSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["version"] }));

/**
 * The output of vale --version
 *
 * @intent Gives vale-version-of its one input
 * @see urn:urn-forge:doctor:definition:vale-text
 */
export type ValeTextFields = {
  "vale-output": ValeOutput;
};

/**
 * The output of vale --version
 *
 * @intent Gives vale-version-of its one input
 * @see urn:urn-forge:doctor:definition:vale-text
 */
export type ValeText = ValeTextFields & v.Brand<"urn:urn-forge:doctor:definition:vale-text">;

/**
 * The output of vale --version
 *
 * @intent Gives vale-version-of its one input
 * @see urn:urn-forge:doctor:definition:vale-text
 */
export const ValeTextSchema: v.GenericSchema<unknown, ValeText> = rt.define<ValeText>("urn:urn-forge:doctor:definition:vale-text", rt.object({ "vale-output": ValeOutputSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["vale-output"] }));

/**
 * The Node.js range that package.json pins and the version that runs
 *
 * @intent Holds what the decision about Node.js reads
 * @see urn:urn-forge:doctor:definition:node-check
 */
export type NodeCheckFields = {
  "node-range": Version;
  "node-version": Version;
};

/**
 * The Node.js range that package.json pins and the version that runs
 *
 * @intent Holds what the decision about Node.js reads
 * @see urn:urn-forge:doctor:definition:node-check
 */
export type NodeCheck = NodeCheckFields & v.Brand<"urn:urn-forge:doctor:definition:node-check">;

/**
 * The Node.js range that package.json pins and the version that runs
 *
 * @intent Holds what the decision about Node.js reads
 * @see urn:urn-forge:doctor:definition:node-check
 */
export const NodeCheckSchema: v.GenericSchema<unknown, NodeCheck> = rt.define<NodeCheck>("urn:urn-forge:doctor:definition:node-check", rt.object({ "node-range": VersionSchema, "node-version": VersionSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["node-range", "node-version"] }));

/**
 * The Vale version that package.json pins and what vale --version prints
 *
 * @intent Holds what the decision about Vale reads
 * @see urn:urn-forge:doctor:definition:vale-check
 */
export type ValeCheckFields = {
  "vale-wanted": Version;
  "vale-output": ValeOutput;
};

/**
 * The Vale version that package.json pins and what vale --version prints
 *
 * @intent Holds what the decision about Vale reads
 * @see urn:urn-forge:doctor:definition:vale-check
 */
export type ValeCheck = ValeCheckFields & v.Brand<"urn:urn-forge:doctor:definition:vale-check">;

/**
 * The Vale version that package.json pins and what vale --version prints
 *
 * @intent Holds what the decision about Vale reads
 * @see urn:urn-forge:doctor:definition:vale-check
 */
export const ValeCheckSchema: v.GenericSchema<unknown, ValeCheck> = rt.define<ValeCheck>("urn:urn-forge:doctor:definition:vale-check", rt.object({ "vale-wanted": VersionSchema, "vale-output": ValeOutputSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["vale-wanted", "vale-output"] }));

export interface DoctorCore {
  /**
   * The digits at the start of the version, after any spaces and an optional v, or 0 when it has none
   *
   * @intent Compares Node.js versions by their major number only, as engines.node pins it
   * @see urn:urn-forge:doctor:operation:major-of
   */
  majorOf(input: VersionTextFields): Major;
  /**
   * The first run of three dot-separated numbers in the output, or an empty text when it has none
   *
   * @intent Reads the installed Vale version however the release labels it
   * @see urn:urn-forge:doctor:operation:vale-version-of
   */
  valeVersionOf(input: ValeTextFields): string;
}

/**
 * True when the version, after any spaces at its start, starts with digits after an optional v
 *
 * @intent Tells a version with a major number from a missing or unreadable one
 * @see urn:urn-forge:doctor:operation:has-major
 */
export function hasMajor(input: VersionTextFields): boolean {
  return core.matches({ text: input.version, regex: rt.cast(core.RegexSchema, "[ \\t\\n\\r]*v?[0-9]+(.|\\n|\\r)*", "urn:urn-forge:doctor:operation:has-major") });
}

/**
 * The digits at the start of the version, after any spaces and an optional v, or 0 when it has none
 *
 * @intent Compares Node.js versions by their major number only, as engines.node pins it
 * @see urn:urn-forge:doctor:operation:major-of
 */
export function majorOf(input: VersionTextFields): Major {
  return hand.majorOf(input);
}

/**
 * The first run of three dot-separated numbers in the output, or an empty text when it has none
 *
 * @intent Reads the installed Vale version however the release labels it
 * @see urn:urn-forge:doctor:operation:vale-version-of
 */
export function valeVersionOf(input: ValeTextFields): string {
  return hand.valeVersionOf(input);
}

/**
 * True when the version that runs has a major number, and it is the major number of the range
 *
 * @intent Lets Node.js pass only with the pinned major version
 * @see urn:urn-forge:doctor:operation:node-ok
 */
export function nodeOk(input: NodeCheckFields): boolean {
  return core.and({ left: hasMajor({ version: input["node-version"] }), right: core.equals<rt.Decimal>({ left: majorOf({ version: input["node-range"] }), right: majorOf({ version: input["node-version"] }) }) });
}

/**
 * True when the Vale version in the output is the pinned version
 *
 * @intent Lets Vale pass only at the pinned version, so a Vale with other rules never passes the prose check
 * @see urn:urn-forge:doctor:operation:vale-ok
 */
export function valeOk(input: ValeCheckFields): boolean {
  return core.equals<string>({ left: valeVersionOf({ "vale-output": input["vale-output"] }), right: input["vale-wanted"] });
}
