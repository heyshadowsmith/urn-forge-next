import { spawnSync } from "node:child_process";
import * as v from "valibot";
import { backoffMs, shouldRetry } from "./gh.core.ts";
import { GhAttemptSchema, GhAttemptsSchema, GhDelayMsSchema, GhStderrSchema, parseGh } from "./gh.gen.ts";

export interface GhOptions {
  retry?: boolean;
  attempts?: number;
  delayMs?: number;
  ok?: RegExp;
}

export class GhError extends Error {
  readonly stderr: string;

  constructor(message: string, stderr: string) {
    super(message);
    this.stderr = stderr;
  }
}

const sleep = (ms: number): void => {
  if (ms > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
};

const defaultDelay = (): number => {
  const fromEnv = Number(process.env.GH_RETRY_DELAY_MS);
  return Number.isInteger(fromEnv) && fromEnv >= 0 && process.env.GH_RETRY_DELAY_MS !== undefined ? fromEnv : 1000;
};

export const retryWait = (attempt: number, attempts: number, stderr: string, delay: number): number | undefined => {
  const [at, limit, error] = [v.parse(GhAttemptSchema, attempt), v.parse(GhAttemptsSchema, attempts), v.parse(GhStderrSchema, stderr)];
  const retry = shouldRetry(at, limit, error);
  const verdict = parseGh({ attempt: at, attempts: limit, stderr: error, "delay-ms": delay, status: retry ? "retrying" : "stopped" });
  return verdict.status === "retrying" ? Number(backoffMs(v.parse(GhDelayMsSchema, delay), at)) : undefined;
};

export const ghApi = (args: string[], options: GhOptions = {}): string => {
  const attempts = options.retry === false ? 1 : (options.attempts ?? 3);
  const delay = options.delayMs ?? defaultDelay();
  for (let attempt = 1; ; attempt++) {
    const result = spawnSync("gh", ["api", ...args], { encoding: "utf8" });
    if (result.status === 0) return result.stdout;
    const stderr = (result.stderr ?? "") || (result.error?.message ?? "");
    if (options.ok?.test(stderr)) return "";
    const wait = retryWait(attempt, attempts, stderr, delay);
    if (wait === undefined) {
      throw new GhError(`gh api ${args.slice(0, 3).join(" ")} failed after ${attempt} attempt${attempt === 1 ? "" : "s"}: ${stderr.trim()}`, stderr);
    }
    process.stderr.write(`gh api ${args.slice(0, 3).join(" ")} failed (${stderr.trim()}); retrying\n`);
    sleep(wait);
  }
};

export const ghJson = <T>(args: string[], options: GhOptions = {}): T => JSON.parse(ghApi(args, options)) as T;
