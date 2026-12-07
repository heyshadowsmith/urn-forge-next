import * as v from "valibot";

class Broken extends Error {}

class Exact {
  readonly units: bigint;
  readonly scale: number;

  constructor(units: bigint, scale: number) {
    this.units = units;
    this.scale = scale;
  }
}

type Value = Exact | string | boolean | null | object;

const broken = (): never => {
  throw new Broken();
};

const exact = (text: string): Exact => {
  const parts = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(text);
  if (parts === null) return broken();
  const [, sign = "", whole = "", fraction = "", power = "0"] = parts;
  const units = BigInt(`${sign}${whole}${fraction}`);
  const scale = fraction.length - Number(power);
  return scale >= 0 ? new Exact(units, scale) : new Exact(units * 10n ** BigInt(-scale), 0);
};

const lift = (value: unknown): Value => {
  if (value === undefined || value === null) return null;
  if (typeof value === "bigint") return new Exact(value, 0);
  if (typeof value === "number") return exact(String(value));
  if (typeof value === "string" || typeof value === "boolean" || typeof value === "object") return value;
  return broken();
};

const member = (value: unknown, key: string): unknown =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>)[key] : broken();

const length = (value: unknown): Exact => (Array.isArray(value) ? new Exact(BigInt(value.length), 0) : broken());

const number = (value: Value): Exact => (value instanceof Exact ? value : broken());

const truth = (value: Value): boolean => (typeof value === "boolean" ? value : broken());

const aligned = (left: Value, right: Value): [bigint, bigint, number] => {
  const [a, b] = [number(left), number(right)];
  const scale = Math.max(a.scale, b.scale);
  return [a.units * 10n ** BigInt(scale - a.scale), b.units * 10n ** BigInt(scale - b.scale), scale];
};

const order = (left: Value, right: Value): number => {
  if (left instanceof Exact && right instanceof Exact) {
    const [a, b] = aligned(left, right);
    return a < b ? -1 : a > b ? 1 : 0;
  }
  if (typeof left !== "string" || typeof right !== "string") return broken();
  const [a, b] = [[...left].map((char) => char.codePointAt(0) ?? 0), [...right].map((char) => char.codePointAt(0) ?? 0)];
  const at = a.findIndex((point, index) => point !== b[index]);
  if (at === -1) return a.length - b.length;
  return at >= b.length ? 1 : (a[at] ?? 0) - (b[at] ?? 0);
};

const equal = (left: Value, right: Value): boolean => (left instanceof Exact && right instanceof Exact ? order(left, right) === 0 : left === right);

const holds = (rule: () => Value): boolean => {
  try {
    return rule() === true;
  } catch (error) {
    if (error instanceof Broken) return false;
    throw error;
  }
};

/**
 * The finding count equals the number of findings.
 *
 * @domainIntent Keeps the count and the list from telling different stories.
 */
const linterInvLinter01 = (record: unknown): boolean => holds(() => equal(lift(member(record, "finding-count")), length(member(record, "findings"))));

/**
 * A clean file has no comments.
 *
 * @domainIntent Stops a file with a comment from passing as clean.
 */
const linterInvLinter02 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "status")), "clean")) || truth(equal(lift(member(record, "finding-count")), new Exact(0n, 0)))));

/**
 * A flagged file has at least one comment.
 *
 * @domainIntent Makes sure every failure points at a comment.
 */
const linterInvLinter03 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "status")), "flagged")) || truth(order(lift(member(record, "finding-count")), new Exact(0n, 0)) > 0)));

/**
 * Only a generated file is skipped, and a skipped file has no findings.
 *
 * @domainIntent Keeps a file that an agent writes from skipping the lint.
 */
const linterInvLinter04 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "status")), "skipped")) || truth((truth(equal(lift(member(record, "generated")), true)) && truth(equal(lift(member(record, "finding-count")), new Exact(0n, 0)))))));

