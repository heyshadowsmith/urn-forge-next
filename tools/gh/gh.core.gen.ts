import type { GhAttempt, GhAttempts, GhDelayMs, GhStderr } from "./gh.gen.ts";

/**
 * Returns false when the error output holds HTTP and a status from 400 to 499, and true otherwise.
 *
 * @domainIntent Retries a failure that can pass, and never a request that GitHub refused.
 * @see urn:domain:urnforge:gh:derivation:is-transient
 */
export type IsTransient = (stderr: GhStderr) => boolean;

/**
 * Returns true when the attempt is below the limit and the error is transient, and false otherwise.
 *
 * @domainIntent Decides in one place whether a failed call runs again.
 * @see urn:domain:urnforge:gh:derivation:should-retry
 */
export type ShouldRetry = (attempt: GhAttempt, attempts: GhAttempts, stderr: GhStderr) => boolean;

/**
 * Returns the delay times 2 to the power of the attempt minus 1.
 *
 * @domainIntent Doubles the wait after each failed call, so a busy GitHub gets room to recover.
 * @see urn:domain:urnforge:gh:derivation:backoff-ms
 */
export type BackoffMs = (delayMs: GhDelayMs, attempt: GhAttempt) => bigint;
