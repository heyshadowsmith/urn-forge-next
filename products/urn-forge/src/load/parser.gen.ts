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
const parserInvParser01 = (record: unknown): boolean => holds(() => equal(lift(member(record, "finding-count")), length(member(record, "findings"))));

/**
 * A valid contract has no findings.
 *
 * @domainIntent Stops a contract with a known problem from reaching the compiler.
 */
const parserInvParser02 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "status")), "valid")) || truth(equal(lift(member(record, "finding-count")), new Exact(0n, 0)))));

/**
 * A rejected contract has at least one finding.
 *
 * @domainIntent Makes sure every rejection tells the agent why.
 */
const parserInvParser03 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "status")), "rejected")) || truth(order(lift(member(record, "finding-count")), new Exact(0n, 0)) > 0)));

/**
 * The name of the contract file, as the shell received it.
 *
 * @domainIntent Tells the agent which file each finding belongs to.
 */
export const ParserFileNameSchema = v.pipe(v.string("urn:domain:urnforge:parser:shape:file-name: The name of the contract file, as the shell received it."), v.brand("urn:domain:urnforge:parser:shape:file-name"));
export type ParserFileName = v.InferOutput<typeof ParserFileNameSchema>;

/**
 * The number of findings so far.
 *
 * @domainIntent Decides whether the contract is valid without reading each finding.
 */
export const ParserFindingCountSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:parser:shape:finding-count: The number of findings so far."), v.minValue(0n, "urn:domain:urnforge:parser:shape:finding-count: The number of findings so far."), v.brand("urn:domain:urnforge:parser:shape:finding-count"));
export type ParserFindingCount = v.InferOutput<typeof ParserFindingCountSchema>;

/**
 * What is wrong, in one sentence.
 *
 * @domainIntent Lets the agent fix the contract without reading the checker.
 */
export const ParserFindingsItemMessageSchema = v.pipe(v.string("urn:domain:urnforge:parser:shape:findings:message: What is wrong, in one sentence."), v.brand("urn:domain:urnforge:parser:shape:findings:message"));
export type ParserFindingsItemMessage = v.InferOutput<typeof ParserFindingsItemMessageSchema>;

/**
 * The JSON Pointer of the part of the contract the finding is about.
 *
 * @domainIntent Points the agent at the exact place to fix.
 */
export const ParserFindingsItemPathSchema = v.pipe(v.string("urn:domain:urnforge:parser:shape:findings:path: The JSON Pointer of the part of the contract the finding is about."), v.brand("urn:domain:urnforge:parser:shape:findings:path"));
export type ParserFindingsItemPath = v.InferOutput<typeof ParserFindingsItemPathSchema>;

/**
 * The rule that failed, such as load, a meta-schema keyword, or a check number.
 *
 * @domainIntent Tells the agent which rule to read.
 */
export const ParserFindingsItemRuleSchema = v.pipe(v.string("urn:domain:urnforge:parser:shape:findings:rule: The rule that failed, such as load, a meta-schema keyword, or a check number."), v.brand("urn:domain:urnforge:parser:shape:findings:rule"));
export type ParserFindingsItemRule = v.InferOutput<typeof ParserFindingsItemRuleSchema>;

/**
 * Every finding about the contract, in the order the checks found them.
 *
 * @domainIntent Gives the shell everything it prints.
 */
export const ParserFindingsSchema = v.pipe(v.array(v.object({ "message": v.optional(ParserFindingsItemMessageSchema), "path": v.optional(ParserFindingsItemPathSchema), "rule": v.optional(ParserFindingsItemRuleSchema) }, "urn:domain:urnforge:parser:shape:findings: Every finding about the contract, in the order the checks found them."), "urn:domain:urnforge:parser:shape:findings: Every finding about the contract, in the order the checks found them."), v.brand("urn:domain:urnforge:parser:shape:findings"));
export type ParserFindings = v.InferOutput<typeof ParserFindingsSchema>;

/**
 * The format of the contract file, read from the end of its name.
 *
 * @domainIntent Picks the parser, so YAML and JSON copies of a contract load the same.
 */
export const ParserFormatSchema = v.pipe(v.picklist(["yaml", "json"], "urn:domain:urnforge:parser:shape:format: The format of the contract file, read from the end of its name."), v.brand("urn:domain:urnforge:parser:shape:format"));
export type ParserFormat = v.InferOutput<typeof ParserFormatSchema>;

/**
 * How far the check of the contract has gone.
 *
 * @domainIntent Makes sure the referential checks run only on a contract that matches the meta-schema.
 */
export const ParserStatusSchema = v.pipe(v.picklist(["received", "loaded", "matched", "valid", "rejected"], "urn:domain:urnforge:parser:shape:status: How far the check of the contract has gone."), v.brand("urn:domain:urnforge:parser:shape:status"));
export type ParserStatus = v.InferOutput<typeof ParserStatusSchema>;

/**
 * Loads a capability domain contract, checks it against the meta-schema, runs referential checks 1 to 8, and runs checks 9 and 10 on its invariants.
 *
 * @domainIntent Gives agents one trusted answer to whether a contract can be compiled.
 * @agentDirective Keep this logic pure. Reading files, printing findings and setting the exit code belong to the shell.
 * @agentDirective Run the referential checks only on a contract that matches the meta-schema.
 */
export const ParserSchema = v.pipe(v.object({ "file-name": v.optional(ParserFileNameSchema), "finding-count": v.optional(ParserFindingCountSchema), "findings": v.optional(ParserFindingsSchema), "format": v.optional(ParserFormatSchema), "status": v.optional(ParserStatusSchema) }, "urn:domain:urnforge:parser: Loads a capability domain contract, checks it against the meta-schema, runs referential checks 1 to 8, and runs checks 9 and 10 on its invariants."), v.rawCheck(({ dataset, addIssue }) => {
  if (!parserInvParser01(dataset.value)) addIssue({ message: "urn:domain:urnforge:parser:invariant:inv-parser-01: The finding count equals the number of findings." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!parserInvParser02(dataset.value)) addIssue({ message: "urn:domain:urnforge:parser:invariant:inv-parser-02: A valid contract has no findings." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!parserInvParser03(dataset.value)) addIssue({ message: "urn:domain:urnforge:parser:invariant:inv-parser-03: A rejected contract has at least one finding." });
}));
export type Parser = v.InferOutput<typeof ParserSchema>;

export const parseParser = (input: unknown): Parser => v.parse(ParserSchema, input);
