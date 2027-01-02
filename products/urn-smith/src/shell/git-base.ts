import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { changedSince as changedBetween, type ChangedScope, changedStatementLines, generatedBeside, importsOf } from "../scenarios/changed.ts";
import type { ContractWithFeatures } from "../scenarios/domains.ts";
import { featuresFolder } from "../scenarios/facts.ts";
import type { Sources } from "../scenarios/purity.ts";

const git = (folder: string, ...words: string[]): string | undefined => {
  const { status, stdout } = spawnSync("git", words, { cwd: folder, encoding: "utf8", maxBuffer: Infinity });
  return status === 0 ? stdout : undefined;
};

const atBase = (base: string, path: string): string | undefined => git(dirname(path), "show", `${base}:./${basename(path)}`);

const featuresAtBase = (base: string, contract: string): string[] => {
  const folder = featuresFolder(contract);
  const listed = git(dirname(folder), "ls-tree", "--full-tree", "--name-only", `${base}:./${basename(folder)}`) ?? "";
  return listed.split("\n").filter((name) => name.endsWith(".feature")).flatMap((name) => atBase(base, join(folder, name)) ?? []);
};

export const changedLines = (path: string, text: string, base: string): Set<number> => changedStatementLines(text, atBase(base, path) ?? "");

export const changedSince = (domain: ContractWithFeatures, implementation: string, sources: Sources, base: string): ChangedScope => {
  const start = resolve(implementation);
  const imports = importsOf(start, sources, resolve(generatedBeside(implementation, domain)));
  const now = {
    implementation: sources.get(start) ?? "",
    contract: readFileSync(domain.contract, "utf8"),
    features: domain.features.map(({ path }) => readFileSync(path, "utf8")),
    imports: new Map(imports.map((path) => [path, sources.get(path)])),
  };
  const [before, contract] = [atBase(base, implementation), atBase(base, domain.contract)];
  if (before === undefined || contract === undefined) return changedBetween(domain, now, undefined);
  return changedBetween(domain, now, { implementation: before, contract, features: featuresAtBase(base, domain.contract), imports: new Map(imports.map((path) => [path, atBase(base, path)])) });
};

const textsAt = (folder: string, commit: string, wanted: RegExp): Map<string, string> => {
  const listed = (git(folder, "ls-tree", "-r", "-z", commit) ?? "").split("\0").flatMap((line) => {
    const [about = "", name = ""] = line.split("\t");
    return wanted.test(name) ? [{ name, object: about.split(" ").at(-1)! }] : [];
  });
  const { stdout } = spawnSync("git", ["cat-file", "--batch"], { cwd: folder, input: listed.map(({ object }) => `${object}\n`).join(""), maxBuffer: Infinity });
  const texts = new Map<string, string>();
  let start = 0;
  for (const { name } of listed) {
    const from = stdout.indexOf("\n", start) + 1;
    const end = from + Number(stdout.toString("utf8", start, from).trim().split(" ").at(-1));
    texts.set(name, stdout.toString("utf8", from, end));
    start = end + 1;
  }
  return texts;
};

export interface FolderAtBase {
  found: boolean;
  texts: ReadonlyMap<string, string>;
}

const CONTRACT_OR_FEATURE = /^[^/]+(?:\.contract\.yaml|\.features\/[^/]+\.feature)$/u;

export const folderAtBase = (folder: string, base: string): FolderAtBase => {
  if (git(folder, "rev-parse", "--verify", "--quiet", "HEAD") === undefined) return { found: true, texts: new Map() };
  const tip = git(folder, "rev-parse", "--verify", "--quiet", "--end-of-options", `${base}^{commit}`)?.trim();
  if (tip === undefined) return { found: false, texts: new Map() };
  return { found: true, texts: textsAt(folder, git(folder, "merge-base", tip, "HEAD")?.trim() ?? tip, CONTRACT_OR_FEATURE) };
};
