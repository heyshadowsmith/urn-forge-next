import { type GithubRetryImplementation, isTransient } from "./github-retry.generated.ts";
import { Decimal } from "./runtime.ts";

const TWO = Decimal.of("2");

export const implementation: GithubRetryImplementation = {
  withinLimitCheck: ({ value: { attempt, attempts } }) => attempt.compare(attempts) <= 0,
  isTransient: ({ stderr }) => !/HTTP 4[0-9][0-9]/.test(stderr),
  shouldRetry: ({ stderr, attempt, attempts }) => attempt.compare(attempts) < 0 && isTransient({ stderr }),
  backoffMs: ({ "delay-ms": delay, attempt }) => delay.multiply(TWO.pow(Number(attempt.toString()) - 1)),
  isLastCall: ({ attempt, attempts }) => attempt.compare(attempts) >= 0,
};
