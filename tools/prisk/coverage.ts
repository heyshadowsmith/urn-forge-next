import { posix } from "node:path";

export type Coverage = Map<string, Map<number, number>>;

export const parseLcov = (text: string, root: string): Coverage => {
  const coverage: Coverage = new Map();
  let current: Map<number, number> | undefined;
  const prefix = root.endsWith("/") ? root : `${root}/`;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("SF:")) {
      let path = line.slice(3).replace(/\\/g, "/");
      if (path.startsWith(prefix)) path = path.slice(prefix.length);
      path = posix.normalize(path).replace(/^\.\//, "");
      current = coverage.get(path) ?? new Map();
      coverage.set(path, current);
    } else if (line.startsWith("DA:") && current) {
      const [number, hits] = line.slice(3).split(",");
      current.set(Number(number), Math.max(current.get(Number(number)) ?? 0, Number(hits)));
    } else if (line === "end_of_record") current = undefined;
  }
  return coverage;
};

export const diffCoverage = (coverage: Coverage, path: string, addedLines: number[]): number | undefined => {
  const file = coverage.get(path);
  if (file === undefined) return undefined;
  const executable = addedLines.filter((line) => file.has(line));
  if (executable.length === 0) return 100;
  const covered = executable.filter((line) => (file.get(line) ?? 0) > 0).length;
  return Math.floor((covered * 100) / executable.length);
};
