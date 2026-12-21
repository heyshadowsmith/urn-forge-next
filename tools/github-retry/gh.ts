import { spawnSync } from "node:child_process";
import * as v from "valibot";
import { backoffMs, FailureSchema, shouldRetry, WaitSchema } from "./github-retry.generated.ts";

export interface GithubOptions {
  retry?: boolean;
  delayMs?: number;
  ok?: RegExp;
}

export class GithubError extends Error {}

const sleep = (ms: number): void => {
  if (ms > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
};

const defaultDelay = (): number => {
  const fromEnv = Number(process.env.GH_RETRY_DELAY_MS);
  return Number.isInteger(fromEnv) && fromEnv >= 0 ? fromEnv : 1000;
};

export const retryWait = (attempt: number, attempts: number, stderr: string, delay: number): number | undefined => {
  const failure = v.parse(FailureSchema, { attempt, attempts, stderr });
  const wait = v.parse(WaitSchema, { "delay-ms": delay, attempt });
  return shouldRetry(failure) ? Number(backoffMs(wait).toString()) : undefined;
};

export const githubApi = (args: string[], options: GithubOptions = {}): string => {
  const attempts = options.retry === false ? 1 : 3;
  const delay = options.delayMs ?? defaultDelay();
  for (let attempt = 1; ; attempt++) {
    const result = spawnSync("gh", ["api", ...args], { encoding: "utf8" });
    if (result.status === 0) return result.stdout;
    const stderr = (result.stderr ?? "") || (result.error?.message ?? "");
    if (options.ok?.test(stderr)) return "";
    const wait = retryWait(attempt, attempts, stderr, delay);
    if (wait === undefined) {
      throw new GithubError(`gh api ${args.slice(0, 3).join(" ")} failed after ${attempt} attempt${attempt === 1 ? "" : "s"}: ${stderr.trim()}`);
    }
    process.stderr.write(`gh api ${args.slice(0, 3).join(" ")} failed (${stderr.trim()}); retrying\n`);
    sleep(wait);
  }
};

export const githubJson = <T>(args: string[], options: GithubOptions = {}): T => JSON.parse(githubApi(args, options)) as T;