/**
 * The name of the file to lint, as the shell received it.
 *
 * @domainIntent Decides whether the file is generated, and tells the reader which file each finding belongs to.
 */
export const LinterFileNameSchema = v.pipe(v.string("urn:domain:urnforge:linter:shape:file-name: The name of the file to lint, as the shell received it."), v.brand("urn:domain:urnforge:linter:shape:file-name"));
export type LinterFileName = v.InferOutput<typeof LinterFileNameSchema>;

/**
 * The number of comments found.
 *
 * @domainIntent Decides whether the file is clean without reading each finding.
 */
export const LinterFindingCountSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:linter:shape:finding-count: The number of comments found."), v.minValue(0n, "urn:domain:urnforge:linter:shape:finding-count: The number of comments found."), v.brand("urn:domain:urnforge:linter:shape:finding-count"));
export type LinterFindingCount = v.InferOutput<typeof LinterFindingCountSchema>;

/**
 * The column where the comment starts, counted from 1.
 *
 * @domainIntent Points the reader at the exact place on the line.
 */
export const LinterFindingsItemColumnSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:linter:shape:findings:column: The column where the comment starts, counted from 1."), v.minValue(1n, "urn:domain:urnforge:linter:shape:findings:column: The column where the comment starts, counted from 1."), v.brand("urn:domain:urnforge:linter:shape:findings:column"));
export type LinterFindingsItemColumn = v.InferOutput<typeof LinterFindingsItemColumnSchema>;

/**
 * The offset in the source just after the last character of the comment.
 *
 * @domainIntent Lets a fix remove exactly the text of the comment, and nothing after it.
 */
export const LinterFindingsItemEndSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:linter:shape:findings:end: The offset in the source just after the last character of the comment."), v.minValue(1n, "urn:domain:urnforge:linter:shape:findings:end: The offset in the source just after the last character of the comment."), v.brand("urn:domain:urnforge:linter:shape:findings:end"));
export type LinterFindingsItemEnd = v.InferOutput<typeof LinterFindingsItemEndSchema>;

/**
 * The line where the comment starts, counted from 1.
 *
 * @domainIntent Points the reader at the comment to remove.
 */
export const LinterFindingsItemLineSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:linter:shape:findings:line: The line where the comment starts, counted from 1."), v.minValue(1n, "urn:domain:urnforge:linter:shape:findings:line: The line where the comment starts, counted from 1."), v.brand("urn:domain:urnforge:linter:shape:findings:line"));
export type LinterFindingsItemLine = v.InferOutput<typeof LinterFindingsItemLineSchema>;

/**
 * The offset in the source of the first character of the comment, counted from 0.
 *
 * @domainIntent Lets a fix remove exactly the text of the comment.
 */
export const LinterFindingsItemStartSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:linter:shape:findings:start: The offset in the source of the first character of the comment, counted from 0."), v.minValue(0n, "urn:domain:urnforge:linter:shape:findings:start: The offset in the source of the first character of the comment, counted from 0."), v.brand("urn:domain:urnforge:linter:shape:findings:start"));
export type LinterFindingsItemStart = v.InferOutput<typeof LinterFindingsItemStartSchema>;

/**
 * Every comment in the file except a shebang, in the order of the file.
 *
 * @domainIntent Gives the shell every comment it reports.
 */
export const LinterFindingsSchema = v.pipe(v.array(v.object({ "column": v.optional(LinterFindingsItemColumnSchema), "end": v.optional(LinterFindingsItemEndSchema), "line": v.optional(LinterFindingsItemLineSchema), "start": v.optional(LinterFindingsItemStartSchema) }, "urn:domain:urnforge:linter:shape:findings: Every comment in the file except a shebang, in the order of the file."), "urn:domain:urnforge:linter:shape:findings: Every comment in the file except a shebang, in the order of the file."), v.brand("urn:domain:urnforge:linter:shape:findings"));
export type LinterFindings = v.InferOutput<typeof LinterFindingsSchema>;

