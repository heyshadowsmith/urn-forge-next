import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./github-retry.implementation.ts";

/**
 * A failed call is never past the limit
 *
 * @intent Keeps a tool from making more calls than it may
 * @see urn:urn-smith-tools:github-retry:rule:within-limit
 */
export const withinLimitRule: rt.Rule = {
  urn: "urn:urn-smith-tools:github-retry:rule:within-limit",
  severity: "error",
  message: ["The attempt must not be past the limit"],
};

/**
 * The error output of the failed gh api call
 *
 * @intent Tells a refused request from a failure that can pass
 * @see urn:urn-smith-tools:github-retry:definition:stderr
 */
export type Stderr = string & v.Brand<"urn:urn-smith-tools:github-retry:definition:stderr">;

/** The error output of the failed gh api call, before URN Smith checks it */
export type UncheckedStderr = string & Partial<v.Brand<"urn:urn-smith-tools:github-retry:definition:stderr">>;

/**
 * The error output of the failed gh api call
 *
 * @intent Tells a refused request from a failure that can pass
 * @see urn:urn-smith-tools:github-retry:definition:stderr
 */
export const StderrSchema: v.GenericSchema<unknown, Stderr> = rt.define<Stderr>("urn:urn-smith-tools:github-retry:definition:stderr", rt.string());

/**
 * The number of the call that failed, counted from 1
 *
 * @intent Sets the wait before the next call and stops the calls at the limit
 * @see urn:urn-smith-tools:github-retry:definition:attempt
 */
export type Attempt = rt.Decimal & v.Brand<"urn:urn-smith-tools:github-retry:definition:attempt">;

/** The number of the call that failed, counted from 1, before URN Smith checks it */
export type UncheckedAttempt = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:github-retry:definition:attempt">>;

/**
 * The number of the call that failed, counted from 1
 *
 * @intent Sets the wait before the next call and stops the calls at the limit
 * @see urn:urn-smith-tools:github-retry:definition:attempt
 */
export const AttemptSchema: v.GenericSchema<unknown, Attempt> = rt.define<Attempt>("urn:urn-smith-tools:github-retry:definition:attempt", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("10") }));

/**
 * The most calls that the tool may make
 *
 * @intent Bounds the time that a tool can spend on one request
 * @see urn:urn-smith-tools:github-retry:definition:attempts
 */
export type Attempts = rt.Decimal & v.Brand<"urn:urn-smith-tools:github-retry:definition:attempts">;

/** The most calls that the tool may make, before URN Smith checks it */
export type UncheckedAttempts = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:github-retry:definition:attempts">>;

/**
 * The most calls that the tool may make
 *
 * @intent Bounds the time that a tool can spend on one request
 * @see urn:urn-smith-tools:github-retry:definition:attempts
 */
export const AttemptsSchema: v.GenericSchema<unknown, Attempts> = rt.define<Attempts>("urn:urn-smith-tools:github-retry:definition:attempts", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("10") }));

/**
 * The wait in milliseconds after the first failed call
 *
 * @intent Sets the base of the wait, which doubles after each failed call
 * @see urn:urn-smith-tools:github-retry:definition:delay-ms
 */
export type DelayMs = rt.Decimal & v.Brand<"urn:urn-smith-tools:github-retry:definition:delay-ms">;

/** The wait in milliseconds after the first failed call, before URN Smith checks it */
export type UncheckedDelayMs = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:github-retry:definition:delay-ms">>;

/**
 * The wait in milliseconds after the first failed call
 *
 * @intent Sets the base of the wait, which doubles after each failed call
 * @see urn:urn-smith-tools:github-retry:definition:delay-ms
 */
