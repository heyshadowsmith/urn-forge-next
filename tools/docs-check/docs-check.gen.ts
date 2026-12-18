import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.gen.ts";
import { core as hand } from "./docs-check.core.ts";

/**
 * A line number, a heading level or another whole number
 *
 * @intent Holds a whole number that docs-check reads or reports
 * @see urn:urn-smith-tools:docs-check:definition:count
 */
export type Count = rt.Decimal & v.Brand<"urn:urn-smith-tools:docs-check:definition:count">;

/**
 * A line number, a heading level or another whole number
 *
 * @intent Holds a whole number that docs-check reads or reports
 * @see urn:urn-smith-tools:docs-check:definition:count
 */
export const CountSchema: v.GenericSchema<unknown, Count> = rt.define<Count>("urn:urn-smith-tools:docs-check:definition:count", rt.decimal(), rt.ruleCheck(core.scaleRule, core.scaleCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.minimumRule, core.minimumCheck, { bound: rt.Decimal.of("0") }));

/**
 * The text of one Markdown file
 *
 * @intent Holds the text that docs-check reads
 * @see urn:urn-smith-tools:docs-check:definition:markdown-text
 */
export type MarkdownTextFields = {
  text: string;
};

/**
 * The text of one Markdown file
 *
 * @intent Holds the text that docs-check reads
 * @see urn:urn-smith-tools:docs-check:definition:markdown-text
 */
export type MarkdownText = MarkdownTextFields & v.Brand<"urn:urn-smith-tools:docs-check:definition:markdown-text">;

/**
 * The text of one Markdown file
 *
 * @intent Holds the text that docs-check reads
 * @see urn:urn-smith-tools:docs-check:definition:markdown-text
 */
export const MarkdownTextSchema: v.GenericSchema<unknown, MarkdownText> = rt.define<MarkdownText>("urn:urn-smith-tools:docs-check:definition:markdown-text", rt.object({ text: rt.string() }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["text"] }));

/**
 * One line of a Markdown file and its number, counted from 1
 *
 * @intent Lets docs-check point at the line of a gap
 * @see urn:urn-smith-tools:docs-check:definition:doc-line
 */
export type DocLineFields = {
  number: Count;
  text: string;
};

/**
 * One line of a Markdown file and its number, counted from 1
 *
 * @intent Lets docs-check point at the line of a gap
 * @see urn:urn-smith-tools:docs-check:definition:doc-line
 */
export type DocLine = DocLineFields & v.Brand<"urn:urn-smith-tools:docs-check:definition:doc-line">;

/**
 * One line of a Markdown file and its number, counted from 1
 *
 * @intent Lets docs-check point at the line of a gap
 * @see urn:urn-smith-tools:docs-check:definition:doc-line
 */
export const DocLineSchema: v.GenericSchema<unknown, DocLine> = rt.define<DocLine>("urn:urn-smith-tools:docs-check:definition:doc-line", rt.object({ number: CountSchema, text: rt.string() }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["number", "text"] }));

/**
 * Lines of a Markdown file, in their order
 *
 * @intent Lists the lines of one part of a file
 * @see urn:urn-smith-tools:docs-check:definition:doc-lines
 */
export type DocLines = DocLine[] & v.Brand<"urn:urn-smith-tools:docs-check:definition:doc-lines">;

/**
 * Lines of a Markdown file, in their order
 *
 * @intent Lists the lines of one part of a file
 * @see urn:urn-smith-tools:docs-check:definition:doc-lines
 */
export const DocLinesSchema: v.GenericSchema<unknown, DocLines> = rt.define<DocLines>("urn:urn-smith-tools:docs-check:definition:doc-lines", rt.list(DocLineSchema));

/**
 * A link target or a code span and the number of the line it is on
 *
 * @intent Lets docs-check check that a path or a link resolves
 * @see urn:urn-smith-tools:docs-check:definition:reference
 */
export type ReferenceFields = {
  target: string;
  line: Count;
};

/**
 * A link target or a code span and the number of the line it is on
 *
 * @intent Lets docs-check check that a path or a link resolves
 * @see urn:urn-smith-tools:docs-check:definition:reference
 */
