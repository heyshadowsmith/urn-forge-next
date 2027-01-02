import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./docs-check.implementation.ts";

/**
 * A line number, a heading level or another whole number
 *
 * @intent Holds a whole number that docs-check reads or reports
 * @see urn:urn-smith-tools:docs-check:definition:count
 */
export type Count = rt.Decimal & v.Brand<"urn:urn-smith-tools:docs-check:definition:count">;

/** A line number, a heading level or another whole number, before URN Smith checks it */
export type UncheckedCount = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:count">>;

/**
 * A line number, a heading level or another whole number
 *
 * @intent Holds a whole number that docs-check reads or reports
 * @see urn:urn-smith-tools:docs-check:definition:count
 */
export const CountSchema: v.GenericSchema<unknown, Count> = rt.define<Count>("urn:urn-smith-tools:docs-check:definition:count", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * The text of one Markdown file
 *
 * @intent Holds the text that docs-check reads
 * @see urn:urn-smith-tools:docs-check:definition:markdown-text
 */
export type MarkdownTextFields = {
  readonly text: string;
};

/**
 * The text of one Markdown file
 *
 * @intent Holds the text that docs-check reads
 * @see urn:urn-smith-tools:docs-check:definition:markdown-text
 */
export type MarkdownText = MarkdownTextFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:markdown-text">;

/** The text of one Markdown file, before URN Smith checks it */
export type UncheckedMarkdownText = {
  text: string;
};

/**
 * The text of one Markdown file
 *
 * @intent Holds the text that docs-check reads
 * @see urn:urn-smith-tools:docs-check:definition:markdown-text
 */
export const MarkdownTextSchema: v.GenericSchema<unknown, MarkdownText> = rt.define<MarkdownText>("urn:urn-smith-tools:docs-check:definition:markdown-text", rt.object({ text: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["text"] }));

/**
 * One line of a Markdown file and its number, counted from 1
 *
 * @intent Lets docs-check point at the line of a problem
 * @see urn:urn-smith-tools:docs-check:definition:doc-line
 */
export type DocLineFields = {
  readonly number: Count;
  readonly text: string;
};

/**
 * One line of a Markdown file and its number, counted from 1
 *
 * @intent Lets docs-check point at the line of a problem
 * @see urn:urn-smith-tools:docs-check:definition:doc-line
 */
export type DocLine = DocLineFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:doc-line">;

/** One line of a Markdown file and its number, counted from 1, before URN Smith checks it */
export type UncheckedDocLine = {
  number: UncheckedCount;
  text: string;
};

/**
 * One line of a Markdown file and its number, counted from 1
 *
 * @intent Lets docs-check point at the line of a problem
 * @see urn:urn-smith-tools:docs-check:definition:doc-line
 */
export const DocLineSchema: v.GenericSchema<unknown, DocLine> = rt.define<DocLine>("urn:urn-smith-tools:docs-check:definition:doc-line", rt.object({ number: CountSchema, text: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["number", "text"] }));

/**
 * Lines of a Markdown file, in their order
 *
 * @intent Lists the lines of one part of a file
 * @see urn:urn-smith-tools:docs-check:definition:doc-lines
 */
export type DocLines = ReadonlyArray<DocLine> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:doc-lines">>;

/** Lines of a Markdown file, in their order, before URN Smith checks it */
export type UncheckedDocLines = ReadonlyArray<UncheckedDocLine> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:doc-lines">>;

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
  readonly target: string;
  readonly line: Count;
};

/**
 * A link target or a code span and the number of the line it is on
 *
 * @intent Lets docs-check check that a path or a link resolves
 * @see urn:urn-smith-tools:docs-check:definition:reference
 */
export type Reference = ReferenceFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:reference">;

/** A link target or a code span and the number of the line it is on, before URN Smith checks it */
export type UncheckedReference = {
  target: string;
  line: UncheckedCount;
};

/**
 * A link target or a code span and the number of the line it is on
 *
 * @intent Lets docs-check check that a path or a link resolves
 * @see urn:urn-smith-tools:docs-check:definition:reference
 */
export const ReferenceSchema: v.GenericSchema<unknown, Reference> = rt.define<Reference>("urn:urn-smith-tools:docs-check:definition:reference", rt.object({ target: rt.string(), line: CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["target", "line"] }));

/**
 * Link targets or code spans, in the order they appear
 *
 * @intent Lists what a Markdown file points at
 * @see urn:urn-smith-tools:docs-check:definition:references
 */
export type References = ReadonlyArray<Reference> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:references">>;

/** Link targets or code spans, in the order they appear, before URN Smith checks it */
export type UncheckedReferences = ReadonlyArray<UncheckedReference> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:references">>;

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
  readonly frontmatter: boolean;
  readonly prose: DocLines;
  readonly fenced: DocLines;
  readonly links: References;
  readonly code: References;
};

/**
 * A Markdown file split into its prose and its fenced lines, with its links, its code spans and whether it has frontmatter
 *
 * @intent Gives the docs rules the parts of a file they read
 * @see urn:urn-smith-tools:docs-check:definition:doc
 */
export type Doc = DocFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:doc">;

/** A Markdown file split into its prose and its fenced lines, with its links, its code spans and whether it has frontmatter, before URN Smith checks it */
export type UncheckedDoc = {
  frontmatter: boolean;
  prose: UncheckedDocLines;
  fenced: UncheckedDocLines;
  links: UncheckedReferences;
  code: UncheckedReferences;
};

/**
 * A Markdown file split into its prose and its fenced lines, with its links, its code spans and whether it has frontmatter
 *
 * @intent Gives the docs rules the parts of a file they read
 * @see urn:urn-smith-tools:docs-check:definition:doc
 */
export const DocSchema: v.GenericSchema<unknown, Doc> = rt.define<Doc>("urn:urn-smith-tools:docs-check:definition:doc", rt.object({ frontmatter: rt.boolean(), prose: DocLinesSchema, fenced: DocLinesSchema, links: ReferencesSchema, code: ReferencesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["frontmatter", "prose", "fenced", "links", "code"] }));

/**
 * The kind of a block of prose
 *
 * @intent Names the five kinds of block that the shape rules read
 * @see urn:urn-smith-tools:docs-check:definition:block-kind
 */
export type BlockKind = string & v.Brand<"urn:urn-smith-tools:docs-check:definition:block-kind">;

/** The kind of a block of prose, before URN Smith checks it */
export type UncheckedBlockKind = string & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:block-kind">>;

/**
 * The kind of a block of prose
 *
 * @intent Names the five kinds of block that the shape rules read
 * @see urn:urn-smith-tools:docs-check:definition:block-kind
 */
export const BlockKindSchema: v.GenericSchema<unknown, BlockKind> = rt.define<BlockKind>("urn:urn-smith-tools:docs-check:definition:block-kind", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["heading", "list", "paragraph", "table", "other"] }));

/**
 * A heading, list, paragraph, table or other block of prose, with its lines, and the level and title of a heading
 *
 * @intent Gives the shape rules one block of a file
 * @see urn:urn-smith-tools:docs-check:definition:block
 */
export type BlockFields = {
  readonly kind: BlockKind;
  readonly level?: Count;
  readonly title?: string;
  readonly lines: DocLines;
};

/**
 * A heading, list, paragraph, table or other block of prose, with its lines, and the level and title of a heading
 *
 * @intent Gives the shape rules one block of a file
 * @see urn:urn-smith-tools:docs-check:definition:block
 */
export type Block = BlockFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:block">;

/** A heading, list, paragraph, table or other block of prose, with its lines, and the level and title of a heading, before URN Smith checks it */
export type UncheckedBlock = {
  kind: UncheckedBlockKind;
  level?: UncheckedCount;
  title?: string;
  lines: UncheckedDocLines;
};

/**
 * A heading, list, paragraph, table or other block of prose, with its lines, and the level and title of a heading
 *
 * @intent Gives the shape rules one block of a file
 * @see urn:urn-smith-tools:docs-check:definition:block
 */
export const BlockSchema: v.GenericSchema<unknown, Block> = rt.define<Block>("urn:urn-smith-tools:docs-check:definition:block", rt.object({ kind: BlockKindSchema, level: CountSchema, title: rt.string(), lines: DocLinesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["kind", "lines"] }));

/**
 * The blocks of the prose of a file, in their order
 *
 * @intent Lists the blocks that the shape rules read
 * @see urn:urn-smith-tools:docs-check:definition:blocks
 */
export type Blocks = ReadonlyArray<Block> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:blocks">>;

/** The blocks of the prose of a file, in their order, before URN Smith checks it */
export type UncheckedBlocks = ReadonlyArray<UncheckedBlock> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:blocks">>;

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

/** A rule of docs-check, before URN Smith checks it */
export type UncheckedRule = string & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:rule">>;

/**
 * A rule of docs-check
 *
 * @intent Names the fifteen rules that docs-check reports
 * @see urn:urn-smith-tools:docs-check:definition:rule
 */
export const RuleSchema: v.GenericSchema<unknown, Rule> = rt.define<Rule>("urn:urn-smith-tools:docs-check:definition:rule", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["readme-required", "readme-lists-children", "index-lists-pages", "agents-imports-only", "readme-shape", "index-shape", "page-summary", "decision-shape", "vendored-dropped", "no-duplicates", "links-resolve", "paths-exist", "scripts-exist", "drift", "decision-needed"] }));

/**
 * Whether docs-check only reports its problems or also fails the pull request
 *
 * @intent Names the two modes of docs-check
 * @see urn:urn-smith-tools:docs-check:definition:mode
 */
export type Mode = string & v.Brand<"urn:urn-smith-tools:docs-check:definition:mode">;

/** Whether docs-check only reports its problems or also fails the pull request, before URN Smith checks it */
export type UncheckedMode = string & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:mode">>;

/**
 * Whether docs-check only reports its problems or also fails the pull request
 *
 * @intent Names the two modes of docs-check
 * @see urn:urn-smith-tools:docs-check:definition:mode
 */
export const ModeSchema: v.GenericSchema<unknown, Mode> = rt.define<Mode>("urn:urn-smith-tools:docs-check:definition:mode", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["shadow", "enforce"] }));

/**
 * A problem that a rule found, with its path, its line when it has one, and a message
 *
 * @intent Tells the author what to fix and where
 * @see urn:urn-smith-tools:docs-check:definition:failure
 */
export type FailureFields = {
  readonly rule: Rule;
  readonly path: string;
  readonly line?: Count;
  readonly message: string;
};

/**
 * A problem that a rule found, with its path, its line when it has one, and a message
 *
 * @intent Tells the author what to fix and where
 * @see urn:urn-smith-tools:docs-check:definition:failure
 */
export type Failure = FailureFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:failure">;

/** A problem that a rule found, with its path, its line when it has one, and a message, before URN Smith checks it */
export type UncheckedFailure = {
  rule: UncheckedRule;
  path: string;
  line?: UncheckedCount;
  message: string;
};

/**
 * A problem that a rule found, with its path, its line when it has one, and a message
 *
 * @intent Tells the author what to fix and where
 * @see urn:urn-smith-tools:docs-check:definition:failure
 */
export const FailureSchema: v.GenericSchema<unknown, Failure> = rt.define<Failure>("urn:urn-smith-tools:docs-check:definition:failure", rt.object({ rule: RuleSchema, path: rt.string(), line: CountSchema, message: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["rule", "path", "message"] }));

/**
 * The problems that docs-check found, in their order
 *
 * @intent Lists each problem of a pull request
 * @see urn:urn-smith-tools:docs-check:definition:failures
 */
export type Failures = ReadonlyArray<Failure> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:failures">>;

/** The problems that docs-check found, in their order, before URN Smith checks it */
export type UncheckedFailures = ReadonlyArray<UncheckedFailure> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:failures">>;

/**
 * The problems that docs-check found, in their order
 *
 * @intent Lists each problem of a pull request
 * @see urn:urn-smith-tools:docs-check:definition:failures
 */
export const FailuresSchema: v.GenericSchema<unknown, Failures> = rt.define<Failures>("urn:urn-smith-tools:docs-check:definition:failures", rt.list(FailureSchema));

/**
 * The mode of docs-check and the problems it found
 *
 * @intent Gives docs-comment what it writes
 * @see urn:urn-smith-tools:docs-check:definition:comment-facts
 */
export type CommentFactsFields = {
  readonly mode: Mode;
  readonly failures: Failures;
};

/**
 * The mode of docs-check and the problems it found
 *
 * @intent Gives docs-comment what it writes
 * @see urn:urn-smith-tools:docs-check:definition:comment-facts
 */
export type CommentFacts = CommentFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:comment-facts">;

/** The mode of docs-check and the problems it found, before URN Smith checks it */
export type UncheckedCommentFacts = {
  mode: UncheckedMode;
  failures: UncheckedFailures;
};

/**
 * The mode of docs-check and the problems it found
 *
 * @intent Gives docs-comment what it writes
 * @see urn:urn-smith-tools:docs-check:definition:comment-facts
 */
export const CommentFactsSchema: v.GenericSchema<unknown, CommentFacts> = rt.define<CommentFacts>("urn:urn-smith-tools:docs-check:definition:comment-facts", rt.object({ mode: ModeSchema, failures: FailuresSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["mode", "failures"] }));

