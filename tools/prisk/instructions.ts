import { posix } from "node:path";

const importsOf = (path: string, content: string): string[] =>
  content
    .split("\n")
    .map((line) => /^@(\S+)\s*$/.exec(line.trim())?.[1])
    .filter((target): target is string => target !== undefined)
    .map((target) => posix.normalize(posix.join(posix.dirname(path), target)));

export const followImports = (
  paths: string[],
  isRoot: (path: string) => boolean,
  read: (path: string) => string | undefined,
): string[] => {
  const existing = new Set(paths);
  const found = new Set(paths.filter((path) => isRoot(path)));
  const queue = [...found].sort();
  while (queue.length > 0) {
    const path = queue.shift() as string;
    for (const target of importsOf(path, read(path) ?? "")) {
      if (existing.has(target) && !found.has(target)) {
        found.add(target);
        queue.push(target);
      }
    }
  }
  return [...found].sort();
};