export type Reference = ReferenceFields & v.Brand<"urn:urn-smith-tools:docs-check:definition:reference">;

/**
 * A link target or a code span and the number of the line it is on
 *
 * @intent Lets docs-check check that a path or a link resolves
 * @see urn:urn-smith-tools:docs-check:definition:reference
 */
export const ReferenceSchema: v.GenericSchema<unknown, Reference> = rt.define<Reference>("urn:urn-smith-tools:docs-check:definition:reference", rt.object({ target: rt.string(), line: CountSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["target", "line"] }));

/**
 * Link targets or code spans, in the order they appear
 *
 * @intent Lists what a Markdown file points at
 * @see urn:urn-smith-tools:docs-check:definition:references
 */
export type References = Reference[] & v.Brand<"urn:urn-smith-tools:docs-check:definition:references">;

/**
 * Link targets or code spans, in the order they appear
 *
 * @intent Lists what a Markdown file points at
 * @see urn:urn-smith-tools:docs-check:definition:references
 */
export const ReferencesSchema: v.GenericSchema<unknown, References> = rt.define<References>("urn:urn-smith-tools:docs-check:definition:references", rt.list(ReferenceSchema));

/**
 * A Markdown file split into its prose and its fenced lines, with its links, its code spans and whether it has frontmatter
 *
 * @intent Gives the docs rules the parts of a file they read
 * @see urn:urn-smith-tools:docs-check:definition:doc
 */
export type DocFields = {
  frontmatter: boolean;
  prose: DocLines;
  fenced: DocLines;
  links: References;
  code: References;
};

/**
 * A Markdown file split into its prose and its fenced lines, with its links, its code spans and whether it has frontmatter
 *
 * @intent Gives the docs rules the parts of a file they read
 * @see urn:urn-smith-tools:docs-check:definition:doc
 */
export type Doc = DocFields & v.Brand<"urn:urn-smith-tools:docs-check:definition:doc">;

/**
 * A Markdown file split into its prose and its fenced lines, with its links, its code spans and whether it has frontmatter
 *
 * @intent Gives the docs rules the parts of a file they read
 * @see urn:urn-smith-tools:docs-check:definition:doc
 */
export const DocSchema: v.GenericSchema<unknown, Doc> = rt.define<Doc>("urn:urn-smith-tools:docs-check:definition:doc", rt.object({ frontmatter: rt.boolean(), prose: DocLinesSchema, fenced: DocLinesSchema, links: ReferencesSchema, code: ReferencesSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["frontmatter", "prose", "fenced", "links", "code"] }));

/**
 * The kind of a block of prose
 *
 * @intent Names the five kinds of block that the shape rules read
 * @see urn:urn-smith-tools:docs-check:definition:block-kind
 */
export type BlockKind = string & v.Brand<"urn:urn-smith-tools:docs-check:definition:block-kind">;

/**
 * The kind of a block of prose
 *
 * @intent Names the five kinds of block that the shape rules read
 * @see urn:urn-smith-tools:docs-check:definition:block-kind
 */
export const BlockKindSchema: v.GenericSchema<unknown, BlockKind> = rt.define<BlockKind>("urn:urn-smith-tools:docs-check:definition:block-kind", rt.string(), rt.ruleCheck(core.enumRule, core.enumCheck, { choices: ["heading", "list", "paragraph", "table", "other"] }));

/**
 * A heading, list, paragraph, table or other block of prose, with its lines, and the level and title of a heading
 *
 * @intent Gives the shape rules one block of a file
 * @see urn:urn-smith-tools:docs-check:definition:block
 */
export type BlockFields = {
  kind: BlockKind;
  level?: Count;
  title?: string;
  lines: DocLines;
};

/**
 * A heading, list, paragraph, table or other block of prose, with its lines, and the level and title of a heading
 *
 * @intent Gives the shape rules one block of a file
 * @see urn:urn-smith-tools:docs-check:definition:block
 */
export type Block = BlockFields & v.Brand<"urn:urn-smith-tools:docs-check:definition:block">;

