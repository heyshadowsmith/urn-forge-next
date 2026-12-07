import type { ParserFileName } from "./parser.gen.ts";

/**
 * Returns yaml when the file name ends in .domain-contract.yaml, json when it ends in .domain-contract.json, and the empty string otherwise.
 *
 * @domainIntent Chooses the parser from the file name alone, never from the content.
 * @see urn:domain:urnforge:parser:derivation:detect-format
 */
export type DetectFormat = (fileName: ParserFileName) => string;
