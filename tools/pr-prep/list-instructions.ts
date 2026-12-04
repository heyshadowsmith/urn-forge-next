import { execFileSync } from "node:child_process";
import { instructionFiles } from "./instruction-files.ts";

const ref = process.argv[2] ?? "HEAD";
const git = (...args: string[]): string => execFileSync("git", args, { encoding: "utf8" });
const paths = git("ls-tree", "-r", "--name-only", ref).split("\n").filter(Boolean);

process.stdout.write(
  `${instructionFiles(paths, (path) => git("show", `${ref}:${path}`)).join("\n")}\n`,
);
