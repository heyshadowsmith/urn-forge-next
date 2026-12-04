import { execFileSync } from "node:child_process";

export interface Git {
  run(...args: string[]): string;
  tryRun(...args: string[]): string | undefined;
  show(rev: string, path: string): string | undefined;
}

export const gitAt = (cwd: string): Git => {
  const run = (...args: string[]): string =>
    execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      maxBuffer: 1 << 28,
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, LC_ALL: "C", GIT_CONFIG_NOSYSTEM: "1" },
    });
  const tryRun = (...args: string[]): string | undefined => {
    try {
      return run(...args);
    } catch {
      return undefined;
    }
  };
  return { run, tryRun, show: (rev, path) => tryRun("show", `${rev}:${path}`) };
};

export const lines = (text: string): string[] => text.split("\n").filter((line) => line !== "");
