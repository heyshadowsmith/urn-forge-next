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
 * A commit has no more Markdown files to move than files.
 *
 * @domainIntent Keeps the result about the files of the commit.
 */
const commitRulesInvCommitRules01 = (record: unknown): boolean => holds(() => order(length(member(record, "markdown-paths")), length(member(record, "paths"))) <= 0);

/**
 * A docs or instruction commit has no Markdown files to move.
 *
 * @domainIntent Lets the commits whose purpose is Markdown change it.
 */
const commitRulesInvCommitRules02 = (record: unknown): boolean => holds(() => (truth((truth(!equal(lift(member(record, "commit-type")), "docs")) && truth(!equal(lift(member(record, "commit-type")), "instruction")))) || truth(equal(length(member(record, "markdown-paths")), new Exact(0n, 0)))));

/**
 * The Conventional Commits type of the commit, or untyped when the subject has none.
 *
 * @domainIntent Decides which files the commit may change.
 */
export const CommitRulesCommitTypeSchema = v.pipe(v.string("urn:domain:urnforge:commit-rules:shape:commit-type: The Conventional Commits type of the commit, or untyped when the subject has none."), v.brand("urn:domain:urnforge:commit-rules:shape:commit-type"));
export type CommitRulesCommitType = v.InferOutput<typeof CommitRulesCommitTypeSchema>;

/**
 * The Markdown files that the commit changes but may not, sorted.
 *
 * @domainIntent Tells the author which files to move.
 */
export const CommitRulesMarkdownPathsSchema = v.pipe(v.array(v.string("urn:domain:urnforge:commit-rules:shape:markdown-paths: The Markdown files that the commit changes but may not, sorted."), "urn:domain:urnforge:commit-rules:shape:markdown-paths: The Markdown files that the commit changes but may not, sorted."), v.brand("urn:domain:urnforge:commit-rules:shape:markdown-paths"));
export type CommitRulesMarkdownPaths = v.InferOutput<typeof CommitRulesMarkdownPathsSchema>;

/**
 * The paths of the files that the commit changes.
 *
 * @domainIntent Holds the files to check.
 */
export const CommitRulesPathsSchema = v.pipe(v.array(v.string("urn:domain:urnforge:commit-rules:shape:paths: The paths of the files that the commit changes."), "urn:domain:urnforge:commit-rules:shape:paths: The paths of the files that the commit changes."), v.brand("urn:domain:urnforge:commit-rules:shape:paths"));
export type CommitRulesPaths = v.InferOutput<typeof CommitRulesPathsSchema>;

/**
 * The subject line of the commit.
 *
 * @domainIntent Holds the Conventional Commits type of the commit.
 */
export const CommitRulesSubjectSchema = v.pipe(v.string("urn:domain:urnforge:commit-rules:shape:subject: The subject line of the commit."), v.brand("urn:domain:urnforge:commit-rules:shape:subject"));
export type CommitRulesSubject = v.InferOutput<typeof CommitRulesSubjectSchema>;

/**
 * Reads the type of a commit from its subject, and finds the Markdown files in a commit that may not change Markdown.
 *
 * @domainIntent Keeps the Markdown of a change in its own docs or instruction commit, so each commit has one purpose.
 * @agentDirective Keep this logic pure. Reading commits and printing results belong to the shell.
 */
export const CommitRulesSchema = v.pipe(v.object({ "commit-type": v.optional(CommitRulesCommitTypeSchema), "markdown-paths": v.optional(CommitRulesMarkdownPathsSchema), "paths": v.optional(CommitRulesPathsSchema), "subject": v.optional(CommitRulesSubjectSchema) }, "urn:domain:urnforge:commit-rules: Reads the type of a commit from its subject, and finds the Markdown files in a commit that may not change Markdown."), v.rawCheck(({ dataset, addIssue }) => {
  if (!commitRulesInvCommitRules01(dataset.value)) addIssue({ message: "urn:domain:urnforge:commit-rules:invariant:inv-commit-rules-01: A commit has no more Markdown files to move than files." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!commitRulesInvCommitRules02(dataset.value)) addIssue({ message: "urn:domain:urnforge:commit-rules:invariant:inv-commit-rules-02: A docs or instruction commit has no Markdown files to move." });
}));
export type CommitRules = v.InferOutput<typeof CommitRulesSchema>;

export const parseCommitRules = (input: unknown): CommitRules => v.parse(CommitRulesSchema, input);
