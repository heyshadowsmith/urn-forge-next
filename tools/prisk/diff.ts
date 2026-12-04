import type { Git } from "./git.ts";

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

const parseHunks = (patch: string): { added: Line[]; deleted: Line[] } => {
  const added: Line[] = [];
  const deleted: Line[] = [];
  let oldLine = 0;
  let newLine = 0;
  let inHunk = false;
  for (const line of patch.split("\n")) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (hunk) {
      oldLine = Number(hunk[1]);
      newLine = Number(hunk[2]);
      inHunk = true;
      continue;
    }
    if (!inHunk) continue;
    if (line.startsWith("+")) added.push({ number: newLine++, text: line.slice(1) });
    else if (line.startsWith("-")) deleted.push({ number: oldLine++, text: line.slice(1) });
    else if (line.startsWith(" ")) {
      oldLine++;
      newLine++;
    }
  }
  return { added, deleted };
};

export const collectChanges = (git: Git, mergeBase: string, head: string): Change[] => {
  const fields = git.run("diff", "--name-status", "-z", RENAME, mergeBase, head).split("\0");
  const entries: { status: Status; oldPath: string; path: string }[] = [];
  for (let i = 0; i < fields.length - 1; ) {
    const code = fields[i++];
    if (code.startsWith("R")) {
      const oldPath = fields[i++];
      const path = fields[i++];
      entries.push({ status: "R", oldPath, path });
    } else {
      const path = fields[i++];
      const status: Status = code === "A" ? "A" : code === "D" ? "D" : "M";
      entries.push({ status, oldPath: path, path });
    }
  }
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