/**
 * A heading, list, paragraph, table or other block of prose, with its lines, and the level and title of a heading
 *
 * @intent Gives the shape rules one block of a file
 * @see urn:urn-smith-tools:docs-check:definition:block
 */
export const BlockSchema: v.GenericSchema<unknown, Block> = rt.define<Block>("urn:urn-smith-tools:docs-check:definition:block", rt.object({ kind: BlockKindSchema, level: CountSchema, title: rt.string(), lines: DocLinesSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["kind", "lines"] }));

/**
 * The blocks of the prose of a file, in their order
 *
 * @intent Lists the blocks that the shape rules read
 * @see urn:urn-smith-tools:docs-check:definition:blocks
 */
export type Blocks = Block[] & v.Brand<"urn:urn-smith-tools:docs-check:definition:blocks">;

/**
 * The blocks of the prose of a file, in their order
 *
 * @intent Lists the blocks that the shape rules read
 * @see urn:urn-smith-tools:docs-check:definition:blocks
 */
export const BlocksSchema: v.GenericSchema<unknown, Blocks> = rt.define<Blocks>("urn:urn-smith-tools:docs-check:definition:blocks", rt.list(BlockSchema));

/**
 * A rule of docs-check
 *
 * @intent Names the fifteen rules that docs-check reports
 * @see urn:urn-smith-tools:docs-check:definition:rule
 */
export type Rule = string & v.Brand<"urn:urn-smith-tools:docs-check:definition:rule">;

/**
 * A rule of docs-check
 *
 * @intent Names the fifteen rules that docs-check reports
 * @see urn:urn-smith-tools:docs-check:definition:rule
 */
export const RuleSchema: v.GenericSchema<unknown, Rule> = rt.define<Rule>("urn:urn-smith-tools:docs-check:definition:rule", rt.string(), rt.ruleCheck(core.enumRule, core.enumCheck, { choices: ["readme-required", "readme-lists-children", "index-lists-pages", "agents-imports-only", "readme-shape", "index-shape", "page-summary", "decision-shape", "vendored-dropped", "no-duplicates", "links-resolve", "paths-exist", "scripts-exist", "drift", "decision-needed"] }));

/**
 * Whether docs-check only reports its gaps or also fails the pull request
 *
 * @intent Names the two rollout modes of docs-check
 * @see urn:urn-smith-tools:docs-check:definition:rollout
 */
export type Rollout = string & v.Brand<"urn:urn-smith-tools:docs-check:definition:rollout">;

/**
 * Whether docs-check only reports its gaps or also fails the pull request
 *
 * @intent Names the two rollout modes of docs-check
 * @see urn:urn-smith-tools:docs-check:definition:rollout
 */
export const RolloutSchema: v.GenericSchema<unknown, Rollout> = rt.define<Rollout>("urn:urn-smith-tools:docs-check:definition:rollout", rt.string(), rt.ruleCheck(core.enumRule, core.enumCheck, { choices: ["shadow", "enforce"] }));

/**
 * A gap that a rule found, with its path, its line when it has one, and a message
 *
 * @intent Tells the author what to fix and where
 * @see urn:urn-smith-tools:docs-check:definition:failure
 */
export type FailureFields = {
  rule: Rule;
  path: string;
  line?: Count;
  message: string;
};

/**
 * A gap that a rule found, with its path, its line when it has one, and a message
 *
 * @intent Tells the author what to fix and where
 * @see urn:urn-smith-tools:docs-check:definition:failure
 */
export type Failure = FailureFields & v.Brand<"urn:urn-smith-tools:docs-check:definition:failure">;

/**
 * A gap that a rule found, with its path, its line when it has one, and a message
 *
 * @intent Tells the author what to fix and where
 * @see urn:urn-smith-tools:docs-check:definition:failure
 */
export const FailureSchema: v.GenericSchema<unknown, Failure> = rt.define<Failure>("urn:urn-smith-tools:docs-check:definition:failure", rt.object({ rule: RuleSchema, path: rt.string(), line: CountSchema, message: rt.string() }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["rule", "path", "message"] }));

/**
 * The gaps that docs-check found, in their order
 *
 * @intent Lists each gap of a pull request
 * @see urn:urn-smith-tools:docs-check:definition:failures
 */
