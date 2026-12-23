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
export const MajorSchema: v.GenericSchema<unknown, Major> = rt.define<Major>("urn:urn-smith-tools:doctor:definition:major", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck, { bound: rt.Decimal.of("0") }));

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
export const VersionTextSchema: v.GenericSchema<unknown, VersionText> = rt.define<VersionText>("urn:urn-smith-tools:doctor:definition:version-text", rt.object({ version: VersionSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["version"] }));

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
export const ValeTextSchema: v.GenericSchema<unknown, ValeText> = rt.define<ValeText>("urn:urn-smith-tools:doctor:definition:vale-text", rt.object({ "vale-output": ValeOutputSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["vale-output"] }));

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
export const NodeCheckSchema: v.GenericSchema<unknown, NodeCheck> = rt.define<NodeCheck>("urn:urn-smith-tools:doctor:definition:node-check", rt.object({ "node-range": VersionSchema, "node-version": VersionSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["node-range", "node-version"] }));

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
export const ValeCheckSchema: v.GenericSchema<unknown, ValeCheck> = rt.define<ValeCheck>("urn:urn-smith-tools:doctor:definition:vale-check", rt.object({ "vale-wanted": VersionSchema, "vale-output": ValeOutputSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck, { properties: ["vale-wanted", "vale-output"] }));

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
}

/**
 * True when the version, after any spaces at its start, starts with digits after an optional v
 *
 * @intent Tells a version with a major number from a missing or unreadable one
 * @see urn:urn-smith-tools:doctor:operation:has-major
 */
export function hasMajor(input: VersionTextFields): boolean {
  return implementation.hasMajor(input);
}

/**
 * The digits at the start of the version, after any spaces and an optional v, or 0 when it has none
 *
 * @intent Compares Node.js versions by their major number only, as engines.node pins it
 * @see urn:urn-smith-tools:doctor:operation:major-of
 */
export function majorOf(input: VersionTextFields): Major {
  return implementation.majorOf(input);
}

/**
 * The first run of three dot-separated numbers in the output, or an empty text when it has none
 *
 * @intent Reads the installed Vale version however the release labels it
 * @see urn:urn-smith-tools:doctor:operation:vale-version-of
 */
export function valeVersionOf(input: ValeTextFields): string {
  return implementation.valeVersionOf(input);
}

/**
 * True when the version that runs has a major number, and it is the major number of the range
 *
 * @intent Lets Node.js pass only with the pinned major version
 * @see urn:urn-smith-tools:doctor:operation:node-ok
 */
export function nodeOk(input: NodeCheckFields): boolean {
  return implementation.nodeOk(input);
}

/**
 * True when the Vale version in the output is the pinned version
 *
 * @intent Lets Vale pass only at the pinned version, so a Vale with other rules never passes the prose check
 * @see urn:urn-smith-tools:doctor:operation:vale-ok
 */
export function valeOk(input: ValeCheckFields): boolean {
  return implementation.valeOk(input);
}
