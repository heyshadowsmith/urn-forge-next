import semver from "semver";

const FIELDS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];

export const LOCKFILES: Record<string, string> = {
  "package-lock.json": "package.json",
  "npm-shrinkwrap.json": "package.json",
  "yarn.lock": "package.json",
  "pnpm-lock.yaml": "package.json",
  "go.sum": "go.mod",
  "Cargo.lock": "Cargo.toml",
  "poetry.lock": "pyproject.toml",
  "Gemfile.lock": "Gemfile",
};

export const manifestOf = (path: string): string | undefined => {
  const slash = path.lastIndexOf("/");
  const name = path.slice(slash + 1);
  const manifest = LOCKFILES[name];
  return manifest === undefined ? undefined : `${path.slice(0, slash + 1)}${manifest}`;
};

export interface DependencyChanges {
  added: string[];
  removed: string[];
  bumped: { name: string; major: boolean }[];
}

const direct = (text: string | undefined): Map<string, string> => {
  const map = new Map<string, string>();
  if (text === undefined) return map;
  try {
    const manifest = JSON.parse(text);
    for (const field of FIELDS) {
      for (const [name, range] of Object.entries(manifest[field] ?? {})) map.set(name, String(range));
    }
  } catch {
    return map;
  }
  return map;
};

const major = (from: string, to: string): boolean => {
  const a = semver.minVersion(from);
  const b = semver.minVersion(to);
  if (a === null || b === null) return true;
  return a.major !== b.major || (a.major === 0 && b.major === 0 && a.minor !== b.minor);
};

export const dependencyChanges = (base: string | undefined, head: string | undefined): DependencyChanges => {
  const before = direct(base);
  const after = direct(head);
  const names = [...new Set([...before.keys(), ...after.keys()])].sort();
  const changes: DependencyChanges = { added: [], removed: [], bumped: [] };
  for (const name of names) {
    const from = before.get(name);
    const to = after.get(name);
    if (from === undefined) changes.added.push(name);
    else if (to === undefined) changes.removed.push(name);
    else if (from !== to) changes.bumped.push({ name, major: major(from, to) });
  }
  return changes;
};

export const dependencyOccurrence = (changes: DependencyChanges): number | undefined => {
  const total = changes.added.length + changes.removed.length + changes.bumped.length;
  if (total === 0) return undefined;
  if (total > 5) return 5;
  if (total > 1 || changes.added.length > 0 || changes.bumped.some((b) => b.major)) return 4;
  return 3;
};