export type Failures = Failure[] & v.Brand<"urn:urn-smith-tools:docs-check:definition:failures">;

/**
 * The gaps that docs-check found, in their order
 *
 * @intent Lists each gap of a pull request
 * @see urn:urn-smith-tools:docs-check:definition:failures
 */
export const FailuresSchema: v.GenericSchema<unknown, Failures> = rt.define<Failures>("urn:urn-smith-tools:docs-check:definition:failures", rt.list(FailureSchema));

/**
 * The rollout mode of docs-check and the gaps it found
 *
 * @intent Gives docs-comment what it writes
 * @see urn:urn-smith-tools:docs-check:definition:comment-facts
 */
export type CommentFactsFields = {
  rollout: Rollout;
  failures: Failures;
};

/**
 * The rollout mode of docs-check and the gaps it found
 *
 * @intent Gives docs-comment what it writes
 * @see urn:urn-smith-tools:docs-check:definition:comment-facts
 */
export type CommentFacts = CommentFactsFields & v.Brand<"urn:urn-smith-tools:docs-check:definition:comment-facts">;

/**
 * The rollout mode of docs-check and the gaps it found
 *
 * @intent Gives docs-comment what it writes
 * @see urn:urn-smith-tools:docs-check:definition:comment-facts
 */
export const CommentFactsSchema: v.GenericSchema<unknown, CommentFacts> = rt.define<CommentFacts>("urn:urn-smith-tools:docs-check:definition:comment-facts", rt.object({ rollout: RolloutSchema, failures: FailuresSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["rollout", "failures"] }));

export interface DocsCheckCore {
  /**
   * A Markdown file split into prose and fenced lines, without its frontmatter, with the links and code spans of its prose
   *
   * @intent Lets each docs rule read only the prose of a file
   * @see urn:urn-smith-tools:docs-check:operation:parse-doc
   */
  parseDoc(input: MarkdownTextFields): Doc;
  /**
   * The headings, lists, paragraphs, tables and other blocks of the prose of a Markdown file
   *
   * @intent Lets the shape rules read a file block by block
   * @see urn:urn-smith-tools:docs-check:operation:doc-blocks
   */
  docBlocks(input: DocFields): Blocks;
  /**
   * A line of Markdown without its markup, case and punctuation
   *
   * @intent Lets docs-check find the same fact written in two places
   * @see urn:urn-smith-tools:docs-check:operation:plain-text
   */
  plainText(input: MarkdownTextFields): string;
  /**
   * The comment that docs-check writes on a pull request, with its verdict and its gaps grouped by rule
   *
   * @intent Tells the author which docs to fix and how
   * @see urn:urn-smith-tools:docs-check:operation:docs-comment
   */
  docsComment(input: CommentFactsFields): string;
}

/**
 * A Markdown file split into prose and fenced lines, without its frontmatter, with the links and code spans of its prose
 *
 * @intent Lets each docs rule read only the prose of a file
 * @see urn:urn-smith-tools:docs-check:operation:parse-doc
 */
export function parseDoc(input: MarkdownTextFields): Doc {
  return hand.parseDoc(input);
}

/**
 * The headings, lists, paragraphs, tables and other blocks of the prose of a Markdown file
 *
 * @intent Lets the shape rules read a file block by block
 * @see urn:urn-smith-tools:docs-check:operation:doc-blocks
 */
export function docBlocks(input: DocFields): Blocks {
  return hand.docBlocks(input);
}

/**
 * A line of Markdown without its markup, case and punctuation
 *
 * @intent Lets docs-check find the same fact written in two places
 * @see urn:urn-smith-tools:docs-check:operation:plain-text
 */
export function plainText(input: MarkdownTextFields): string {
  return hand.plainText(input);
}

/**
 * The comment that docs-check writes on a pull request, with its verdict and its gaps grouped by rule
 *
 * @intent Tells the author which docs to fix and how
 * @see urn:urn-smith-tools:docs-check:operation:docs-comment
 */
export function docsComment(input: CommentFactsFields): string {
  return hand.docsComment(input);
}
