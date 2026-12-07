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
 * A failed call is never past the limit.
 *
 * @domainIntent Keeps a tool from making more calls than it may.
 */
const ghInvGh01 = (record: unknown): boolean => holds(() => order(lift(member(record, "attempt")), lift(member(record, "attempts"))) <= 0);

/**
 * A call runs again only below the limit.
 *
 * @domainIntent Ends the request once the tool has made every call it may.
 */
const ghInvGh02 = (record: unknown): boolean => holds(() => (truth(!equal(lift(member(record, "status")), "retrying")) || truth(order(lift(member(record, "attempt")), lift(member(record, "attempts"))) < 0)));

/**
 * The number of the call that failed, counted from 1.
 *
 * @domainIntent Sets the wait before the next call and stops the calls at the limit.
 */
export const GhAttemptSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:gh:shape:attempt: The number of the call that failed, counted from 1."), v.minValue(1n, "urn:domain:urnforge:gh:shape:attempt: The number of the call that failed, counted from 1."), v.brand("urn:domain:urnforge:gh:shape:attempt"));
export type GhAttempt = v.InferOutput<typeof GhAttemptSchema>;

/**
 * The most calls that the tool may make.
 *
 * @domainIntent Bounds the time that a tool can spend on one request.
 */
export const GhAttemptsSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:gh:shape:attempts: The most calls that the tool may make."), v.minValue(1n, "urn:domain:urnforge:gh:shape:attempts: The most calls that the tool may make."), v.brand("urn:domain:urnforge:gh:shape:attempts"));
export type GhAttempts = v.InferOutput<typeof GhAttemptsSchema>;

/**
 * The wait in milliseconds after the first failed call.
 *
 * @domainIntent Sets the base of the wait, which doubles after each failed call.
 */
export const GhDelayMsSchema = v.pipe(v.union([v.bigint(), v.pipe(v.number(), v.integer(), v.transform((value: number) => BigInt(value)))], "urn:domain:urnforge:gh:shape:delay-ms: The wait in milliseconds after the first failed call."), v.minValue(0n, "urn:domain:urnforge:gh:shape:delay-ms: The wait in milliseconds after the first failed call."), v.brand("urn:domain:urnforge:gh:shape:delay-ms"));
export type GhDelayMs = v.InferOutput<typeof GhDelayMsSchema>;

/**
 * The decision about a failed call.
 *
 * @domainIntent Tells a call that runs again from a call that ends the request.
 */
export const GhStatusSchema = v.pipe(v.picklist(["failed", "retrying", "stopped"], "urn:domain:urnforge:gh:shape:status: The decision about a failed call."), v.brand("urn:domain:urnforge:gh:shape:status"));
export type GhStatus = v.InferOutput<typeof GhStatusSchema>;

/**
 * The error output of the failed gh api call.
 *
 * @domainIntent Tells a refused request from a failure that can pass.
 */
export const GhStderrSchema = v.pipe(v.string("urn:domain:urnforge:gh:shape:stderr: The error output of the failed gh api call."), v.brand("urn:domain:urnforge:gh:shape:stderr"));
export type GhStderr = v.InferOutput<typeof GhStderrSchema>;

/**
 * Decides whether a failed call to the GitHub API runs again, and how long the tools wait before it does.
 *
 * @domainIntent Lets every tool ride out a short GitHub outage, and stops at once on a request that GitHub refuses.
 * @agentDirective Keep this logic pure. Running gh, waiting and reading the environment belong to the shell.
 */
export const GhSchema = v.pipe(v.object({ "attempt": v.optional(GhAttemptSchema), "attempts": v.optional(GhAttemptsSchema), "delay-ms": v.optional(GhDelayMsSchema), "status": v.optional(GhStatusSchema), "stderr": v.optional(GhStderrSchema) }, "urn:domain:urnforge:gh: Decides whether a failed call to the GitHub API runs again, and how long the tools wait before it does."), v.rawCheck(({ dataset, addIssue }) => {
  if (!ghInvGh01(dataset.value)) addIssue({ message: "urn:domain:urnforge:gh:invariant:inv-gh-01: A failed call is never past the limit." });
}), v.rawCheck(({ dataset, addIssue }) => {
  if (!ghInvGh02(dataset.value)) addIssue({ message: "urn:domain:urnforge:gh:invariant:inv-gh-02: A call runs again only below the limit." });
}));
export type Gh = v.InferOutput<typeof GhSchema>;

export const parseGh = (input: unknown): Gh => v.parse(GhSchema, input);