/**
 * Texts in their order, such as paths, record numbers or npm script names
 *
 * @intent Lists the names that a docs rule compares
 * @see urn:urn-smith-tools:docs-check:definition:values
 */
export type Values = ReadonlyArray<string> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:values">>;

/** Texts in their order, such as paths, record numbers or npm script names, before URN Smith checks it */
export type UncheckedValues = ReadonlyArray<string> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:values">>;

/**
 * Texts in their order, such as paths, record numbers or npm script names
 *
 * @intent Lists the names that a docs rule compares
 * @see urn:urn-smith-tools:docs-check:definition:values
 */
export const ValuesSchema: v.GenericSchema<unknown, Values> = rt.define<Values>("urn:urn-smith-tools:docs-check:definition:values", rt.list(rt.string()));

/**
 * The problems that docs-check found, in any order
 *
 * @intent Gives sort-failures what it orders
 * @see urn:urn-smith-tools:docs-check:definition:failure-set
 */
export type FailureSetFields = {
  readonly failures: Failures;
};

/**
 * The problems that docs-check found, in any order
 *
 * @intent Gives sort-failures what it orders
 * @see urn:urn-smith-tools:docs-check:definition:failure-set
 */
export type FailureSet = FailureSetFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:failure-set">;

/** The problems that docs-check found, in any order, before URN Smith checks it */
export type UncheckedFailureSet = {
  failures: UncheckedFailures;
};

/**
 * The problems that docs-check found, in any order
 *
 * @intent Gives sort-failures what it orders
 * @see urn:urn-smith-tools:docs-check:definition:failure-set
 */
export const FailureSetSchema: v.GenericSchema<unknown, FailureSet> = rt.define<FailureSet>("urn:urn-smith-tools:docs-check:definition:failure-set", rt.object({ failures: FailuresSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["failures"] }));

/**
 * The layer of a Markdown file whose shape docs-check checks
 *
 * @intent Names the three layers with a fixed shape
 * @see urn:urn-smith-tools:docs-check:definition:layer
 */
export type Layer = string & v.Brand<"urn:urn-smith-tools:docs-check:definition:layer">;

/** The layer of a Markdown file whose shape docs-check checks, before URN Smith checks it */
export type UncheckedLayer = string & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:layer">>;

/**
 * The layer of a Markdown file whose shape docs-check checks
 *
 * @intent Names the three layers with a fixed shape
 * @see urn:urn-smith-tools:docs-check:definition:layer
 */
export const LayerSchema: v.GenericSchema<unknown, Layer> = rt.define<Layer>("urn:urn-smith-tools:docs-check:definition:layer", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["readme", "index", "page"] }));

/**
 * The path, the layer and the blocks of a README, an index or a page
 *
 * @intent Gives doc-shape the file it checks
 * @see urn:urn-smith-tools:docs-check:definition:shape-facts
 */
export type ShapeFactsFields = {
  readonly path: string;
  readonly layer: Layer;
  readonly blocks: Blocks;
};

/**
 * The path, the layer and the blocks of a README, an index or a page
 *
 * @intent Gives doc-shape the file it checks
 * @see urn:urn-smith-tools:docs-check:definition:shape-facts
 */
export type ShapeFacts = ShapeFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:shape-facts">;

/** The path, the layer and the blocks of a README, an index or a page, before URN Smith checks it */
export type UncheckedShapeFacts = {
  path: string;
  layer: UncheckedLayer;
  blocks: UncheckedBlocks;
};

/**
 * The path, the layer and the blocks of a README, an index or a page
 *
 * @intent Gives doc-shape the file it checks
 * @see urn:urn-smith-tools:docs-check:definition:shape-facts
 */
export const ShapeFactsSchema: v.GenericSchema<unknown, ShapeFacts> = rt.define<ShapeFacts>("urn:urn-smith-tools:docs-check:definition:shape-facts", rt.object({ path: rt.string(), layer: LayerSchema, blocks: BlocksSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "layer", "blocks"] }));

/**
 * A link of a decision record, where it resolves to, whether that path exists, whether it points at GitHub, and whether it stays in the docs site of the record
 *
 * @intent Gives decision-shape what it knows about one link
 * @see urn:urn-smith-tools:docs-check:definition:code-link
 */
export type CodeLinkFields = {
  readonly target: string;
  readonly line: Count;
  readonly resolved?: string;
  readonly exists: boolean;
  readonly "on-github": boolean;
  readonly "same-site": boolean;
};

/**
 * A link of a decision record, where it resolves to, whether that path exists, whether it points at GitHub, and whether it stays in the docs site of the record
 *
 * @intent Gives decision-shape what it knows about one link
 * @see urn:urn-smith-tools:docs-check:definition:code-link
 */
export type CodeLink = CodeLinkFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:code-link">;

/** A link of a decision record, where it resolves to, whether that path exists, whether it points at GitHub, and whether it stays in the docs site of the record, before URN Smith checks it */
export type UncheckedCodeLink = {
  target: string;
  line: UncheckedCount;
  resolved?: string;
  exists: boolean;
  "on-github": boolean;
  "same-site": boolean;
};

/**
 * A link of a decision record, where it resolves to, whether that path exists, whether it points at GitHub, and whether it stays in the docs site of the record
 *
 * @intent Gives decision-shape what it knows about one link
 * @see urn:urn-smith-tools:docs-check:definition:code-link
 */
export const CodeLinkSchema: v.GenericSchema<unknown, CodeLink> = rt.define<CodeLink>("urn:urn-smith-tools:docs-check:definition:code-link", rt.object({ target: rt.string(), line: CountSchema, resolved: rt.string(), exists: rt.boolean(), "on-github": rt.boolean(), "same-site": rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["target", "line", "exists", "on-github", "same-site"] }));

/**
 * The links of a decision record, in their order
 *
 * @intent Lists each link that decision-shape can check
 * @see urn:urn-smith-tools:docs-check:definition:code-links
 */
export type CodeLinks = ReadonlyArray<CodeLink> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:code-links">>;

/** The links of a decision record, in their order, before URN Smith checks it */
export type UncheckedCodeLinks = ReadonlyArray<UncheckedCodeLink> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:code-links">>;

/**
 * The links of a decision record, in their order
 *
 * @intent Lists each link that decision-shape can check
 * @see urn:urn-smith-tools:docs-check:definition:code-links
 */
export const CodeLinksSchema: v.GenericSchema<unknown, CodeLinks> = rt.define<CodeLinks>("urn:urn-smith-tools:docs-check:definition:code-links", rt.list(CodeLinkSchema));

/**
 * A decision record with its prose, blocks and links, the numbers of the records in its folder, the URL of the repository, and whether it is in a docs site
 *
 * @intent Gives decision-shape the record it checks
 * @see urn:urn-smith-tools:docs-check:definition:decision-facts
 */
export type DecisionFactsFields = {
  readonly path: string;
  readonly prose: DocLines;
  readonly blocks: Blocks;
  readonly links: CodeLinks;
  readonly numbers: Values;
  readonly "repo-url"?: string;
  readonly "in-site": boolean;
};

/**
 * A decision record with its prose, blocks and links, the numbers of the records in its folder, the URL of the repository, and whether it is in a docs site
 *
 * @intent Gives decision-shape the record it checks
 * @see urn:urn-smith-tools:docs-check:definition:decision-facts
 */
export type DecisionFacts = DecisionFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:decision-facts">;

/** A decision record with its prose, blocks and links, the numbers of the records in its folder, the URL of the repository, and whether it is in a docs site, before URN Smith checks it */
export type UncheckedDecisionFacts = {
  path: string;
  prose: UncheckedDocLines;
  blocks: UncheckedBlocks;
  links: UncheckedCodeLinks;
  numbers: UncheckedValues;
  "repo-url"?: string;
  "in-site": boolean;
};

/**
 * A decision record with its prose, blocks and links, the numbers of the records in its folder, the URL of the repository, and whether it is in a docs site
 *
 * @intent Gives decision-shape the record it checks
 * @see urn:urn-smith-tools:docs-check:definition:decision-facts
 */
export const DecisionFactsSchema: v.GenericSchema<unknown, DecisionFacts> = rt.define<DecisionFacts>("urn:urn-smith-tools:docs-check:definition:decision-facts", rt.object({ path: rt.string(), prose: DocLinesSchema, blocks: BlocksSchema, links: CodeLinksSchema, numbers: ValuesSchema, "repo-url": rt.string(), "in-site": rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "prose", "blocks", "links", "numbers", "in-site"] }));

/**
 * The path and the text of a top file such as AGENTS.md, and every file of the repository
 *
 * @intent Gives agents-imports the file it checks
 * @see urn:urn-smith-tools:docs-check:definition:import-facts
 */
export type ImportFactsFields = {
  readonly path: string;
  readonly text: string;
  readonly files: Values;
};

/**
 * The path and the text of a top file such as AGENTS.md, and every file of the repository
 *
 * @intent Gives agents-imports the file it checks
 * @see urn:urn-smith-tools:docs-check:definition:import-facts
 */
export type ImportFacts = ImportFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:import-facts">;

/** The path and the text of a top file such as AGENTS.md, and every file of the repository, before URN Smith checks it */
export type UncheckedImportFacts = {
  path: string;
  text: string;
  files: UncheckedValues;
};

/**
 * The path and the text of a top file such as AGENTS.md, and every file of the repository
 *
 * @intent Gives agents-imports the file it checks
 * @see urn:urn-smith-tools:docs-check:definition:import-facts
 */
export const ImportFactsSchema: v.GenericSchema<unknown, ImportFacts> = rt.define<ImportFacts>("urn:urn-smith-tools:docs-check:definition:import-facts", rt.object({ path: rt.string(), text: rt.string(), files: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "text", "files"] }));

/**
 * A Markdown file that docs-check compares with the others, and the lines of its prose
 *
 * @intent Gives duplicates the lines of one file
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-doc
 */
export type DuplicateDocFields = {
  readonly path: string;
  readonly lines: DocLines;
};

/**
 * A Markdown file that docs-check compares with the others, and the lines of its prose
 *
 * @intent Gives duplicates the lines of one file
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-doc
 */
export type DuplicateDoc = DuplicateDocFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:duplicate-doc">;

/** A Markdown file that docs-check compares with the others, and the lines of its prose, before URN Smith checks it */
export type UncheckedDuplicateDoc = {
  path: string;
  lines: UncheckedDocLines;
};

/**
 * A Markdown file that docs-check compares with the others, and the lines of its prose
 *
 * @intent Gives duplicates the lines of one file
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-doc
 */
export const DuplicateDocSchema: v.GenericSchema<unknown, DuplicateDoc> = rt.define<DuplicateDoc>("urn:urn-smith-tools:docs-check:definition:duplicate-doc", rt.object({ path: rt.string(), lines: DocLinesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "lines"] }));

/**
 * The Markdown files that docs-check compares, in order of their paths
 *
 * @intent Lists the files that can repeat a sentence
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-docs
 */
export type DuplicateDocs = ReadonlyArray<DuplicateDoc> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:duplicate-docs">>;

/** The Markdown files that docs-check compares, in order of their paths, before URN Smith checks it */
export type UncheckedDuplicateDocs = ReadonlyArray<UncheckedDuplicateDoc> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:duplicate-docs">>;

/**
 * The Markdown files that docs-check compares, in order of their paths
 *
 * @intent Lists the files that can repeat a sentence
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-docs
 */
export const DuplicateDocsSchema: v.GenericSchema<unknown, DuplicateDocs> = rt.define<DuplicateDocs>("urn:urn-smith-tools:docs-check:definition:duplicate-docs", rt.list(DuplicateDocSchema));

/**
 * The files to compare and the fewest words that a line needs to count as a sentence
 *
 * @intent Gives duplicates what it compares
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-facts
 */
export type DuplicateFactsFields = {
  readonly docs: DuplicateDocs;
  readonly "min-words": Count;
};

/**
 * The files to compare and the fewest words that a line needs to count as a sentence
 *
 * @intent Gives duplicates what it compares
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-facts
 */
export type DuplicateFacts = DuplicateFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:duplicate-facts">;

/** The files to compare and the fewest words that a line needs to count as a sentence, before URN Smith checks it */
export type UncheckedDuplicateFacts = {
  docs: UncheckedDuplicateDocs;
  "min-words": UncheckedCount;
};

/**
 * The files to compare and the fewest words that a line needs to count as a sentence
 *
 * @intent Gives duplicates what it compares
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-facts
 */
export const DuplicateFactsSchema: v.GenericSchema<unknown, DuplicateFacts> = rt.define<DuplicateFacts>("urn:urn-smith-tools:docs-check:definition:duplicate-facts", rt.object({ docs: DuplicateDocsSchema, "min-words": CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["docs", "min-words"] }));

/**
 * The path and the lines of a Markdown file, and the npm scripts that the package.json files define
 *
 * @intent Gives scripts-exist what it checks
 * @see urn:urn-smith-tools:docs-check:definition:script-facts
 */
export type ScriptFactsFields = {
  readonly path: string;
  readonly lines: DocLines;
  readonly scripts: Values;
};

/**
 * The path and the lines of a Markdown file, and the npm scripts that the package.json files define
 *
 * @intent Gives scripts-exist what it checks
 * @see urn:urn-smith-tools:docs-check:definition:script-facts
 */
export type ScriptFacts = ScriptFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:script-facts">;

