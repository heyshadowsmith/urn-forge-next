import type { LinterFileName, LinterLanguage, LinterSource } from "./linter.gen.ts";

/**
 * Returns yaml when the file name ends with .yml or .yaml, and typescript otherwise.
 *
 * @domainIntent Picks the parser that reads the file the way its tools read it.
 * @see urn:domain:urnforge:linter:derivation:language-of
 */
export type LanguageOf = (fileName: LinterFileName) => string;

/**
 * Returns true when the last part of the file name has .gen. or _gen. after at least one other character, and false otherwise.
 *
 * @domainIntent Uses the same marker as the build, so the linter skips exactly the files the build may write.
 * @see urn:domain:urnforge:linter:derivation:has-gen-marker
 */
export type HasGenMarker = (fileName: LinterFileName) => boolean;

/**
 * Returns the line and column, each counted from 1, and the start and end offsets of each comment of the source in its language, except a shebang, in the order of the source.
 *
 * @domainIntent Finds every comment that the agent must remove, gives a fix its exact text, and never mistakes a string, a regular expression or a block scalar for one.
 * @see urn:domain:urnforge:linter:derivation:find-comments
 */
export type FindComments = (source: LinterSource, language: LinterLanguage) => readonly unknown[];