export const DelayMsSchema: v.GenericSchema<unknown, DelayMs> = rt.define<DelayMs>("urn:urn-smith-tools:github-retry:definition:delay-ms", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * The error output of a failed call
 *
 * @intent Gives is-transient its one input
 * @see urn:urn-smith-tools:github-retry:definition:error-output
 */
export type ErrorOutputFields = {
  stderr: Stderr;
};

/**
 * The error output of a failed call
 *
 * @intent Gives is-transient its one input
 * @see urn:urn-smith-tools:github-retry:definition:error-output
 */
export type ErrorOutput = ErrorOutputFields & v.Brand<"urn:urn-smith-tools:github-retry:definition:error-output">;

/** The error output of a failed call, before URN Smith checks it */
export type UncheckedErrorOutput = {
  stderr: UncheckedStderr;
};

/**
 * The error output of a failed call
 *
 * @intent Gives is-transient its one input
 * @see urn:urn-smith-tools:github-retry:definition:error-output
 */
export const ErrorOutputSchema: v.GenericSchema<unknown, ErrorOutput> = rt.define<ErrorOutput>("urn:urn-smith-tools:github-retry:definition:error-output", rt.object({ stderr: StderrSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["stderr"] }));

/**
 * A failed call, its number and the limit
 *
 * @intent Holds what a decision about a failed call reads
 * @see urn:urn-smith-tools:github-retry:definition:failure
 */
export type FailureFields = {
  stderr: Stderr;
  attempt: Attempt;
  attempts: Attempts;
};

/**
 * A failed call, its number and the limit
 *
 * @intent Holds what a decision about a failed call reads
 * @see urn:urn-smith-tools:github-retry:definition:failure
 */
export type Failure = FailureFields & v.Brand<"urn:urn-smith-tools:github-retry:definition:failure">;

/** A failed call, its number and the limit, before URN Smith checks it */
export type UncheckedFailure = {
  stderr: UncheckedStderr;
  attempt: UncheckedAttempt;
  attempts: UncheckedAttempts;
};

/**
 * A failed call, its number and the limit
 *
 * @intent Holds what a decision about a failed call reads
 * @see urn:urn-smith-tools:github-retry:definition:failure
 */
export const FailureSchema: v.GenericSchema<unknown, Failure> = rt.define<Failure>("urn:urn-smith-tools:github-retry:definition:failure", rt.object({ stderr: StderrSchema, attempt: AttemptSchema, attempts: AttemptsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["stderr", "attempt", "attempts"] }), rt.ruleCheck(withinLimitRule, withinLimitCheck$, {}));

/**
 * The base wait and the number of the call that failed
 *
 * @intent Gives backoff-ms its inputs
 * @see urn:urn-smith-tools:github-retry:definition:wait
 */
export type WaitFields = {
  "delay-ms": DelayMs;
  attempt: Attempt;
};

/**
 * The base wait and the number of the call that failed
 *
 * @intent Gives backoff-ms its inputs
 * @see urn:urn-smith-tools:github-retry:definition:wait
 */
export type Wait = WaitFields & v.Brand<"urn:urn-smith-tools:github-retry:definition:wait">;

/** The base wait and the number of the call that failed, before URN Smith checks it */
export type UncheckedWait = {
  "delay-ms": UncheckedDelayMs;
  attempt: UncheckedAttempt;
};

/**
 * The base wait and the number of the call that failed
 *
 * @intent Gives backoff-ms its inputs
 * @see urn:urn-smith-tools:github-retry:definition:wait
 */
export const WaitSchema: v.GenericSchema<unknown, Wait> = rt.define<Wait>("urn:urn-smith-tools:github-retry:definition:wait", rt.object({ "delay-ms": DelayMsSchema, attempt: AttemptSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["delay-ms", "attempt"] }));

/**
 * A failed call to check against the limit
 *
 * @intent Types the input of the within-limit check
 * @see urn:urn-smith-tools:github-retry:definition:within-limit-input
 */
export type WithinLimitInputFields = {
  value: Failure;
};

/**
 * A failed call to check against the limit
 *
 * @intent Types the input of the within-limit check
 * @see urn:urn-smith-tools:github-retry:definition:within-limit-input
 */
export type WithinLimitInput = WithinLimitInputFields & v.Brand<"urn:urn-smith-tools:github-retry:definition:within-limit-input">;

/** A failed call to check against the limit, before URN Smith checks it */
export type UncheckedWithinLimitInput = {
  value: UncheckedFailure;
};

/**
 * A failed call to check against the limit
 *
 * @intent Types the input of the within-limit check
 * @see urn:urn-smith-tools:github-retry:definition:within-limit-input
 */
export const WithinLimitInputSchema: v.GenericSchema<unknown, WithinLimitInput> = rt.define<WithinLimitInput>("urn:urn-smith-tools:github-retry:definition:within-limit-input", rt.object({ value: FailureSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface GithubRetryImplementation {
  /**
   * True when the attempt is at most the limit
   *
   * @intent Checks the rule within-limit
   * @see urn:urn-smith-tools:github-retry:operation:within-limit-check
   */
  withinLimitCheck(input: WithinLimitInputFields): boolean;
  /**
   * False when the error output holds HTTP and a status from 400 to 499, and true otherwise
   *
   * @intent Retries a failure that can pass, and never a request that GitHub refused
   * @see urn:urn-smith-tools:github-retry:operation:is-transient
   */
  isTransient(input: ErrorOutputFields): boolean;
  /**
   * True when the attempt is below the limit and the error is transient, and false otherwise
   *
   * @intent Decides in one place whether a failed call runs again
   * @see urn:urn-smith-tools:github-retry:operation:should-retry
   */
  shouldRetry(input: FailureFields): boolean;
  /**
   * The delay times 2 to the power of the attempt minus 1
   *
   * @intent Doubles the wait after each failed call, so a busy GitHub gets room to recover
   * @see urn:urn-smith-tools:github-retry:operation:backoff-ms
   */
  backoffMs(input: WaitFields): rt.Decimal;
  /**
   * True when the tool has made every call it may
   *
   * @intent Tells retry when to stop calling
   * @see urn:urn-smith-tools:github-retry:operation:is-last-call
   */
  isLastCall(input: FailureFields): boolean;
}

const withinLimitCheck$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when the attempt is at most the limit
 *
 * @intent Checks the rule within-limit
 * @see urn:urn-smith-tools:github-retry:operation:within-limit-check
 */
export function withinLimitCheck(input: WithinLimitInputFields): boolean {
  return withinLimitCheck$(rt.received(WithinLimitInputSchema, input, "urn:urn-smith-tools:github-retry:operation:within-limit-check", ...withinLimitCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:github-retry:operation:within-limit-check
 */
export function withinLimitCheck$(input: WithinLimitInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.withinLimitCheck(input), "urn:urn-smith-tools:github-retry:operation:within-limit-check");
}

const isTransient$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["stderr"] }))];

/**
 * False when the error output holds HTTP and a status from 400 to 499, and true otherwise
 *
 * @intent Retries a failure that can pass, and never a request that GitHub refused
 * @see urn:urn-smith-tools:github-retry:operation:is-transient
 */
export function isTransient(input: ErrorOutputFields): boolean {
  input = rt.received(ErrorOutputSchema, input, "urn:urn-smith-tools:github-retry:operation:is-transient", ...isTransient$rules);
  return rt.returned(rt.boolean(), implementation.isTransient(input), "urn:urn-smith-tools:github-retry:operation:is-transient");
}

const shouldRetry$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["stderr", "attempt", "attempts"] }), rt.ruleCheck(withinLimitRule, withinLimitCheck$, {}))];