/** The path and the lines of a Markdown file, and the npm scripts that the package.json files define, before URN Smith checks it */
export type UncheckedScriptFacts = {
  path: string;
  lines: UncheckedDocLines;
  scripts: UncheckedValues;
};

/**
 * The path and the lines of a Markdown file, and the npm scripts that the package.json files define
 *
 * @intent Gives scripts-exist what it checks
 * @see urn:urn-smith-tools:docs-check:definition:script-facts
 */
export const ScriptFactsSchema: v.GenericSchema<unknown, ScriptFacts> = rt.define<ScriptFacts>("urn:urn-smith-tools:docs-check:definition:script-facts", rt.object({ path: rt.string(), lines: DocLinesSchema, scripts: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "lines", "scripts"] }));

/**
 * A commit of a pull request, with its sha, its Effect when it has one, whether it says its docs are unchanged, and the records it follows
 *
 * @intent Gives pr-problems what the trailers of one commit say
 * @see urn:urn-smith-tools:docs-check:definition:pr-commit
 */
export type PrCommitFields = {
  readonly sha: string;
  readonly effect?: string;
  readonly "docs-unchanged": boolean;
  readonly decisions: Values;
};

/**
 * A commit of a pull request, with its sha, its Effect when it has one, whether it says its docs are unchanged, and the records it follows
 *
 * @intent Gives pr-problems what the trailers of one commit say
 * @see urn:urn-smith-tools:docs-check:definition:pr-commit
 */
export type PrCommit = PrCommitFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:pr-commit">;

/** A commit of a pull request, with its sha, its Effect when it has one, whether it says its docs are unchanged, and the records it follows, before URN Smith checks it */
export type UncheckedPrCommit = {
  sha: string;
  effect?: string;
  "docs-unchanged": boolean;
  decisions: UncheckedValues;
};

/**
 * A commit of a pull request, with its sha, its Effect when it has one, whether it says its docs are unchanged, and the records it follows
 *
 * @intent Gives pr-problems what the trailers of one commit say
 * @see urn:urn-smith-tools:docs-check:definition:pr-commit
 */
export const PrCommitSchema: v.GenericSchema<unknown, PrCommit> = rt.define<PrCommit>("urn:urn-smith-tools:docs-check:definition:pr-commit", rt.object({ sha: rt.string(), effect: rt.string(), "docs-unchanged": rt.boolean(), decisions: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["sha", "docs-unchanged", "decisions"] }));

/**
 * The commits of a pull request, oldest first
 *
 * @intent Lists each commit that pr-problems reads
 * @see urn:urn-smith-tools:docs-check:definition:pr-commits
 */
export type PrCommits = ReadonlyArray<PrCommit> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:pr-commits">>;

/** The commits of a pull request, oldest first, before URN Smith checks it */
export type UncheckedPrCommits = ReadonlyArray<UncheckedPrCommit> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:pr-commits">>;

/**
 * The commits of a pull request, oldest first
 *
 * @intent Lists each commit that pr-problems reads
 * @see urn:urn-smith-tools:docs-check:definition:pr-commits
 */
export const PrCommitsSchema: v.GenericSchema<unknown, PrCommits> = rt.define<PrCommits>("urn:urn-smith-tools:docs-check:definition:pr-commits", rt.list(PrCommitSchema));

/**
 * The paths that one commit changes and that a rule of the docs map matches
 *
 * @intent Gives pr-problems the matching paths of one commit
 * @see urn:urn-smith-tools:docs-check:definition:commit-paths
 */
export type CommitPathsFields = {
  readonly sha: string;
  readonly paths: Values;
};

/**
 * The paths that one commit changes and that a rule of the docs map matches
 *
 * @intent Gives pr-problems the matching paths of one commit
 * @see urn:urn-smith-tools:docs-check:definition:commit-paths
 */
export type CommitPaths = CommitPathsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:commit-paths">;

/** The paths that one commit changes and that a rule of the docs map matches, before URN Smith checks it */
export type UncheckedCommitPaths = {
  sha: string;
  paths: UncheckedValues;
};

/**
 * The paths that one commit changes and that a rule of the docs map matches
 *
 * @intent Gives pr-problems the matching paths of one commit
 * @see urn:urn-smith-tools:docs-check:definition:commit-paths
 */
export const CommitPathsSchema: v.GenericSchema<unknown, CommitPaths> = rt.define<CommitPaths>("urn:urn-smith-tools:docs-check:definition:commit-paths", rt.object({ sha: rt.string(), paths: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["sha", "paths"] }));

/**
 * The matching paths of each commit, oldest first
 *
 * @intent Lists the paths that a rule matches in each commit
 * @see urn:urn-smith-tools:docs-check:definition:commit-paths-list
 */
export type CommitPathsList = ReadonlyArray<CommitPaths> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:commit-paths-list">>;

/** The matching paths of each commit, oldest first, before URN Smith checks it */
export type UncheckedCommitPathsList = ReadonlyArray<UncheckedCommitPaths> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:commit-paths-list">>;

/**
 * The matching paths of each commit, oldest first
 *
 * @intent Lists the paths that a rule matches in each commit
 * @see urn:urn-smith-tools:docs-check:definition:commit-paths-list
 */
export const CommitPathsListSchema: v.GenericSchema<unknown, CommitPathsList> = rt.define<CommitPathsList>("urn:urn-smith-tools:docs-check:definition:commit-paths-list", rt.list(CommitPathsSchema));

/**
 * A drift rule of the docs map, with its docs when it names them, whether a change matches those docs, and the paths it matches in each commit
 *
 * @intent Gives pr-problems one rule that ties code to its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-rule
 */
export type DriftRuleFields = {
  readonly docs?: Values;
  readonly "docs-changed": boolean;
  readonly matches: CommitPathsList;
};

/**
 * A drift rule of the docs map, with its docs when it names them, whether a change matches those docs, and the paths it matches in each commit
 *
 * @intent Gives pr-problems one rule that ties code to its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-rule
 */
export type DriftRule = DriftRuleFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:drift-rule">;

/** A drift rule of the docs map, with its docs when it names them, whether a change matches those docs, and the paths it matches in each commit, before URN Smith checks it */
export type UncheckedDriftRule = {
  docs?: UncheckedValues;
  "docs-changed": boolean;
  matches: UncheckedCommitPathsList;
};

/**
 * A drift rule of the docs map, with its docs when it names them, whether a change matches those docs, and the paths it matches in each commit
 *
 * @intent Gives pr-problems one rule that ties code to its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-rule
 */
export const DriftRuleSchema: v.GenericSchema<unknown, DriftRule> = rt.define<DriftRule>("urn:urn-smith-tools:docs-check:definition:drift-rule", rt.object({ docs: ValuesSchema, "docs-changed": rt.boolean(), matches: CommitPathsListSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["docs-changed", "matches"] }));

/**
 * The drift rules of the docs map, in their order
 *
 * @intent Lists each rule that ties code to its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-rules
 */
export type DriftRules = ReadonlyArray<DriftRule> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:drift-rules">>;

/** The drift rules of the docs map, in their order, before URN Smith checks it */
export type UncheckedDriftRules = ReadonlyArray<UncheckedDriftRule> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:drift-rules">>;

/**
 * The drift rules of the docs map, in their order
 *
 * @intent Lists each rule that ties code to its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-rules
 */
export const DriftRulesSchema: v.GenericSchema<unknown, DriftRules> = rt.define<DriftRules>("urn:urn-smith-tools:docs-check:definition:drift-rules", rt.list(DriftRuleSchema));

/**
 * The commits of a pull request, its drift rules, the targets of its changed docs, the existing records, the records folder, the paths that need a record, and whether the pull request adds or changes a record
 *
 * @intent Gives pr-problems what it checks
 * @see urn:urn-smith-tools:docs-check:definition:pr-facts
 */
export type PrFactsFields = {
  readonly commits: PrCommits;
  readonly drift: DriftRules;
  readonly linked: Values;
  readonly records: Values;
  readonly "decisions-dir": string;
  readonly triggered: CommitPathsList;
  readonly recorded: boolean;
};

/**
 * The commits of a pull request, its drift rules, the targets of its changed docs, the existing records, the records folder, the paths that need a record, and whether the pull request adds or changes a record
 *
 * @intent Gives pr-problems what it checks
 * @see urn:urn-smith-tools:docs-check:definition:pr-facts
 */
export type PrFacts = PrFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:pr-facts">;

/** The commits of a pull request, its drift rules, the targets of its changed docs, the existing records, the records folder, the paths that need a record, and whether the pull request adds or changes a record, before URN Smith checks it */
export type UncheckedPrFacts = {
  commits: UncheckedPrCommits;
  drift: UncheckedDriftRules;
  linked: UncheckedValues;
  records: UncheckedValues;
  "decisions-dir": string;
  triggered: UncheckedCommitPathsList;
  recorded: boolean;
};

/**
 * The commits of a pull request, its drift rules, the targets of its changed docs, the existing records, the records folder, the paths that need a record, and whether the pull request adds or changes a record
 *
 * @intent Gives pr-problems what it checks
 * @see urn:urn-smith-tools:docs-check:definition:pr-facts
 */
export const PrFactsSchema: v.GenericSchema<unknown, PrFacts> = rt.define<PrFacts>("urn:urn-smith-tools:docs-check:definition:pr-facts", rt.object({ commits: PrCommitsSchema, drift: DriftRulesSchema, linked: ValuesSchema, records: ValuesSchema, "decisions-dir": rt.string(), triggered: CommitPathsListSchema, recorded: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["commits", "drift", "linked", "records", "decisions-dir", "triggered", "recorded"] }));

/**
 * The files that the docs map drops from copies from other projects, and every file in the repository
 *
 * @intent Gives dropped-files what it checks
 * @see urn:urn-smith-tools:docs-check:definition:dropped-facts
 */
export type DroppedFactsFields = {
  readonly dropped: Values;
  readonly files: Values;
};

/**
 * The files that the docs map drops from copies from other projects, and every file in the repository
 *
 * @intent Gives dropped-files what it checks
 * @see urn:urn-smith-tools:docs-check:definition:dropped-facts
 */
export type DroppedFacts = DroppedFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:dropped-facts">;

/** The files that the docs map drops from copies from other projects, and every file in the repository, before URN Smith checks it */
export type UncheckedDroppedFacts = {
  dropped: UncheckedValues;
  files: UncheckedValues;
};

/**
 * The files that the docs map drops from copies from other projects, and every file in the repository
 *
 * @intent Gives dropped-files what it checks
 * @see urn:urn-smith-tools:docs-check:definition:dropped-facts
 */
export const DroppedFactsSchema: v.GenericSchema<unknown, DroppedFacts> = rt.define<DroppedFacts>("urn:urn-smith-tools:docs-check:definition:dropped-facts", rt.object({ dropped: ValuesSchema, files: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["dropped", "files"] }));

/**
 * A folder that needs no exemption, with whether it holds files other than Markdown and whether it has a README
 *
 * @intent Gives readme-required one folder
 * @see urn:urn-smith-tools:docs-check:definition:readme-folder
 */
export type ReadmeFolderFields = {
  readonly dir: string;
  readonly "other-files": boolean;
  readonly readme: boolean;
};

/**
 * A folder that needs no exemption, with whether it holds files other than Markdown and whether it has a README
 *
 * @intent Gives readme-required one folder
 * @see urn:urn-smith-tools:docs-check:definition:readme-folder
 */
export type ReadmeFolder = ReadmeFolderFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:readme-folder">;

/** A folder that needs no exemption, with whether it holds files other than Markdown and whether it has a README, before URN Smith checks it */
export type UncheckedReadmeFolder = {
  dir: string;
  "other-files": boolean;
  readme: boolean;
};

/**
 * A folder that needs no exemption, with whether it holds files other than Markdown and whether it has a README
 *
 * @intent Gives readme-required one folder
 * @see urn:urn-smith-tools:docs-check:definition:readme-folder
 */
export const ReadmeFolderSchema: v.GenericSchema<unknown, ReadmeFolder> = rt.define<ReadmeFolder>("urn:urn-smith-tools:docs-check:definition:readme-folder", rt.object({ dir: rt.string(), "other-files": rt.boolean(), readme: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["dir", "other-files", "readme"] }));

/**
 * The folders that readme-required checks, sorted
 *
 * @intent Lists each folder that may need a README
 * @see urn:urn-smith-tools:docs-check:definition:readme-folders
 */
export type ReadmeFolders = ReadonlyArray<ReadmeFolder> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:readme-folders">>;

/** The folders that readme-required checks, sorted, before URN Smith checks it */
export type UncheckedReadmeFolders = ReadonlyArray<UncheckedReadmeFolder> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:readme-folders">>;

/**
 * The folders that readme-required checks, sorted
 *
 * @intent Lists each folder that may need a README
 * @see urn:urn-smith-tools:docs-check:definition:readme-folders
 */
export const ReadmeFoldersSchema: v.GenericSchema<unknown, ReadmeFolders> = rt.define<ReadmeFolders>("urn:urn-smith-tools:docs-check:definition:readme-folders", rt.list(ReadmeFolderSchema));

/**
 * The folders that readme-required checks
 *
 * @intent Gives readme-required what it checks
 * @see urn:urn-smith-tools:docs-check:definition:folder-facts
 */
export type FolderFactsFields = {
  readonly folders: ReadmeFolders;
};

