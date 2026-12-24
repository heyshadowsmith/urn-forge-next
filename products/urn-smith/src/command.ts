export const USAGE = [
  "usage: urn-smith build [--strict] --out <contract folder> <file or folder>...",
  "       urn-smith check [--strict] <file or folder>...",
  "       urn-smith test [--strict] [--base <ref>] <file or folder>...",
  "",
].join("\n");

export type Command = { kind: "check"; strict: boolean; paths: string[]; test: boolean; base: string } | { kind: "build"; strict: boolean; paths: string[]; out: string };

export const commandOf = ([name, ...rest]: string[]): Command | undefined => {
  const strict = rest[0] === "--strict";
  const given = strict ? rest.slice(1) : rest;
  if (name === "build") {
    const [flag, out, ...paths] = given;
    return flag !== "--out" || out === undefined || paths.length === 0 ? undefined : { kind: "build", strict, paths, out };
  }
  if (name !== "check" && name !== "test") return undefined;
  const based = name === "test" && given[0] === "--base";
  const base = based ? given[1] : "HEAD";
  const paths = based ? given.slice(2) : given;
  if (base === undefined || paths.length === 0 || paths.includes("--strict") || paths.includes("--base")) return undefined;
  return { kind: "check", strict, paths, test: name === "test", base };
};
