import type { LinterFileName, LinterSource } from "./linter.gen.ts";

/**
 * Returns true when the last part of the file name has .gen. or _gen. after at least one other character, and false otherwise.
 *
 * @domainIntent Uses the same marker as the build, so the linter skips exactly the files the build may write.
 * @see urn:domain:urnforge:linter:derivation:has-gen-marker
 */
export type HasGenMarker = (fileName: LinterFileName) => boolean;

/**
 * Returns the line and column, each counted from 1, where each comment of the TypeScript source starts, except a shebang, in the order of the source.
 *
 * @domainIntent Finds every comment that the agent must remove, and never mistakes a string or a regular expression for one.
 * @see urn:domain:urnforge:linter:derivation:find-comments
 */
export type FindComments = (source: LinterSource) => readonly unknown[];
