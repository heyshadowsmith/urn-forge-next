import { spawnSync } from "node:child_process";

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

export const transient = (stderr: string): boolean => !/HTTP 4\d\d/.test(stderr);

const defaultDelay = (): number => {
  const fromEnv = Number(process.env.GH_RETRY_DELAY_MS);
  return Number.isFinite(fromEnv) && process.env.GH_RETRY_DELAY_MS !== undefined ? fromEnv : 1000;
};

export const ghApi = (args: string[], options: GhOptions = {}): string => {
  const attempts = options.retry === false ? 1 : (options.attempts ?? 3);
  const delay = options.delayMs ?? defaultDelay();
  for (let attempt = 1; ; attempt++) {
    const result = spawnSync("gh", ["api", ...args], { encoding: "utf8" });
    if (result.status === 0) return result.stdout;
    const stderr = (result.stderr ?? "") || (result.error?.message ?? "");
    if (options.ok?.test(stderr)) return "";
    if (attempt >= attempts || !transient(stderr)) {
      throw new GhError(`gh api ${args.slice(0, 3).join(" ")} failed after ${attempt} attempt${attempt === 1 ? "" : "s"}: ${stderr.trim()}`, stderr);
    }
    process.stderr.write(`gh api ${args.slice(0, 3).join(" ")} failed (${stderr.trim()}); retrying\n`);
    sleep(delay * 2 ** (attempt - 1));
  }
};

export const ghJson = <T>(args: string[], options: GhOptions = {}): T => JSON.parse(ghApi(args, options)) as T;
