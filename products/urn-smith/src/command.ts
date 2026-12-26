export const USAGE = [
  "usage: urn-smith build [--strict] --out <contract folder> <file or folder>...",
  "       urn-smith check [--strict] <file or folder>...",
  "       urn-smith test [--strict] [--base <ref>] <file or folder>...",
  "       urn-smith [build | check | test] --help",
  "",
].join("\n");

export type Command =
  | { kind: "check"; strict: boolean; paths: string[] }
  | { kind: "test"; strict: boolean; base: string; paths: string[] }
  | { kind: "build"; strict: boolean; out: string; paths: string[] };

export interface RunResult {
  understood: boolean;
  strict: boolean;
  errors: boolean;
  warnings: boolean;
}

const COMMANDS = ["build", "check", "test"];

export const helpAsked = ([first = "", second]: readonly string[]): boolean => first === "--help" || (COMMANDS.includes(first) && second === "--help");

export const commandOf = ([name, ...rest]: readonly string[]): Command | undefined => {
  const strict = rest[0] === "--strict";
  const given = strict ? rest.slice(1) : rest;
  const option = name === "build" ? "--out" : name === "test" ? "--base" : undefined;
  const [value, paths] = given[0] === option ? [given[1], given.slice(2)] : [undefined, given];
  if (paths.length === 0 || [value ?? "", ...paths].some((word) => word.startsWith("--"))) return undefined;
  if (name === "check") return { kind: "check", strict, paths };
  if (name === "test") return { kind: "test", strict, base: value ?? "HEAD", paths };
  return value === undefined ? undefined : { kind: "build", strict, out: value, paths };
};

export const exitCodeOf = ({ understood, strict, errors, warnings }: RunResult): 0 | 1 | 2 => {
  if (!understood) return 2;
  return errors || (strict && warnings) ? 1 : 0;
};
