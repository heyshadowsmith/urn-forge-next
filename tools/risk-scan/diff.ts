import * as v from "valibot";
import type { Git } from "./git.ts";
import * as riskScan from "./risk-scan.generated.ts";

export type Status = "A" | "M" | "D" | "R";

export interface Line {
  number: number;
  text: string;
}

export interface Change {
  path: string;
  oldPath: string;
  status: Status;
  binary: boolean;
  added: Line[];
  deleted: Line[];
  base?: string;
  head?: string;
}

const RENAME = "-M90%";

const plain = (lines: riskScan.Lines): Line[] => lines.map(({ number, text }) => ({ number: Number(number.toString()), text }));

const parseHunks = (patch: string): { added: Line[]; deleted: Line[] } => {
  const { added, deleted } = riskScan.parseHunks(v.parse(riskScan.PatchTextSchema, { patch }));
  return { added: plain(added), deleted: plain(deleted) };
};

export const collectChanges = (git: Git, mergeBase: string, head: string): Change[] => {
  const fields = git.run("diff", "--name-status", "-z", RENAME, mergeBase, head).split("\0");
  const entries = riskScan.parseNameStatus(v.parse(riskScan.NameStatusSchema, { fields })).map(({ status, "old-path": oldPath, path }) => ({ status: status as Status, oldPath, path }));
  return entries
    .map((entry) => {
      const paths = entry.status === "R" ? [entry.oldPath, entry.path] : [entry.path];
      const numstat = git.run("diff", "--numstat", RENAME, mergeBase, head, "--", ...paths);
      const binary = numstat.startsWith("-\t-\t");
      const patch = binary
        ? ""
        : git.run("diff", "-U0", "--no-color", "--no-ext-diff", RENAME, mergeBase, head, "--", ...paths);
      const { added, deleted } = parseHunks(patch);
      return {
        ...entry,
        binary,
        added,
        deleted,
        base: entry.status === "A" || binary ? undefined : git.show(mergeBase, entry.oldPath),
        head: entry.status === "D" || binary ? undefined : git.show(head, entry.path),
      };
    })
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
};
