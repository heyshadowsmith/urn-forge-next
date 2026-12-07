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
 * Only a push deletes a branch.
 *
 * @domainIntent Keeps the delete exception from letting any other command through.
 */
const whyGuardInvWhyGuard01 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "deletes-branch")), true)) || truth(equal(lift(member(record, "is-push")), true))));

/**
 * Only a push has a pushed branch.
 *
 * @domainIntent Keeps the guard from checking a branch that no command sends.
 */
const whyGuardInvWhyGuard02 = (record: unknown): boolean => holds(() => (truth(equal(lift(member(record, "is-push")), true)) || truth(equal(lift(member(record, "pushed-branch")), null))));

/**
 * Only a command that passes a title has one.
 *
 * @domainIntent Keeps a missing title from passing as an empty one.
 */
const whyGuardInvWhyGuard03 = (record: unknown): boolean => holds(() => (truth(equal(lift(member(record, "has-title")), true)) || truth(equal(lift(member(record, "title")), null))));

/**
 * The shell command that the agent runs, or an empty string for a call with no command.
 *
 * @domainIntent Holds the text that the guard reads.
 */
export const WhyGuardCommandSchema = v.pipe(v.string("urn:domain:urnforge:why-guard:shape:command: The shell command that the agent runs, or an empty string for a call with no command."), v.brand("urn:domain:urnforge:why-guard:shape:command"));
export type WhyGuardCommand = v.InferOutput<typeof WhyGuardCommandSchema>;

/**
 * Whether the command is a git push that deletes a branch.
 *
 * @domainIntent Lets a push that only deletes a branch through, because it sends no commits.
 */
export const WhyGuardDeletesBranchSchema = v.pipe(v.boolean("urn:domain:urnforge:why-guard:shape:deletes-branch: Whether the command is a git push that deletes a branch."), v.brand("urn:domain:urnforge:why-guard:shape:deletes-branch"));
export type WhyGuardDeletesBranch = v.InferOutput<typeof WhyGuardDeletesBranchSchema>;

/**
 * Whether the command passes a pull request title as a field or a flag.
 *
 * @domainIntent Tells a missing title from an empty one.
 */
export const WhyGuardHasTitleSchema = v.pipe(v.boolean("urn:domain:urnforge:why-guard:shape:has-title: Whether the command passes a pull request title as a field or a flag."), v.brand("urn:domain:urnforge:why-guard:shape:has-title"));
export type WhyGuardHasTitle = v.InferOutput<typeof WhyGuardHasTitleSchema>;

/**
 * Whether the command runs git push.
 *
 * @domainIntent Decides whether the guard checks the commits of a branch.
 */
export const WhyGuardIsPushSchema = v.pipe(v.boolean("urn:domain:urnforge:why-guard:shape:is-push: Whether the command runs git push."), v.brand("urn:domain:urnforge:why-guard:shape:is-push"));
export type WhyGuardIsPush = v.InferOutput<typeof WhyGuardIsPushSchema>;

/**
 * The branch that the push sends, or an empty string for the branch checked out.
 *
 * @domainIntent Tells the guard which commits to check.
 */
export const WhyGuardPushedBranchSchema = v.pipe(v.string("urn:domain:urnforge:why-guard:shape:pushed-branch: The branch that the push sends, or an empty string for the branch checked out."), v.brand("urn:domain:urnforge:why-guard:shape:pushed-branch"));
export type WhyGuardPushedBranch = v.InferOutput<typeof WhyGuardPushedBranchSchema>;

/**
 * Why the command is blocked, or an empty string when it is not.
 *
 * @domainIntent Tells the agent which rule the command breaks.
 */
export const WhyGuardTamperingSchema = v.pipe(v.string("urn:domain:urnforge:why-guard:shape:tampering: Why the command is blocked, or an empty string when it is not."), v.brand("urn:domain:urnforge:why-guard:shape:tampering"));
export type WhyGuardTampering = v.InferOutput<typeof WhyGuardTamperingSchema>;

/**
 * The pull request title that the command passes, without its quotes.
 *
 * @domainIntent Holds the title to check against the answers of the human.
 */
export const WhyGuardTitleSchema = v.pipe(v.string("urn:domain:urnforge:why-guard:shape:title: The pull request title that the command passes, without its quotes."), v.brand("urn:domain:urnforge:why-guard:shape:title"));
export type WhyGuardTitle = v.InferOutput<typeof WhyGuardTitleSchema>;

/**
 * Reads a shell command for a way around the hooks or the why ledger, a push and its branch, and the title of a new pull request.
 *
 * @domainIntent Lets the why guard stop every attempt to skip the checks, and check each push and pull request against the answers of the human.
 * @agentDirective Keep this logic pure. Reading the hook input, running git and reading the ledger belong to the shell.
 * @agentDirective Return an empty string for a missing text value, and say with a boolean whether the value exists.
 */
export const WhyGuardSchema = v.pipe(v.object({ "command": v.optional(WhyGuardCommandSchema), "deletes-branch": v.optional(WhyGuardDeletesBranchSchema), "has-title": v.optional(WhyGuardHasTitleSchema), "is-push": v.optional(WhyGuardIsPushSchema), "pushed-branch": v.optional(WhyGuardPushedBranchSchema), "tampering": v.optional(WhyGuardTamperingSchema), "title": v.optional(WhyGuardTitleSchema) }, "urn:domain:urnforge:why-guard: Reads a shell command for a way around the hooks or the why ledger, a push and its branch, and the title of a new pull request."), v.rawCheck(({ dataset, addIssue }) => {
  if (!whyGuardInvWhyGuard01(dataset.value)) addIssue({ message: "urn:domain:urnforge:why-guard:invariant:inv-why-guard-01: Only a push deletes a branch." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!whyGuardInvWhyGuard02(dataset.value)) addIssue({ message: "urn:domain:urnforge:why-guard:invariant:inv-why-guard-02: Only a push has a pushed branch." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!whyGuardInvWhyGuard03(dataset.value)) addIssue({ message: "urn:domain:urnforge:why-guard:invariant:inv-why-guard-03: Only a command that passes a title has one." });
}));
export type WhyGuard = v.InferOutput<typeof WhyGuardSchema>;

export const parseWhyGuard = (input: unknown): WhyGuard => v.parse(WhyGuardSchema, input);
