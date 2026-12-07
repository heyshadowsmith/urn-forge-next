import type { DoctorValeOutput } from "./doctor.gen.ts";

/**
 * Returns true when the version, without spaces around it, starts with digits after an optional v.
 *
 * @domainIntent Tells a version with a major number from a missing or unreadable one.
 * @see urn:domain:urnforge:doctor:derivation:has-major
 */
export type HasMajor = (version: string) => boolean;

/**
 * Returns the digits at the start of the version, after an optional v and without spaces around it, or 0 when it has none.
 *
 * @domainIntent Compares Node.js versions by their major number only, as engines.node pins it.
 * @see urn:domain:urnforge:doctor:derivation:major-of
 */
export type MajorOf = (version: string) => bigint;

/**
 * Returns the first run of three dot-separated numbers in the output, or an empty string when it has none.
 *
 * @domainIntent Reads the installed Vale version however the release labels it.
 * @see urn:domain:urnforge:doctor:derivation:vale-version-of
 */
export type ValeVersionOf = (valeOutput: DoctorValeOutput) => string;
