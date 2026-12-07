import type { BackoffMs, IsTransient, ShouldRetry } from "./gh.core.gen.ts";

export const isTransient: IsTransient = (stderr) => !/HTTP 4\d\d/.test(stderr);

export const shouldRetry: ShouldRetry = (attempt, attempts, stderr) => attempt < attempts && isTransient(stderr);

export const backoffMs: BackoffMs = (delayMs, attempt) => delayMs * 2n ** (attempt - 1n);