/**
 * Whether the name of the file has a gen marker, such as invoice.gen.ts or invoice_gen.go.
 *
 * @domainIntent Lets generated files keep the doc comments that carry intent from the contract.
 */
export const LinterGeneratedSchema = v.pipe(v.boolean("urn:domain:urnforge:linter:shape:generated: Whether the name of the file has a gen marker, such as invoice.gen.ts or invoice_gen.go."), v.brand("urn:domain:urnforge:linter:shape:generated"));
export type LinterGenerated = v.InferOutput<typeof LinterGeneratedSchema>;

/**
 * The language of the file, which picks the parser that finds its comments.
 *
 * @domainIntent Bans comments in YAML files as well as in code.
 */
export const LinterLanguageSchema = v.pipe(v.picklist(["typescript", "yaml"], "urn:domain:urnforge:linter:shape:language: The language of the file, which picks the parser that finds its comments."), v.brand("urn:domain:urnforge:linter:shape:language"));
export type LinterLanguage = v.InferOutput<typeof LinterLanguageSchema>;

/**
 * The text of the file.
 *
 * @domainIntent Holds the code whose comments the linter finds.
 */
export const LinterSourceSchema = v.pipe(v.string("urn:domain:urnforge:linter:shape:source: The text of the file."), v.brand("urn:domain:urnforge:linter:shape:source"));
export type LinterSource = v.InferOutput<typeof LinterSourceSchema>;

/**
 * The result of the lint.
 *
 * @domainIntent Tells a skipped generated file from a clean file and from a file with comments.
 */
export const LinterStatusSchema = v.pipe(v.picklist(["received", "skipped", "clean", "flagged"], "urn:domain:urnforge:linter:shape:status: The result of the lint."), v.brand("urn:domain:urnforge:linter:shape:status"));
export type LinterStatus = v.InferOutput<typeof LinterStatusSchema>;

/**
 * Finds each comment in a TypeScript or YAML file that an agent writes, and skips each file with a gen marker.
 *
 * @domainIntent Keeps agent code free of comments, so the code and its contract carry all intent, while generated files keep their doc comments.
 * @agentDirective Keep this logic pure. Reading files and printing findings belong to the shell.
 * @agentDirective Find comments with a real TypeScript or YAML parser, so text inside a string, a regular expression or a block scalar never counts as a comment.
 */
export const LinterSchema = v.pipe(v.object({ "file-name": v.optional(LinterFileNameSchema), "finding-count": v.optional(LinterFindingCountSchema), "findings": v.optional(LinterFindingsSchema), "generated": v.optional(LinterGeneratedSchema), "language": v.optional(LinterLanguageSchema), "source": v.optional(LinterSourceSchema), "status": v.optional(LinterStatusSchema) }, "urn:domain:urnforge:linter: Finds each comment in a TypeScript or YAML file that an agent writes, and skips each file with a gen marker."), v.rawCheck(({ dataset, addIssue }) => {
  if (!linterInvLinter01(dataset.value)) addIssue({ message: "urn:domain:urnforge:linter:invariant:inv-linter-01: The finding count equals the number of findings." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!linterInvLinter02(dataset.value)) addIssue({ message: "urn:domain:urnforge:linter:invariant:inv-linter-02: A clean file has no comments." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!linterInvLinter03(dataset.value)) addIssue({ message: "urn:domain:urnforge:linter:invariant:inv-linter-03: A flagged file has at least one comment." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!linterInvLinter04(dataset.value)) addIssue({ message: "urn:domain:urnforge:linter:invariant:inv-linter-04: Only a generated file is skipped, and a skipped file has no findings." });
}));
export type Linter = v.InferOutput<typeof LinterSchema>;

export const parseLinter = (input: unknown): Linter => v.parse(LinterSchema, input);