/**
 * The folders that readme-required checks
 *
 * @intent Gives readme-required what it checks
 * @see urn:urn-smith-tools:docs-check:definition:folder-facts
 */
export type FolderFacts = FolderFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:folder-facts">;

/** The folders that readme-required checks, before URN Smith checks it */
export type UncheckedFolderFacts = {
  folders: UncheckedReadmeFolders;
};

/**
 * The folders that readme-required checks
 *
 * @intent Gives readme-required what it checks
 * @see urn:urn-smith-tools:docs-check:definition:folder-facts
 */
export const FolderFactsSchema: v.GenericSchema<unknown, FolderFacts> = rt.define<FolderFacts>("urn:urn-smith-tools:docs-check:definition:folder-facts", rt.object({ folders: ReadmeFoldersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folders"] }));

/**
 * A doc and the paths that its links resolve to
 *
 * @intent Gives a check what one doc links
 * @see urn:urn-smith-tools:docs-check:definition:doc-targets
 */
export type DocTargetsFields = {
  readonly doc: string;
  readonly targets: Values;
};

/**
 * A doc and the paths that its links resolve to
 *
 * @intent Gives a check what one doc links
 * @see urn:urn-smith-tools:docs-check:definition:doc-targets
 */
export type DocTargets = DocTargetsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:doc-targets">;

/** A doc and the paths that its links resolve to, before URN Smith checks it */
export type UncheckedDocTargets = {
  doc: string;
  targets: UncheckedValues;
};

/**
 * A doc and the paths that its links resolve to
 *
 * @intent Gives a check what one doc links
 * @see urn:urn-smith-tools:docs-check:definition:doc-targets
 */
export const DocTargetsSchema: v.GenericSchema<unknown, DocTargets> = rt.define<DocTargets>("urn:urn-smith-tools:docs-check:definition:doc-targets", rt.object({ doc: rt.string(), targets: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["doc", "targets"] }));

/**
 * The docs and the paths that their links resolve to
 *
 * @intent Lists what each doc links
 * @see urn:urn-smith-tools:docs-check:definition:doc-targets-list
 */
export type DocTargetsList = ReadonlyArray<DocTargets> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:doc-targets-list">>;

/** The docs and the paths that their links resolve to, before URN Smith checks it */
export type UncheckedDocTargetsList = ReadonlyArray<UncheckedDocTargets> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:doc-targets-list">>;

/**
 * The docs and the paths that their links resolve to
 *
 * @intent Lists what each doc links
 * @see urn:urn-smith-tools:docs-check:definition:doc-targets-list
 */
export const DocTargetsListSchema: v.GenericSchema<unknown, DocTargetsList> = rt.define<DocTargetsList>("urn:urn-smith-tools:docs-check:definition:doc-targets-list", rt.list(DocTargetsSchema));

/**
 * A file that a README must list, with the root of the copy from another project that holds it, when one does
 *
 * @intent Gives readme-children one file to find in a README
 * @see urn:urn-smith-tools:docs-check:definition:listed-file
 */
export type ListedFileFields = {
  readonly path: string;
  readonly root?: string;
};

/**
 * A file that a README must list, with the root of the copy from another project that holds it, when one does
 *
 * @intent Gives readme-children one file to find in a README
 * @see urn:urn-smith-tools:docs-check:definition:listed-file
 */
export type ListedFile = ListedFileFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:listed-file">;

/** A file that a README must list, with the root of the copy from another project that holds it, when one does, before URN Smith checks it */
export type UncheckedListedFile = {
  path: string;
  root?: string;
};

/**
 * A file that a README must list, with the root of the copy from another project that holds it, when one does
 *
 * @intent Gives readme-children one file to find in a README
 * @see urn:urn-smith-tools:docs-check:definition:listed-file
 */
export const ListedFileSchema: v.GenericSchema<unknown, ListedFile> = rt.define<ListedFile>("urn:urn-smith-tools:docs-check:definition:listed-file", rt.object({ path: rt.string(), root: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path"] }));

/**
 * The files that a README must list, sorted
 *
 * @intent Lists each file that a README must link
 * @see urn:urn-smith-tools:docs-check:definition:listed-files
 */
export type ListedFiles = ReadonlyArray<ListedFile> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:listed-files">>;

/** The files that a README must list, sorted, before URN Smith checks it */
export type UncheckedListedFiles = ReadonlyArray<UncheckedListedFile> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:listed-files">>;

/**
 * The files that a README must list, sorted
 *
 * @intent Lists each file that a README must link
 * @see urn:urn-smith-tools:docs-check:definition:listed-files
 */
export const ListedFilesSchema: v.GenericSchema<unknown, ListedFiles> = rt.define<ListedFiles>("urn:urn-smith-tools:docs-check:definition:listed-files", rt.list(ListedFileSchema));

/**
 * Every file, the files and the folders with a README that a README must list, the docs sites, and what each README links
 *
 * @intent Gives readme-children what it checks
 * @see urn:urn-smith-tools:docs-check:definition:children-facts
 */
export type ChildrenFactsFields = {
  readonly files: Values;
  readonly entries: ListedFiles;
  readonly folders: Values;
  readonly sites: Values;
  readonly links: DocTargetsList;
};

/**
 * Every file, the files and the folders with a README that a README must list, the docs sites, and what each README links
 *
 * @intent Gives readme-children what it checks
 * @see urn:urn-smith-tools:docs-check:definition:children-facts
 */
export type ChildrenFacts = ChildrenFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:children-facts">;

/** Every file, the files and the folders with a README that a README must list, the docs sites, and what each README links, before URN Smith checks it */
export type UncheckedChildrenFacts = {
  files: UncheckedValues;
  entries: UncheckedListedFiles;
  folders: UncheckedValues;
  sites: UncheckedValues;
  links: UncheckedDocTargetsList;
};

/**
 * Every file, the files and the folders with a README that a README must list, the docs sites, and what each README links
 *
 * @intent Gives readme-children what it checks
 * @see urn:urn-smith-tools:docs-check:definition:children-facts
 */
export const ChildrenFactsSchema: v.GenericSchema<unknown, ChildrenFacts> = rt.define<ChildrenFacts>("urn:urn-smith-tools:docs-check:definition:children-facts", rt.object({ files: ValuesSchema, entries: ListedFilesSchema, folders: ValuesSchema, sites: ValuesSchema, links: DocTargetsListSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["files", "entries", "folders", "sites", "links"] }));

/**
 * A folder of a docs site, with its site, its pages, its child folders with an index, whether it has an index, and what that index links
 *
 * @intent Gives index-pages one folder of a site
 * @see urn:urn-smith-tools:docs-check:definition:site-folder
 */
export type SiteFolderFields = {
  readonly dir: string;
  readonly site: string;
  readonly pages: Values;
  readonly children: Values;
  readonly "has-index": boolean;
  readonly targets: Values;
};

/**
 * A folder of a docs site, with its site, its pages, its child folders with an index, whether it has an index, and what that index links
 *
 * @intent Gives index-pages one folder of a site
 * @see urn:urn-smith-tools:docs-check:definition:site-folder
 */
export type SiteFolder = SiteFolderFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:site-folder">;

/** A folder of a docs site, with its site, its pages, its child folders with an index, whether it has an index, and what that index links, before URN Smith checks it */
export type UncheckedSiteFolder = {
  dir: string;
  site: string;
  pages: UncheckedValues;
  children: UncheckedValues;
  "has-index": boolean;
  targets: UncheckedValues;
};

/**
 * A folder of a docs site, with its site, its pages, its child folders with an index, whether it has an index, and what that index links
 *
 * @intent Gives index-pages one folder of a site
 * @see urn:urn-smith-tools:docs-check:definition:site-folder
 */
export const SiteFolderSchema: v.GenericSchema<unknown, SiteFolder> = rt.define<SiteFolder>("urn:urn-smith-tools:docs-check:definition:site-folder", rt.object({ dir: rt.string(), site: rt.string(), pages: ValuesSchema, children: ValuesSchema, "has-index": rt.boolean(), targets: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["dir", "site", "pages", "children", "has-index", "targets"] }));

/**
 * The folders of the docs sites, sorted within each site
 *
 * @intent Lists each folder that may need an index
 * @see urn:urn-smith-tools:docs-check:definition:site-folders
 */
export type SiteFolders = ReadonlyArray<SiteFolder> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:site-folders">>;

/** The folders of the docs sites, sorted within each site, before URN Smith checks it */
export type UncheckedSiteFolders = ReadonlyArray<UncheckedSiteFolder> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:site-folders">>;

/**
 * The folders of the docs sites, sorted within each site
 *
 * @intent Lists each folder that may need an index
 * @see urn:urn-smith-tools:docs-check:definition:site-folders
 */
export const SiteFoldersSchema: v.GenericSchema<unknown, SiteFolders> = rt.define<SiteFolders>("urn:urn-smith-tools:docs-check:definition:site-folders", rt.list(SiteFolderSchema));

/**
 * The folders of the docs sites
 *
 * @intent Gives index-pages what it checks
 * @see urn:urn-smith-tools:docs-check:definition:index-facts
 */
export type IndexFactsFields = {
  readonly folders: SiteFolders;
};

/**
 * The folders of the docs sites
 *
 * @intent Gives index-pages what it checks
 * @see urn:urn-smith-tools:docs-check:definition:index-facts
 */
export type IndexFacts = IndexFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:index-facts">;

/** The folders of the docs sites, before URN Smith checks it */
export type UncheckedIndexFacts = {
  folders: UncheckedSiteFolders;
};

/**
 * The folders of the docs sites
 *
 * @intent Gives index-pages what it checks
 * @see urn:urn-smith-tools:docs-check:definition:index-facts
 */
export const IndexFactsSchema: v.GenericSchema<unknown, IndexFacts> = rt.define<IndexFacts>("urn:urn-smith-tools:docs-check:definition:index-facts", rt.object({ folders: SiteFoldersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folders"] }));

/**
 * A folder of decision records, with the names of its Markdown files, sorted
 *
 * @intent Gives record-numbers one folder of records
 * @see urn:urn-smith-tools:docs-check:definition:record-folder
 */
export type RecordFolderFields = {
  readonly dir: string;
  readonly names: Values;
};

/**
 * A folder of decision records, with the names of its Markdown files, sorted
 *
 * @intent Gives record-numbers one folder of records
 * @see urn:urn-smith-tools:docs-check:definition:record-folder
 */
export type RecordFolder = RecordFolderFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:record-folder">;

/** A folder of decision records, with the names of its Markdown files, sorted, before URN Smith checks it */
export type UncheckedRecordFolder = {
  dir: string;
  names: UncheckedValues;
};

/**
 * A folder of decision records, with the names of its Markdown files, sorted
 *
 * @intent Gives record-numbers one folder of records
 * @see urn:urn-smith-tools:docs-check:definition:record-folder
 */
export const RecordFolderSchema: v.GenericSchema<unknown, RecordFolder> = rt.define<RecordFolder>("urn:urn-smith-tools:docs-check:definition:record-folder", rt.object({ dir: rt.string(), names: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["dir", "names"] }));

/**
 * The folders of decision records
 *
 * @intent Lists each folder of records
 * @see urn:urn-smith-tools:docs-check:definition:record-folders
 */
export type RecordFolders = ReadonlyArray<RecordFolder> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:record-folders">>;

/** The folders of decision records, before URN Smith checks it */
export type UncheckedRecordFolders = ReadonlyArray<UncheckedRecordFolder> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:record-folders">>;

/**
 * The folders of decision records
 *
 * @intent Lists each folder of records
 * @see urn:urn-smith-tools:docs-check:definition:record-folders
 */
export const RecordFoldersSchema: v.GenericSchema<unknown, RecordFolders> = rt.define<RecordFolders>("urn:urn-smith-tools:docs-check:definition:record-folders", rt.list(RecordFolderSchema));

/**
 * The folders of decision records
 *
 * @intent Gives record-numbers what it checks
 * @see urn:urn-smith-tools:docs-check:definition:record-facts
 */
export type RecordFactsFields = {
  readonly folders: RecordFolders;
};

/**
 * The folders of decision records
 *
 * @intent Gives record-numbers what it checks
 * @see urn:urn-smith-tools:docs-check:definition:record-facts
 */
export type RecordFacts = RecordFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:record-facts">;

/** The folders of decision records, before URN Smith checks it */
export type UncheckedRecordFacts = {
  folders: UncheckedRecordFolders;
};

/**
 * The folders of decision records
 *
 * @intent Gives record-numbers what it checks
 * @see urn:urn-smith-tools:docs-check:definition:record-facts
 */
export const RecordFactsSchema: v.GenericSchema<unknown, RecordFacts> = rt.define<RecordFacts>("urn:urn-smith-tools:docs-check:definition:record-facts", rt.object({ folders: RecordFoldersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folders"] }));

/**
 * A link target or a code span of a doc
 *
 * @intent Names one reference that resolve-refs resolves
 * @see urn:urn-smith-tools:docs-check:definition:doc-ref
 */
export type DocRefFields = {
  readonly doc: string;
  readonly target: string;
};

/**
 * A link target or a code span of a doc
 *
 * @intent Names one reference that resolve-refs resolves
 * @see urn:urn-smith-tools:docs-check:definition:doc-ref
 */
export type DocRef = DocRefFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:doc-ref">;

/** A link target or a code span of a doc, before URN Smith checks it */
export type UncheckedDocRef = {
  doc: string;
  target: string;
};

/**
 * A link target or a code span of a doc
 *
 * @intent Names one reference that resolve-refs resolves
 * @see urn:urn-smith-tools:docs-check:definition:doc-ref
 */
export const DocRefSchema: v.GenericSchema<unknown, DocRef> = rt.define<DocRef>("urn:urn-smith-tools:docs-check:definition:doc-ref", rt.object({ doc: rt.string(), target: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["doc", "target"] }));

/**
 * The references of the docs, in their order
 *
 * @intent Lists each reference to resolve
 * @see urn:urn-smith-tools:docs-check:definition:doc-refs
 */
export type DocRefs = ReadonlyArray<DocRef> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:doc-refs">>;

/** The references of the docs, in their order, before URN Smith checks it */
export type UncheckedDocRefs = ReadonlyArray<UncheckedDocRef> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:doc-refs">>;

/**
 * The references of the docs, in their order
 *
 * @intent Lists each reference to resolve
 * @see urn:urn-smith-tools:docs-check:definition:doc-refs
 */
export const DocRefsSchema: v.GenericSchema<unknown, DocRefs> = rt.define<DocRefs>("urn:urn-smith-tools:docs-check:definition:doc-refs", rt.list(DocRefSchema));

/**
 * The code spans of the docs
 *
 * @intent Gives path-patterns what it reads
 * @see urn:urn-smith-tools:docs-check:definition:ref-list
 */
export type RefListFields = {
  readonly refs: DocRefs;
};

/**
 * The code spans of the docs
 *
 * @intent Gives path-patterns what it reads
 * @see urn:urn-smith-tools:docs-check:definition:ref-list
 */
export type RefList = RefListFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:ref-list">;

/** The code spans of the docs, before URN Smith checks it */
export type UncheckedRefList = {
  refs: UncheckedDocRefs;
};

/**
 * The code spans of the docs
 *
 * @intent Gives path-patterns what it reads
 * @see urn:urn-smith-tools:docs-check:definition:ref-list
 */
export const RefListSchema: v.GenericSchema<unknown, RefList> = rt.define<RefList>("urn:urn-smith-tools:docs-check:definition:ref-list", rt.object({ refs: DocRefsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["refs"] }));

/**
 * A code span that may name a path, with the path it names and the globs to match it against when it is a glob
 *
 * @intent Tells the shell what to match for one code span
 * @see urn:urn-smith-tools:docs-check:definition:path-pattern
 */
export type PathPatternFields = {
  readonly doc: string;
  readonly target: string;
  readonly trimmed: string;
  readonly globs: Values;
};

/**
 * A code span that may name a path, with the path it names and the globs to match it against when it is a glob
 *
 * @intent Tells the shell what to match for one code span
 * @see urn:urn-smith-tools:docs-check:definition:path-pattern
 */
export type PathPattern = PathPatternFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:path-pattern">;

/** A code span that may name a path, with the path it names and the globs to match it against when it is a glob, before URN Smith checks it */
export type UncheckedPathPattern = {
  doc: string;
  target: string;
  trimmed: string;
  globs: UncheckedValues;
};

/**
 * A code span that may name a path, with the path it names and the globs to match it against when it is a glob
 *
 * @intent Tells the shell what to match for one code span
 * @see urn:urn-smith-tools:docs-check:definition:path-pattern
 */
export const PathPatternSchema: v.GenericSchema<unknown, PathPattern> = rt.define<PathPattern>("urn:urn-smith-tools:docs-check:definition:path-pattern", rt.object({ doc: rt.string(), target: rt.string(), trimmed: rt.string(), globs: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["doc", "target", "trimmed", "globs"] }));

/**
 * The code spans that may name a path, in their order
 *
 * @intent Lists what the shell matches
 * @see urn:urn-smith-tools:docs-check:definition:path-patterns
 */
export type PathPatterns = ReadonlyArray<PathPattern> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:path-patterns">>;

/** The code spans that may name a path, in their order, before URN Smith checks it */
export type UncheckedPathPatterns = ReadonlyArray<UncheckedPathPattern> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:path-patterns">>;

/**
 * The code spans that may name a path, in their order
 *
 * @intent Lists what the shell matches
 * @see urn:urn-smith-tools:docs-check:definition:path-patterns
 */
export const PathPatternsSchema: v.GenericSchema<unknown, PathPatterns> = rt.define<PathPatterns>("urn:urn-smith-tools:docs-check:definition:path-patterns", rt.list(PathPatternSchema));

/**
 * A code span of a doc, whether it names a file that a tool writes, and whether its glob matches a file or a folder
 *
 * @intent Gives resolve-refs what the shell matched for one code span
 * @see urn:urn-smith-tools:docs-check:definition:path-fact
 */
export type PathFactFields = {
  readonly doc: string;
  readonly target: string;
  readonly output: boolean;
  readonly "glob-found": boolean;
};

/**
 * A code span of a doc, whether it names a file that a tool writes, and whether its glob matches a file or a folder
 *
 * @intent Gives resolve-refs what the shell matched for one code span
 * @see urn:urn-smith-tools:docs-check:definition:path-fact
 */
export type PathFact = PathFactFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:path-fact">;

/** A code span of a doc, whether it names a file that a tool writes, and whether its glob matches a file or a folder, before URN Smith checks it */
export type UncheckedPathFact = {
  doc: string;
  target: string;
  output: boolean;
  "glob-found": boolean;
};

/**
 * A code span of a doc, whether it names a file that a tool writes, and whether its glob matches a file or a folder
 *
 * @intent Gives resolve-refs what the shell matched for one code span
 * @see urn:urn-smith-tools:docs-check:definition:path-fact
 */
export const PathFactSchema: v.GenericSchema<unknown, PathFact> = rt.define<PathFact>("urn:urn-smith-tools:docs-check:definition:path-fact", rt.object({ doc: rt.string(), target: rt.string(), output: rt.boolean(), "glob-found": rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["doc", "target", "output", "glob-found"] }));

/**
 * The code spans of the docs, with what the shell matched
 *
 * @intent Lists each code span to resolve
 * @see urn:urn-smith-tools:docs-check:definition:path-facts
 */
export type PathFacts = ReadonlyArray<PathFact> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:path-facts">>;

/** The code spans of the docs, with what the shell matched, before URN Smith checks it */
export type UncheckedPathFacts = ReadonlyArray<UncheckedPathFact> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:path-facts">>;

/**
 * The code spans of the docs, with what the shell matched
 *
 * @intent Lists each code span to resolve
 * @see urn:urn-smith-tools:docs-check:definition:path-facts
 */
export const PathFactsSchema: v.GenericSchema<unknown, PathFacts> = rt.define<PathFacts>("urn:urn-smith-tools:docs-check:definition:path-facts", rt.list(PathFactSchema));

/**
 * Every file and folder, the docs sites, the URL of the repository, and the links and code spans to resolve
 *
 * @intent Gives resolve-refs what it reads
 * @see urn:urn-smith-tools:docs-check:definition:resolve-facts
 */
export type ResolveFactsFields = {
  readonly files: Values;
  readonly dirs: Values;
  readonly sites: Values;
  readonly "repo-url"?: string;
  readonly links: DocRefs;
  readonly paths: PathFacts;
};

/**
 * Every file and folder, the docs sites, the URL of the repository, and the links and code spans to resolve
 *
 * @intent Gives resolve-refs what it reads
 * @see urn:urn-smith-tools:docs-check:definition:resolve-facts
 */
export type ResolveFacts = ResolveFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:resolve-facts">;

/** Every file and folder, the docs sites, the URL of the repository, and the links and code spans to resolve, before URN Smith checks it */
export type UncheckedResolveFacts = {
  files: UncheckedValues;
  dirs: UncheckedValues;
  sites: UncheckedValues;
  "repo-url"?: string;
  links: UncheckedDocRefs;
  paths: UncheckedPathFacts;
};

/**
 * Every file and folder, the docs sites, the URL of the repository, and the links and code spans to resolve
 *
 * @intent Gives resolve-refs what it reads
 * @see urn:urn-smith-tools:docs-check:definition:resolve-facts
 */
export const ResolveFactsSchema: v.GenericSchema<unknown, ResolveFacts> = rt.define<ResolveFacts>("urn:urn-smith-tools:docs-check:definition:resolve-facts", rt.object({ files: ValuesSchema, dirs: ValuesSchema, sites: ValuesSchema, "repo-url": rt.string(), links: DocRefsSchema, paths: PathFactsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["files", "dirs", "sites", "links", "paths"] }));

/**
 * A link of a doc, the path it resolves to when it names one, and whether it points at the repository on GitHub
 *
 * @intent Tells a check where one link leads
 * @see urn:urn-smith-tools:docs-check:definition:resolved-link
 */
export type ResolvedLinkFields = {
  readonly doc: string;
  readonly target: string;
  readonly resolved?: string;
  readonly "on-github": boolean;
};

/**
 * A link of a doc, the path it resolves to when it names one, and whether it points at the repository on GitHub
 *
 * @intent Tells a check where one link leads
 * @see urn:urn-smith-tools:docs-check:definition:resolved-link
 */
export type ResolvedLink = ResolvedLinkFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:resolved-link">;

/** A link of a doc, the path it resolves to when it names one, and whether it points at the repository on GitHub, before URN Smith checks it */
export type UncheckedResolvedLink = {
  doc: string;
  target: string;
  resolved?: string;
  "on-github": boolean;
};

/**
 * A link of a doc, the path it resolves to when it names one, and whether it points at the repository on GitHub
 *
 * @intent Tells a check where one link leads
 * @see urn:urn-smith-tools:docs-check:definition:resolved-link
 */
export const ResolvedLinkSchema: v.GenericSchema<unknown, ResolvedLink> = rt.define<ResolvedLink>("urn:urn-smith-tools:docs-check:definition:resolved-link", rt.object({ doc: rt.string(), target: rt.string(), resolved: rt.string(), "on-github": rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["doc", "target", "on-github"] }));

/**
 * The links of the docs, in their order
 *
 * @intent Lists where each link leads
 * @see urn:urn-smith-tools:docs-check:definition:resolved-links
 */
export type ResolvedLinks = ReadonlyArray<ResolvedLink> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:resolved-links">>;

/** The links of the docs, in their order, before URN Smith checks it */
export type UncheckedResolvedLinks = ReadonlyArray<UncheckedResolvedLink> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:resolved-links">>;

/**
 * The links of the docs, in their order
 *
 * @intent Lists where each link leads
 * @see urn:urn-smith-tools:docs-check:definition:resolved-links
 */
export const ResolvedLinksSchema: v.GenericSchema<unknown, ResolvedLinks> = rt.define<ResolvedLinks>("urn:urn-smith-tools:docs-check:definition:resolved-links", rt.list(ResolvedLinkSchema));

/**
 * A code span of a doc, whether it names a path, whether that path exists, and the path it resolves to
 *
 * @intent Tells a check what one code span names
 * @see urn:urn-smith-tools:docs-check:definition:resolved-path
 */
export type ResolvedPathFields = {
  readonly doc: string;
  readonly target: string;
  readonly checked: boolean;
  readonly found: boolean;
  readonly resolved?: string;
};

/**
 * A code span of a doc, whether it names a path, whether that path exists, and the path it resolves to
 *
 * @intent Tells a check what one code span names
 * @see urn:urn-smith-tools:docs-check:definition:resolved-path
 */
export type ResolvedPath = ResolvedPathFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:resolved-path">;

/** A code span of a doc, whether it names a path, whether that path exists, and the path it resolves to, before URN Smith checks it */
export type UncheckedResolvedPath = {
  doc: string;
  target: string;
  checked: boolean;
  found: boolean;
  resolved?: string;
};

/**
 * A code span of a doc, whether it names a path, whether that path exists, and the path it resolves to
 *
 * @intent Tells a check what one code span names
 * @see urn:urn-smith-tools:docs-check:definition:resolved-path
 */
export const ResolvedPathSchema: v.GenericSchema<unknown, ResolvedPath> = rt.define<ResolvedPath>("urn:urn-smith-tools:docs-check:definition:resolved-path", rt.object({ doc: rt.string(), target: rt.string(), checked: rt.boolean(), found: rt.boolean(), resolved: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["doc", "target", "checked", "found"] }));

/**
 * The code spans of the docs, in their order
 *
 * @intent Lists what each code span names
 * @see urn:urn-smith-tools:docs-check:definition:resolved-paths
 */
export type ResolvedPaths = ReadonlyArray<ResolvedPath> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:resolved-paths">>;

/** The code spans of the docs, in their order, before URN Smith checks it */
export type UncheckedResolvedPaths = ReadonlyArray<UncheckedResolvedPath> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:resolved-paths">>;

/**
 * The code spans of the docs, in their order
 *
 * @intent Lists what each code span names
 * @see urn:urn-smith-tools:docs-check:definition:resolved-paths
 */
export const ResolvedPathsSchema: v.GenericSchema<unknown, ResolvedPaths> = rt.define<ResolvedPaths>("urn:urn-smith-tools:docs-check:definition:resolved-paths", rt.list(ResolvedPathSchema));

/**
 * Where each link leads and what each code span names
 *
 * @intent Holds the result of resolve-refs
 * @see urn:urn-smith-tools:docs-check:definition:resolved-refs
 */
export type ResolvedRefsFields = {
  readonly links: ResolvedLinks;
  readonly paths: ResolvedPaths;
};

/**
 * Where each link leads and what each code span names
 *
 * @intent Holds the result of resolve-refs
 * @see urn:urn-smith-tools:docs-check:definition:resolved-refs
 */
export type ResolvedRefs = ResolvedRefsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:resolved-refs">;

/** Where each link leads and what each code span names, before URN Smith checks it */
export type UncheckedResolvedRefs = {
  links: UncheckedResolvedLinks;
  paths: UncheckedResolvedPaths;
};

/**
 * Where each link leads and what each code span names
 *
 * @intent Holds the result of resolve-refs
 * @see urn:urn-smith-tools:docs-check:definition:resolved-refs
 */
export const ResolvedRefsSchema: v.GenericSchema<unknown, ResolvedRefs> = rt.define<ResolvedRefs>("urn:urn-smith-tools:docs-check:definition:resolved-refs", rt.object({ links: ResolvedLinksSchema, paths: ResolvedPathsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["links", "paths"] }));

/**
 * A code span of a doc, its line, whether it names a path, and whether that path exists
 *
 * @intent Gives link-problems one code span
 * @see urn:urn-smith-tools:docs-check:definition:path-check
 */
export type PathCheckFields = {
  readonly target: string;
  readonly line: Count;
  readonly checked: boolean;
  readonly found: boolean;
};

/**
 * A code span of a doc, its line, whether it names a path, and whether that path exists
 *
 * @intent Gives link-problems one code span
 * @see urn:urn-smith-tools:docs-check:definition:path-check
 */
export type PathCheck = PathCheckFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:path-check">;

/** A code span of a doc, its line, whether it names a path, and whether that path exists, before URN Smith checks it */
export type UncheckedPathCheck = {
  target: string;
  line: UncheckedCount;
  checked: boolean;
  found: boolean;
};

/**
 * A code span of a doc, its line, whether it names a path, and whether that path exists
 *
 * @intent Gives link-problems one code span
 * @see urn:urn-smith-tools:docs-check:definition:path-check
 */
export const PathCheckSchema: v.GenericSchema<unknown, PathCheck> = rt.define<PathCheck>("urn:urn-smith-tools:docs-check:definition:path-check", rt.object({ target: rt.string(), line: CountSchema, checked: rt.boolean(), found: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["target", "line", "checked", "found"] }));

/**
 * The code spans of a doc, in their order
 *
 * @intent Lists each code span that link-problems checks
 * @see urn:urn-smith-tools:docs-check:definition:path-checks
 */
export type PathChecks = ReadonlyArray<PathCheck> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:path-checks">>;

/** The code spans of a doc, in their order, before URN Smith checks it */
export type UncheckedPathChecks = ReadonlyArray<UncheckedPathCheck> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:path-checks">>;

/**
 * The code spans of a doc, in their order
 *
 * @intent Lists each code span that link-problems checks
 * @see urn:urn-smith-tools:docs-check:definition:path-checks
 */
export const PathChecksSchema: v.GenericSchema<unknown, PathChecks> = rt.define<PathChecks>("urn:urn-smith-tools:docs-check:definition:path-checks", rt.list(PathCheckSchema));

/**
 * A doc with its links and code spans, whether it is in a docs site, whether it is a README, and the URL of the repository
 *
 * @intent Gives link-problems what it checks
 * @see urn:urn-smith-tools:docs-check:definition:link-problem-facts
 */
export type LinkProblemFactsFields = {
  readonly path: string;
  readonly "in-site": boolean;
  readonly readme: boolean;
  readonly "repo-url"?: string;
  readonly links: CodeLinks;
  readonly paths: PathChecks;
};

/**
 * A doc with its links and code spans, whether it is in a docs site, whether it is a README, and the URL of the repository
 *
 * @intent Gives link-problems what it checks
 * @see urn:urn-smith-tools:docs-check:definition:link-problem-facts
 */
export type LinkProblemFacts = LinkProblemFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:link-problem-facts">;

/** A doc with its links and code spans, whether it is in a docs site, whether it is a README, and the URL of the repository, before URN Smith checks it */
export type UncheckedLinkProblemFacts = {
  path: string;
  "in-site": boolean;
  readme: boolean;
  "repo-url"?: string;
  links: UncheckedCodeLinks;
  paths: UncheckedPathChecks;
};

/**
 * A doc with its links and code spans, whether it is in a docs site, whether it is a README, and the URL of the repository
 *
 * @intent Gives link-problems what it checks
 * @see urn:urn-smith-tools:docs-check:definition:link-problem-facts
 */
export const LinkProblemFactsSchema: v.GenericSchema<unknown, LinkProblemFacts> = rt.define<LinkProblemFacts>("urn:urn-smith-tools:docs-check:definition:link-problem-facts", rt.object({ path: rt.string(), "in-site": rt.boolean(), readme: rt.boolean(), "repo-url": rt.string(), links: CodeLinksSchema, paths: PathChecksSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "in-site", "readme", "links", "paths"] }));

/**
 * The version of the format of docs-map.yml
 *
 * @intent Refuses a file of a format that docs-check does not know
 * @see urn:urn-smith-tools:docs-check:definition:map-version
 */
export type MapVersion = rt.Decimal & v.Brand<"urn:urn-smith-tools:docs-check:definition:map-version">;

/** The version of the format of docs-map.yml, before URN Smith checks it */
export type UncheckedMapVersion = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:map-version">>;

/**
 * The version of the format of docs-map.yml
 *
 * @intent Refuses a file of a format that docs-check does not know
 * @see urn:urn-smith-tools:docs-check:definition:map-version
 */
export const MapVersionSchema: v.GenericSchema<unknown, MapVersion> = rt.define<MapVersion>("urn:urn-smith-tools:docs-check:definition:map-version", rt.decimal(), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * The https address of the repository on GitHub, with no slash at its end
 *
 * @intent Lets docs-check tell a link to its own repository
 * @see urn:urn-smith-tools:docs-check:definition:repo-url
 */
export type RepoUrl = string & v.Brand<"urn:urn-smith-tools:docs-check:definition:repo-url">;

/** The https address of the repository on GitHub, with no slash at its end, before URN Smith checks it */
export type UncheckedRepoUrl = string & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:repo-url">>;

/**
 * The https address of the repository on GitHub, with no slash at its end
 *
 * @intent Lets docs-check tell a link to its own repository
 * @see urn:urn-smith-tools:docs-check:definition:repo-url
 */
export const RepoUrlSchema: v.GenericSchema<unknown, RepoUrl> = rt.define<RepoUrl>("urn:urn-smith-tools:docs-check:definition:repo-url", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "https://[^\\p{Z}\\p{Cc}]+[^/]" }));

/**
 * A path from the root of the repository, with a slash at its start and no wildcard
 *
 * @intent Names one file that must not come back in a copy
 * @see urn:urn-smith-tools:docs-check:definition:dropped-path
 */
export type DroppedPath = string & v.Brand<"urn:urn-smith-tools:docs-check:definition:dropped-path">;

/** A path from the root of the repository, with a slash at its start and no wildcard, before URN Smith checks it */
export type UncheckedDroppedPath = string & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:dropped-path">>;

/**
 * A path from the root of the repository, with a slash at its start and no wildcard
 *
 * @intent Names one file that must not come back in a copy
 * @see urn:urn-smith-tools:docs-check:definition:dropped-path
 */
export const DroppedPathSchema: v.GenericSchema<unknown, DroppedPath> = rt.define<DroppedPath>("urn:urn-smith-tools:docs-check:definition:dropped-path", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "/[^*?\\[]+" }));

/**
 * The files that were dropped from the copies of other projects
 *
 * @intent Keeps a dropped file out of each update of its copy
 * @see urn:urn-smith-tools:docs-check:definition:dropped-paths
 */
export type DroppedPaths = ReadonlyArray<DroppedPath> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:dropped-paths">>;

/** The files that were dropped from the copies of other projects, before URN Smith checks it */
export type UncheckedDroppedPaths = ReadonlyArray<UncheckedDroppedPath> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:dropped-paths">>;

/**
 * The files that were dropped from the copies of other projects
 *
 * @intent Keeps a dropped file out of each update of its copy
 * @see urn:urn-smith-tools:docs-check:definition:dropped-paths
 */
export const DroppedPathsSchema: v.GenericSchema<unknown, DroppedPaths> = rt.define<DroppedPaths>("urn:urn-smith-tools:docs-check:definition:dropped-paths", rt.list(DroppedPathSchema));

/**
 * The fewest words of a sentence that docs-check compares
 *
 * @intent Lets short sentences repeat
 * @see urn:urn-smith-tools:docs-check:definition:word-count
 */
export type WordCount = rt.Decimal & v.Brand<"urn:urn-smith-tools:docs-check:definition:word-count">;

/** The fewest words of a sentence that docs-check compares, before URN Smith checks it */
export type UncheckedWordCount = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:word-count">>;

/**
 * The fewest words of a sentence that docs-check compares
 *
 * @intent Lets short sentences repeat
 * @see urn:urn-smith-tools:docs-check:definition:word-count
 */
export const WordCountSchema: v.GenericSchema<unknown, WordCount> = rt.define<WordCount>("urn:urn-smith-tools:docs-check:definition:word-count", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * The folder of the decision records of the repository, the folders of the records of its products, and the patterns of the files whose change needs a record
 *
 * @intent Tells docs-check where records live and when to ask for one
 * @see urn:urn-smith-tools:docs-check:definition:decision-settings
 */
export type DecisionSettingsFields = {
  readonly dir: string;
  readonly dirs?: Values;
  readonly triggers: Values;
};

/**
 * The folder of the decision records of the repository, the folders of the records of its products, and the patterns of the files whose change needs a record
 *
 * @intent Tells docs-check where records live and when to ask for one
 * @see urn:urn-smith-tools:docs-check:definition:decision-settings
 */
export type DecisionSettings = DecisionSettingsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:decision-settings">;

/** The folder of the decision records of the repository, the folders of the records of its products, and the patterns of the files whose change needs a record, before URN Smith checks it */
export type UncheckedDecisionSettings = {
  dir: string;
  dirs?: UncheckedValues;
  triggers: UncheckedValues;
};

/**
 * The folder of the decision records of the repository, the folders of the records of its products, and the patterns of the files whose change needs a record
 *
 * @intent Tells docs-check where records live and when to ask for one
 * @see urn:urn-smith-tools:docs-check:definition:decision-settings
 */
export const DecisionSettingsSchema: v.GenericSchema<unknown, DecisionSettings> = rt.define<DecisionSettings>("urn:urn-smith-tools:docs-check:definition:decision-settings", rt.object({ dir: rt.string(), dirs: ValuesSchema, triggers: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["dir", "triggers"] }));

/**
 * The patterns of the files of one drift rule, and the patterns of the docs that must change with them when any doc that links them is not enough
 *
 * @intent Ties a set of files to its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-setting
 */
export type DriftSettingFields = {
  readonly paths: Values;
  readonly docs?: Values;
};

/**
 * The patterns of the files of one drift rule, and the patterns of the docs that must change with them when any doc that links them is not enough
 *
 * @intent Ties a set of files to its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-setting
 */
export type DriftSetting = DriftSettingFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:drift-setting">;

/** The patterns of the files of one drift rule, and the patterns of the docs that must change with them when any doc that links them is not enough, before URN Smith checks it */
export type UncheckedDriftSetting = {
  paths: UncheckedValues;
  docs?: UncheckedValues;
};

/**
 * The patterns of the files of one drift rule, and the patterns of the docs that must change with them when any doc that links them is not enough
 *
 * @intent Ties a set of files to its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-setting
 */
export const DriftSettingSchema: v.GenericSchema<unknown, DriftSetting> = rt.define<DriftSetting>("urn:urn-smith-tools:docs-check:definition:drift-setting", rt.object({ paths: ValuesSchema, docs: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["paths"] }));

/**
 * The drift rules of the repository
 *
 * @intent Holds each set of files that must change together with its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-settings
 */
export type DriftSettings = ReadonlyArray<DriftSetting> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:drift-settings">>;

/** The drift rules of the repository, before URN Smith checks it */
export type UncheckedDriftSettings = ReadonlyArray<UncheckedDriftSetting> & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:drift-settings">>;

/**
 * The drift rules of the repository
 *
 * @intent Holds each set of files that must change together with its docs
 * @see urn:urn-smith-tools:docs-check:definition:drift-settings
 */
export const DriftSettingsSchema: v.GenericSchema<unknown, DriftSettings> = rt.define<DriftSettings>("urn:urn-smith-tools:docs-check:definition:drift-settings", rt.list(DriftSettingSchema));

/**
 * The fewest words of a sentence that docs-check compares, and the patterns of the docs that it leaves out
 *
 * @intent Sets when a repeated sentence is a problem
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-settings
 */
export type DuplicateSettingsFields = {
  readonly "min-words": WordCount;
  readonly exempt: Values;
};

/**
 * The fewest words of a sentence that docs-check compares, and the patterns of the docs that it leaves out
 *
 * @intent Sets when a repeated sentence is a problem
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-settings
 */
export type DuplicateSettings = DuplicateSettingsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:duplicate-settings">;

/** The fewest words of a sentence that docs-check compares, and the patterns of the docs that it leaves out, before URN Smith checks it */
export type UncheckedDuplicateSettings = {
  "min-words": UncheckedWordCount;
  exempt: UncheckedValues;
};

/**
 * The fewest words of a sentence that docs-check compares, and the patterns of the docs that it leaves out
 *
 * @intent Sets when a repeated sentence is a problem
 * @see urn:urn-smith-tools:docs-check:definition:duplicate-settings
 */
export const DuplicateSettingsSchema: v.GenericSchema<unknown, DuplicateSettings> = rt.define<DuplicateSettings>("urn:urn-smith-tools:docs-check:definition:duplicate-settings", rt.object({ "min-words": WordCountSchema, exempt: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["min-words", "exempt"] }));

/**
 * The settings of docs-map.yml, with a hyphen for each underscore in a name
 *
 * @intent Refuses a file that docs-check cannot read, and names each problem in it
 * @see urn:urn-smith-tools:docs-check:definition:docs-map
 */
export type DocsMapFields = {
  readonly version: MapVersion;
  readonly mode: Mode;
  readonly "repo-url"?: RepoUrl;
  readonly sites: Values;
  readonly decisions: DecisionSettings;
  readonly "readme-optional": Values;
  readonly unlisted: Values;
  readonly vendored?: Values;
  readonly "vendored-dropped"?: DroppedPaths;
  readonly drift: DriftSettings;
  readonly duplicates: DuplicateSettings;
};

/**
 * The settings of docs-map.yml, with a hyphen for each underscore in a name
 *
 * @intent Refuses a file that docs-check cannot read, and names each problem in it
 * @see urn:urn-smith-tools:docs-check:definition:docs-map
 */
export type DocsMap = DocsMapFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:docs-map">;

/** The settings of docs-map.yml, with a hyphen for each underscore in a name, before URN Smith checks it */
export type UncheckedDocsMap = {
  version: UncheckedMapVersion;
  mode: UncheckedMode;
  "repo-url"?: UncheckedRepoUrl;
  sites: UncheckedValues;
  decisions: UncheckedDecisionSettings;
  "readme-optional": UncheckedValues;
  unlisted: UncheckedValues;
  vendored?: UncheckedValues;
  "vendored-dropped"?: UncheckedDroppedPaths;
  drift: UncheckedDriftSettings;
  duplicates: UncheckedDuplicateSettings;
};

/**
 * The settings of docs-map.yml, with a hyphen for each underscore in a name
 *
 * @intent Refuses a file that docs-check cannot read, and names each problem in it
 * @see urn:urn-smith-tools:docs-check:definition:docs-map
 */
export const DocsMapSchema: v.GenericSchema<unknown, DocsMap> = rt.define<DocsMap>("urn:urn-smith-tools:docs-check:definition:docs-map", rt.object({ version: MapVersionSchema, mode: ModeSchema, "repo-url": RepoUrlSchema, sites: ValuesSchema, decisions: DecisionSettingsSchema, "readme-optional": ValuesSchema, unlisted: ValuesSchema, vendored: ValuesSchema, "vendored-dropped": DroppedPathsSchema, drift: DriftSettingsSchema, duplicates: DuplicateSettingsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["version", "mode", "sites", "decisions", "readme-optional", "unlisted", "drift", "duplicates"] }));

/**
 * The settings at the base and at the head of a pull request
 *
 * @intent Lets docs-check choose which settings a pull request can change
 * @see urn:urn-smith-tools:docs-check:definition:settings-pair
 */
export type SettingsPairFields = {
  readonly base: DocsMap;
  readonly head: DocsMap;
};

/**
 * The settings at the base and at the head of a pull request
 *
 * @intent Lets docs-check choose which settings a pull request can change
 * @see urn:urn-smith-tools:docs-check:definition:settings-pair
 */
export type SettingsPair = SettingsPairFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:settings-pair">;

/** The settings at the base and at the head of a pull request, before URN Smith checks it */
export type UncheckedSettingsPair = {
  base: UncheckedDocsMap;
  head: UncheckedDocsMap;
};

/**
 * The settings at the base and at the head of a pull request
 *
 * @intent Lets docs-check choose which settings a pull request can change
 * @see urn:urn-smith-tools:docs-check:definition:settings-pair
 */
export const SettingsPairSchema: v.GenericSchema<unknown, SettingsPair> = rt.define<SettingsPair>("urn:urn-smith-tools:docs-check:definition:settings-pair", rt.object({ base: DocsMapSchema, head: DocsMapSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["base", "head"] }));

/**
 * The file that docs-check writes for the next step, with its mode, the commits that it compared, or only the head when there was no base, and the problems that it found, with a hyphen for each underscore in a name
 *
 * @intent Lets the next step read only a report that docs-check wrote
 * @see urn:urn-smith-tools:docs-check:definition:report
 */
export type ReportFields = {
  readonly "schema-version": MapVersion;
  readonly mode: Mode;
  readonly base?: string;
  readonly head: string;
  readonly failures: Failures;
};

/**
 * The file that docs-check writes for the next step, with its mode, the commits that it compared, or only the head when there was no base, and the problems that it found, with a hyphen for each underscore in a name
 *
 * @intent Lets the next step read only a report that docs-check wrote
 * @see urn:urn-smith-tools:docs-check:definition:report
 */
export type Report = ReportFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:report">;

/** The file that docs-check writes for the next step, with its mode, the commits that it compared, or only the head when there was no base, and the problems that it found, with a hyphen for each underscore in a name, before URN Smith checks it */
export type UncheckedReport = {
  "schema-version": UncheckedMapVersion;
  mode: UncheckedMode;
  base?: string;
  head: string;
  failures: UncheckedFailures;
};

/**
 * The file that docs-check writes for the next step, with its mode, the commits that it compared, or only the head when there was no base, and the problems that it found, with a hyphen for each underscore in a name
 *
 * @intent Lets the next step read only a report that docs-check wrote
 * @see urn:urn-smith-tools:docs-check:definition:report
 */
export const ReportSchema: v.GenericSchema<unknown, Report> = rt.define<Report>("urn:urn-smith-tools:docs-check:definition:report", rt.object({ "schema-version": MapVersionSchema, mode: ModeSchema, base: rt.string(), head: rt.string(), failures: FailuresSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["schema-version", "mode", "head", "failures"] }));

/**
 * The mode of docs-check, how many problems it found, and the labels of the pull request
 *
 * @intent Gives pr-status what it decides
 * @see urn:urn-smith-tools:docs-check:definition:status-facts
 */
export type StatusFactsFields = {
  readonly mode: Mode;
  readonly problems: Count;
  readonly labels: Values;
};

/**
 * The mode of docs-check, how many problems it found, and the labels of the pull request
 *
 * @intent Gives pr-status what it decides
 * @see urn:urn-smith-tools:docs-check:definition:status-facts
 */
export type StatusFacts = StatusFactsFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:status-facts">;

/** The mode of docs-check, how many problems it found, and the labels of the pull request, before URN Smith checks it */
export type UncheckedStatusFacts = {
  mode: UncheckedMode;
  problems: UncheckedCount;
  labels: UncheckedValues;
};

/**
 * The mode of docs-check, how many problems it found, and the labels of the pull request
 *
 * @intent Gives pr-status what it decides
 * @see urn:urn-smith-tools:docs-check:definition:status-facts
 */
export const StatusFactsSchema: v.GenericSchema<unknown, StatusFacts> = rt.define<StatusFacts>("urn:urn-smith-tools:docs-check:definition:status-facts", rt.object({ mode: ModeSchema, problems: CountSchema, labels: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["mode", "problems", "labels"] }));

/**
 * The state of the commit status of docs-check
 *
 * @intent Names the two states that docs-check sets
 * @see urn:urn-smith-tools:docs-check:definition:status-state
 */
export type StatusState = string & v.Brand<"urn:urn-smith-tools:docs-check:definition:status-state">;

/** The state of the commit status of docs-check, before URN Smith checks it */
export type UncheckedStatusState = string & Partial<v.Brand<"urn:urn-smith-tools:docs-check:definition:status-state">>;

/**
 * The state of the commit status of docs-check
 *
 * @intent Names the two states that docs-check sets
 * @see urn:urn-smith-tools:docs-check:definition:status-state
 */
export const StatusStateSchema: v.GenericSchema<unknown, StatusState> = rt.define<StatusState>("urn:urn-smith-tools:docs-check:definition:status-state", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["success", "failure"] }));

/**
 * The docs label of a pull request with its color, its stale docs labels, and the state and description of its commit status
 *
 * @intent Tells the shell what to change on the pull request
 * @see urn:urn-smith-tools:docs-check:definition:pr-status
 */
export type PrStatusFields = {
  readonly label: string;
  readonly color: string;
  readonly stale: Values;
  readonly state: StatusState;
  readonly description: string;
};

/**
 * The docs label of a pull request with its color, its stale docs labels, and the state and description of its commit status
 *
 * @intent Tells the shell what to change on the pull request
 * @see urn:urn-smith-tools:docs-check:definition:pr-status
 */
export type PrStatus = PrStatusFields & rt.Checked<"urn:urn-smith-tools:docs-check:definition:pr-status">;

/** The docs label of a pull request with its color, its stale docs labels, and the state and description of its commit status, before URN Smith checks it */
export type UncheckedPrStatus = {
  label: string;
  color: string;
  stale: UncheckedValues;
  state: UncheckedStatusState;
  description: string;
};

/**
 * The docs label of a pull request with its color, its stale docs labels, and the state and description of its commit status
 *
 * @intent Tells the shell what to change on the pull request
 * @see urn:urn-smith-tools:docs-check:definition:pr-status
 */
export const PrStatusSchema: v.GenericSchema<unknown, PrStatus> = rt.define<PrStatus>("urn:urn-smith-tools:docs-check:definition:pr-status", rt.object({ label: rt.string(), color: rt.string(), stale: ValuesSchema, state: StatusStateSchema, description: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["label", "color", "stale", "state", "description"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface DocsCheckImplementation {
  /**
   * The settings at the base, with the address of the repository at the head when the head has one
   *
   * @intent Lets a pull request change the address of the repository, and no other setting
   * @see urn:urn-smith-tools:docs-check:operation:settings-in-use
   */
  settingsInUse(input: SettingsPairFields): UncheckedDocsMap;
  /**
   * A Markdown file split into prose and fenced lines, without its frontmatter, with the links and code spans of its prose
   *
   * @intent Lets each docs rule read only the prose of a file
   * @see urn:urn-smith-tools:docs-check:operation:parse-doc
   */
  parseDoc(input: MarkdownTextFields): UncheckedDoc;
  /**
   * The headings, lists, paragraphs, tables and other blocks of the prose of a Markdown file
   *
   * @intent Lets the shape rules read a file block by block
   * @see urn:urn-smith-tools:docs-check:operation:doc-blocks
   */
  docBlocks(input: DocFields): UncheckedBlocks;
  /**
   * A line of Markdown without its markup, case and punctuation
   *
   * @intent Lets docs-check find the same fact written in two places
   * @see urn:urn-smith-tools:docs-check:operation:plain-text
   */
  plainText(input: MarkdownTextFields): string;
  /**
   * The comment that docs-check writes on a pull request, with its verdict and its problems grouped by rule
   *
   * @intent Tells the author which docs to fix and how
   * @see urn:urn-smith-tools:docs-check:operation:docs-comment
   */
  docsComment(input: CommentFactsFields): string;
  /**
   * The problems in the order of their rule, then their path, then their line
   *
   * @intent Lists the problems in the same order on every run
   * @see urn:urn-smith-tools:docs-check:operation:sort-failures
   */
  sortFailures(input: FailureSetFields): UncheckedFailures;
  /**
   * The problem in the shape of a README, an index or a page, or none
   *
   * @intent Keeps each README, index and page in the shape of its layer
   * @see urn:urn-smith-tools:docs-check:operation:doc-shape
   */
  docShape(input: ShapeFactsFields): UncheckedFailures;
  /**
   * The problems in the status, date, pull request link, sections, options and code links of a decision record
   *
   * @intent Keeps each decision record complete and its links true
   * @see urn:urn-smith-tools:docs-check:operation:decision-shape
   */
  decisionShape(input: DecisionFactsFields): UncheckedFailures;
  /**
   * The lines of a top file that are not imports of files that exist, and a missing import of the root README
   *
   * @intent Keeps AGENTS.md a list of the READMEs that agents load
   * @see urn:urn-smith-tools:docs-check:operation:agents-imports
   */
  agentsImports(input: ImportFactsFields): UncheckedFailures;
  /**
   * The lines that repeat a sentence of an earlier file, once for each sentence and file
   *
   * @intent Keeps each fact of the docs in one place
   * @see urn:urn-smith-tools:docs-check:operation:duplicates
   */
  duplicates(input: DuplicateFactsFields): UncheckedFailures;
  /**
   * The npm scripts that a Markdown file runs and that no package.json defines
   *
   * @intent Keeps each command in the docs runnable
   * @see urn:urn-smith-tools:docs-check:operation:scripts-exist
   */
  scriptsExist(input: ScriptFactsFields): UncheckedFailures;
  /**
   * The drift and decision problems of a pull request, from its commits, its changed docs and the rules of the docs map
   *
   * @intent Keeps the docs and the decision records in step with each change
   * @see urn:urn-smith-tools:docs-check:operation:pr-problems
   */
  prProblems(input: PrFactsFields): UncheckedFailures;
  /**
   * The files that a copy from another project dropped and that are back in the repository
   *
   * @intent Keeps dropped files out of each copy after an update
   * @see urn:urn-smith-tools:docs-check:operation:dropped-files
   */
  droppedFiles(input: DroppedFactsFields): UncheckedFailures;
  /**
   * The folders that hold files other than Markdown and have no README
   *
   * @intent Gives each folder of code a README that explains it
   * @see urn:urn-smith-tools:docs-check:operation:readme-required
   */
  readmeRequired(input: FolderFactsFields): UncheckedFailures;
  /**
   * The READMEs that do not link each file and each folder with a README under them
   *
   * @intent Keeps each file and folder findable from the README above it
   * @see urn:urn-smith-tools:docs-check:operation:readme-children
   */
  readmeChildren(input: ChildrenFactsFields): UncheckedFailures;
  /**
   * The folders of a docs site with no index, or with an index that does not link each page
   *
   * @intent Keeps each page of a docs site findable from an index
   * @see urn:urn-smith-tools:docs-check:operation:index-pages
   */
  indexPages(input: IndexFactsFields): UncheckedFailures;
  /**
   * The decision records that break the numbering from 0001 with no gaps, or that are not named NNNN-kebab-title.md
   *
   * @intent Keeps each decision record easy to find by its number
   * @see urn:urn-smith-tools:docs-check:operation:record-numbers
   */
  recordNumbers(input: RecordFactsFields): UncheckedFailures;
  /**
   * The code spans that may name a path, with the path each one names and the globs to match
   *
   * @intent Lets the shell match only what the core asks for
   * @see urn:urn-smith-tools:docs-check:operation:path-patterns
   */
  pathPatterns(input: RefListFields): UncheckedPathPatterns;
  /**
   * Where each link of the docs leads, and which path each code span names
   *
   * @intent Resolves each reference of the docs in one place
   * @see urn:urn-smith-tools:docs-check:operation:resolve-refs
   */
  resolveRefs(input: ResolveFactsFields): UncheckedResolvedRefs;
  /**
   * The links and code spans of a doc that name a path that does not exist, and the links of a site page that leave the site
   *
   * @intent Keeps each link and path of the docs working
   * @see urn:urn-smith-tools:docs-check:operation:link-problems
   */
  linkProblems(input: LinkProblemFactsFields): UncheckedFailures;
  /**
   * The label docs:ok or docs:problems with its color, each other docs label as stale, and a status that fails only when the mode is enforce and there is a problem, and that counts the problems
   *
   * @intent Applies the result of docs-check to the pull request, and to the exit code of its command
   * @see urn:urn-smith-tools:docs-check:operation:pr-status
   */
  prStatus(input: StatusFactsFields): UncheckedPrStatus;
}

/**
 * The settings at the base, with the address of the repository at the head when the head has one
 *
 * @intent Lets a pull request change the address of the repository, and no other setting
 * @see urn:urn-smith-tools:docs-check:operation:settings-in-use
 */
export function settingsInUse(input: SettingsPairFields): DocsMap {
  input = rt.received(SettingsPairSchema, input, "urn:urn-smith-tools:docs-check:operation:settings-in-use");
  return rt.returned(DocsMapSchema, implementation.settingsInUse(input), "urn:urn-smith-tools:docs-check:operation:settings-in-use");
}

/**
 * A Markdown file split into prose and fenced lines, without its frontmatter, with the links and code spans of its prose
 *
 * @intent Lets each docs rule read only the prose of a file
 * @see urn:urn-smith-tools:docs-check:operation:parse-doc
 */
export function parseDoc(input: MarkdownTextFields): Doc {
  input = rt.received(MarkdownTextSchema, input, "urn:urn-smith-tools:docs-check:operation:parse-doc");
  return rt.returned(DocSchema, implementation.parseDoc(input), "urn:urn-smith-tools:docs-check:operation:parse-doc");
}

/**
 * The headings, lists, paragraphs, tables and other blocks of the prose of a Markdown file
 *
 * @intent Lets the shape rules read a file block by block
 * @see urn:urn-smith-tools:docs-check:operation:doc-blocks
 */
export function docBlocks(input: DocFields): Blocks {
  input = rt.received(DocSchema, input, "urn:urn-smith-tools:docs-check:operation:doc-blocks");
  return rt.returned(BlocksSchema, implementation.docBlocks(input), "urn:urn-smith-tools:docs-check:operation:doc-blocks");
}

/**
 * A line of Markdown without its markup, case and punctuation
 *
 * @intent Lets docs-check find the same fact written in two places
 * @see urn:urn-smith-tools:docs-check:operation:plain-text
 */
export function plainText(input: MarkdownTextFields): string {
  input = rt.received(MarkdownTextSchema, input, "urn:urn-smith-tools:docs-check:operation:plain-text");
  return rt.returned(rt.string(), implementation.plainText(input), "urn:urn-smith-tools:docs-check:operation:plain-text");
}

/**
 * The comment that docs-check writes on a pull request, with its verdict and its problems grouped by rule
 *
 * @intent Tells the author which docs to fix and how
 * @see urn:urn-smith-tools:docs-check:operation:docs-comment
 */
export function docsComment(input: CommentFactsFields): string {
  input = rt.received(CommentFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:docs-comment");
  return rt.returned(rt.string(), implementation.docsComment(input), "urn:urn-smith-tools:docs-check:operation:docs-comment");
}

/**
 * The problems in the order of their rule, then their path, then their line
 *
 * @intent Lists the problems in the same order on every run
 * @see urn:urn-smith-tools:docs-check:operation:sort-failures
 */
export function sortFailures(input: FailureSetFields): Failures {
  input = rt.received(FailureSetSchema, input, "urn:urn-smith-tools:docs-check:operation:sort-failures");
  return rt.returned(FailuresSchema, implementation.sortFailures(input), "urn:urn-smith-tools:docs-check:operation:sort-failures");
}

/**
 * The problem in the shape of a README, an index or a page, or none
 *
 * @intent Keeps each README, index and page in the shape of its layer
 * @see urn:urn-smith-tools:docs-check:operation:doc-shape
 */
export function docShape(input: ShapeFactsFields): Failures {
  input = rt.received(ShapeFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:doc-shape");
  return rt.returned(FailuresSchema, implementation.docShape(input), "urn:urn-smith-tools:docs-check:operation:doc-shape");
}

/**
 * The problems in the status, date, pull request link, sections, options and code links of a decision record
 *
 * @intent Keeps each decision record complete and its links true
 * @see urn:urn-smith-tools:docs-check:operation:decision-shape
 */
export function decisionShape(input: DecisionFactsFields): Failures {
  input = rt.received(DecisionFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:decision-shape");
  return rt.returned(FailuresSchema, implementation.decisionShape(input), "urn:urn-smith-tools:docs-check:operation:decision-shape");
}

/**
 * The lines of a top file that are not imports of files that exist, and a missing import of the root README
 *
 * @intent Keeps AGENTS.md a list of the READMEs that agents load
 * @see urn:urn-smith-tools:docs-check:operation:agents-imports
 */
export function agentsImports(input: ImportFactsFields): Failures {
  input = rt.received(ImportFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:agents-imports");
  return rt.returned(FailuresSchema, implementation.agentsImports(input), "urn:urn-smith-tools:docs-check:operation:agents-imports");
}

/**
 * The lines that repeat a sentence of an earlier file, once for each sentence and file
 *
 * @intent Keeps each fact of the docs in one place
 * @see urn:urn-smith-tools:docs-check:operation:duplicates
 */
export function duplicates(input: DuplicateFactsFields): Failures {
  input = rt.received(DuplicateFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:duplicates");
  return rt.returned(FailuresSchema, implementation.duplicates(input), "urn:urn-smith-tools:docs-check:operation:duplicates");
}

/**
 * The npm scripts that a Markdown file runs and that no package.json defines
 *
 * @intent Keeps each command in the docs runnable
 * @see urn:urn-smith-tools:docs-check:operation:scripts-exist
 */
export function scriptsExist(input: ScriptFactsFields): Failures {
  input = rt.received(ScriptFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:scripts-exist");
  return rt.returned(FailuresSchema, implementation.scriptsExist(input), "urn:urn-smith-tools:docs-check:operation:scripts-exist");
}

/**
 * The drift and decision problems of a pull request, from its commits, its changed docs and the rules of the docs map
 *
 * @intent Keeps the docs and the decision records in step with each change
 * @see urn:urn-smith-tools:docs-check:operation:pr-problems
 */
export function prProblems(input: PrFactsFields): Failures {
  input = rt.received(PrFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:pr-problems");
  return rt.returned(FailuresSchema, implementation.prProblems(input), "urn:urn-smith-tools:docs-check:operation:pr-problems");
}

/**
 * The files that a copy from another project dropped and that are back in the repository
 *
 * @intent Keeps dropped files out of each copy after an update
 * @see urn:urn-smith-tools:docs-check:operation:dropped-files
 */
export function droppedFiles(input: DroppedFactsFields): Failures {
  input = rt.received(DroppedFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:dropped-files");
  return rt.returned(FailuresSchema, implementation.droppedFiles(input), "urn:urn-smith-tools:docs-check:operation:dropped-files");
}

/**
 * The folders that hold files other than Markdown and have no README
 *
 * @intent Gives each folder of code a README that explains it
 * @see urn:urn-smith-tools:docs-check:operation:readme-required
 */
export function readmeRequired(input: FolderFactsFields): Failures {
  input = rt.received(FolderFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:readme-required");
  return rt.returned(FailuresSchema, implementation.readmeRequired(input), "urn:urn-smith-tools:docs-check:operation:readme-required");
}

/**
 * The READMEs that do not link each file and each folder with a README under them
 *
 * @intent Keeps each file and folder findable from the README above it
 * @see urn:urn-smith-tools:docs-check:operation:readme-children
 */
export function readmeChildren(input: ChildrenFactsFields): Failures {
  input = rt.received(ChildrenFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:readme-children");
  return rt.returned(FailuresSchema, implementation.readmeChildren(input), "urn:urn-smith-tools:docs-check:operation:readme-children");
}

/**
 * The folders of a docs site with no index, or with an index that does not link each page
 *
 * @intent Keeps each page of a docs site findable from an index
 * @see urn:urn-smith-tools:docs-check:operation:index-pages
 */
export function indexPages(input: IndexFactsFields): Failures {
  input = rt.received(IndexFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:index-pages");
  return rt.returned(FailuresSchema, implementation.indexPages(input), "urn:urn-smith-tools:docs-check:operation:index-pages");
}

/**
 * The decision records that break the numbering from 0001 with no gaps, or that are not named NNNN-kebab-title.md
 *
 * @intent Keeps each decision record easy to find by its number
 * @see urn:urn-smith-tools:docs-check:operation:record-numbers
 */
export function recordNumbers(input: RecordFactsFields): Failures {
  input = rt.received(RecordFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:record-numbers");
  return rt.returned(FailuresSchema, implementation.recordNumbers(input), "urn:urn-smith-tools:docs-check:operation:record-numbers");
}

/**
 * The code spans that may name a path, with the path each one names and the globs to match
 *
 * @intent Lets the shell match only what the core asks for
 * @see urn:urn-smith-tools:docs-check:operation:path-patterns
 */
export function pathPatterns(input: RefListFields): PathPatterns {
  input = rt.received(RefListSchema, input, "urn:urn-smith-tools:docs-check:operation:path-patterns");
  return rt.returned(PathPatternsSchema, implementation.pathPatterns(input), "urn:urn-smith-tools:docs-check:operation:path-patterns");
}

/**
 * Where each link of the docs leads, and which path each code span names
 *
 * @intent Resolves each reference of the docs in one place
 * @see urn:urn-smith-tools:docs-check:operation:resolve-refs
 */
export function resolveRefs(input: ResolveFactsFields): ResolvedRefs {
  input = rt.received(ResolveFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:resolve-refs");
  return rt.returned(ResolvedRefsSchema, implementation.resolveRefs(input), "urn:urn-smith-tools:docs-check:operation:resolve-refs");
}

/**
 * The links and code spans of a doc that name a path that does not exist, and the links of a site page that leave the site
 *
 * @intent Keeps each link and path of the docs working
 * @see urn:urn-smith-tools:docs-check:operation:link-problems
 */
export function linkProblems(input: LinkProblemFactsFields): Failures {
  input = rt.received(LinkProblemFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:link-problems");
  return rt.returned(FailuresSchema, implementation.linkProblems(input), "urn:urn-smith-tools:docs-check:operation:link-problems");
}

/**
 * The label docs:ok or docs:problems with its color, each other docs label as stale, and a status that fails only when the mode is enforce and there is a problem, and that counts the problems
 *
 * @intent Applies the result of docs-check to the pull request, and to the exit code of its command
 * @see urn:urn-smith-tools:docs-check:operation:pr-status
 */
export function prStatus(input: StatusFactsFields): PrStatus {
  input = rt.received(StatusFactsSchema, input, "urn:urn-smith-tools:docs-check:operation:pr-status");
  return rt.returned(PrStatusSchema, implementation.prStatus(input), "urn:urn-smith-tools:docs-check:operation:pr-status");
}