/**
 * True when the attempt is below the limit and the error is transient, and false otherwise
 *
 * @intent Decides in one place whether a failed call runs again
 * @see urn:urn-smith-tools:github-retry:operation:should-retry
 */
export function shouldRetry(input: FailureFields): boolean {
  input = rt.received(FailureSchema, input, "urn:urn-smith-tools:github-retry:operation:should-retry", ...shouldRetry$rules);
  return rt.returned(rt.boolean(), implementation.shouldRetry(input), "urn:urn-smith-tools:github-retry:operation:should-retry");
}

const backoffMs$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["delay-ms", "attempt"] }))];

/**
 * The delay times 2 to the power of the attempt minus 1
 *
 * @intent Doubles the wait after each failed call, so a busy GitHub gets room to recover
 * @see urn:urn-smith-tools:github-retry:operation:backoff-ms
 */
export function backoffMs(input: WaitFields): rt.Decimal {
  input = rt.received(WaitSchema, input, "urn:urn-smith-tools:github-retry:operation:backoff-ms", ...backoffMs$rules);
  return rt.returned(rt.decimal(), implementation.backoffMs(input), "urn:urn-smith-tools:github-retry:operation:backoff-ms");
}

/**
 * Runs the call again after the wait, or refuses when the tool has made every call it may
 *
 * @intent Rides out a short outage, and ends the request at the limit
 * @see urn:urn-smith-tools:github-retry:operation:retry
 */
export type RetryResult = { output: "refused" } | { output: "retrying" };

const retry$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["stderr", "attempt", "attempts"] }), rt.ruleCheck(withinLimitRule, withinLimitCheck$, {}))];

/**
 * Runs the call again after the wait, or refuses when the tool has made every call it may
 *
 * @intent Rides out a short outage, and ends the request at the limit
 * @see urn:urn-smith-tools:github-retry:operation:retry
 */
export function retry(input: FailureFields): RetryResult {
  input = rt.received(FailureSchema, input, "urn:urn-smith-tools:github-retry:operation:retry", ...retry$rules);
  if (isLastCall$(input)) return { output: "refused" };
  return { output: "retrying" };
}

/**
 * The name of the output of retry whose guard holds for the input
 *
 * @intent Lets a tool find the output that an input reaches
 * @see urn:urn-smith-tools:github-retry:operation:retry
 */
export function retryOutputName(input: FailureFields): "refused" | "retrying" {
  input = rt.received(FailureSchema, input, "urn:urn-smith-tools:github-retry:operation:retry", ...retry$rules);
  if (isLastCall$(input)) return "refused";
  return "retrying";
}

const isLastCall$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["stderr", "attempt", "attempts"] }), rt.ruleCheck(withinLimitRule, withinLimitCheck$, {}))];

/**
 * True when the tool has made every call it may
 *
 * @intent Tells retry when to stop calling
 * @see urn:urn-smith-tools:github-retry:operation:is-last-call
 */
export function isLastCall(input: FailureFields): boolean {
  return isLastCall$(rt.received(FailureSchema, input, "urn:urn-smith-tools:github-retry:operation:is-last-call", ...isLastCall$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith-tools:github-retry:operation:is-last-call
 */
export function isLastCall$(input: FailureFields): boolean {
  return rt.returned(rt.boolean(), implementation.isLastCall(input), "urn:urn-smith-tools:github-retry:operation:is-last-call");
}

const stop$rules = [rt.rules(rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["stderr", "attempt", "attempts"] }), rt.ruleCheck(withinLimitRule, withinLimitCheck$, {}))];

/**
 * Ends the request with the error
 *
 * @intent Shows the error at once when another call cannot help
 * @see urn:urn-smith-tools:github-retry:operation:stop
 */
export function stop(input: FailureFields): void {
  rt.received(FailureSchema, input, "urn:urn-smith-tools:github-retry:operation:stop", ...stop$rules);
}
