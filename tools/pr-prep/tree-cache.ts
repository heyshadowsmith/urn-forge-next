import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export interface Result {
  check: string;
  ok: boolean;
  output: string;
}

export const cacheKey = (tree: string, nodeVersion: string, scripts: string[]): string => {
  const major = /^v?(\d+)/.exec(nodeVersion)?.[1] ?? nodeVersion;
  return `${tree}-node${major}-${scripts.join(",").replace(/[^a-z0-9,:-]/gi, "_")}`;
};

export const readCache = (dir: string, key: string): Result[] | undefined => {
  try {
    const results = JSON.parse(readFileSync(join(dir, `${key}.json`), "utf8")) as Result[];
    return Array.isArray(results) && results.every((result) => result.ok) ? results : undefined;
  } catch {
    return undefined;
  }
};

export const writeCache = (dir: string, key: string, results: Result[]): void => {
  if (results.length === 0 || !results.every((result) => result.ok)) return;
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${key}.json`), JSON.stringify(results.map(({ check, ok }) => ({ check, ok, output: "" }))));
};

export const pool = async <T, R>(items: T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> => {
  const results: R[] = new Array(items.length);
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < items.length) {
      const index = next++;
      results[index] = await work(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, worker));
  return results;
};

export const coverageFile = (dir: string, tree: string): string => join(dir, `${tree}.lcov.info`);

const COVERAGE = ["--experimental-test-coverage", "'--test-coverage-exclude=**/node_modules/**'", "--test-reporter=dot", "--test-reporter-destination=stdout", "--test-reporter=lcov"];

export const withCoverage = (script: string, lcov: string): string | undefined => {
  const found = /^node --test(?= |$)/u.exec(script);
  if (found === null) return undefined;
  return [found[0], ...COVERAGE, `'--test-reporter-destination=${lcov}'`, script.slice(found[0].length).trim()].filter((part) => part !== "").join(" ");
};
