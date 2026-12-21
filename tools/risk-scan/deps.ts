import semver from "semver";
import * as v from "valibot";
import * as riskScan from "./risk-scan.generated.ts";

export const manifestOf = (path: string): string | undefined => {
  const manifest = riskScan.manifestOf(v.parse(riskScan.PathTextSchema, { path }));
  return manifest === "" ? undefined : manifest;
};

export interface DependencyChanges {
  added: string[];
  removed: string[];
  bumped: { name: string; major: boolean }[];
}

const major = (from: string, to: string): boolean => {
  const a = semver.minVersion(from);
  const b = semver.minVersion(to);
  if (a === null || b === null) return true;
  return a.major !== b.major || (a.major === 0 && b.major === 0 && a.minor !== b.minor);
};

export const dependencyChanges = (base: string | undefined, head: string | undefined): DependencyChanges => {
  const texts = { ...(base === undefined ? {} : { base }), ...(head === undefined ? {} : { head }) };
  const diff = riskScan.dependencyDiff(v.parse(riskScan.ManifestTextsSchema, texts));
  return { added: [...diff.added], removed: [...diff.removed], bumped: diff.bumped.map(({ name, from, to }) => ({ name, major: major(from, to) })) };
};

export const dependencyOccurrence = (changes: DependencyChanges): number | undefined => {
  const { changed, occurrence } = riskScan.dependencyOccurrence(v.parse(riskScan.DependencyChangesSchema, changes));
  return changed ? Number(occurrence.toString()) : undefined;
};
