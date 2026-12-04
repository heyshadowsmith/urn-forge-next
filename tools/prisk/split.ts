import type { Band } from "./config.ts";
import type { Effect } from "./message.ts";
import type { SplitGroup, SplitPlan, Unit } from "./types.ts";

export interface SplitInput {
  units: Unit[];
  commits: { sha: string; paths: string[] }[];
  mergeBase: string;
  head: string;
  flips: string | undefined;
  readHead: (path: string) => string | undefined;
  score: (units: Unit[]) => { risk: number; band: Band };
}

const STEPS = ["prepare", "expand-schema", "add-dark", "flip", "modify", "contract"] as const;
const BAND_ORDER: Band[] = ["blocked", "elevated", "review", "auto"];

const stepOf = (unit: Unit, flips: string | undefined): (typeof STEPS)[number] => {
  if (unit.effect === "none") return "prepare";
  if (unit.effect === "additive") return unit.surface === "schema" ? "expand-schema" : "add-dark";
  if (unit.effect === "remove") return "contract";
  if (flips !== undefined && unit.path === flips) return "flip";
  return "modify";
};

const stem = (path: string): string => path.replace(/\.[^/]*$/, "");
const base = (path: string): string => stem(path).split("/").pop() ?? path;

export const planSplit = (input: SplitInput): SplitPlan => {
  const { units, flips } = input;
  const keyed = new Map<string, { step: (typeof STEPS)[number]; effect: Effect; band?: Band; units: Unit[] }>();
  for (const unit of units.filter((u) => !u.companion)) {
    const step = stepOf(unit, flips);
    const band = step === "modify" ? unit.band : undefined;
    const key = `${STEPS.indexOf(step)}:${band === undefined ? "" : BAND_ORDER.indexOf(band)}:${unit.effect}`;
    const group = keyed.get(key) ?? { step, effect: unit.effect, band, units: [] };
    group.units.push(unit);
    keyed.set(key, group);
  }
  const groups = [...keyed.entries()]
    .sort(([a], [b]) => {
      const [sa, ba] = a.split(":").map((n) => (n === "" ? -1 : Number(n)));
      const [sb, bb] = b.split(":").map((n) => (n === "" ? -1 : Number(n)));
      return sa - sb || ba - bb || (a < b ? -1 : 1);
    })
    .map(([, group]) => group);

  for (const group of groups) {
    if (group.step === "contract") {
      group.units.sort((a, b) => Number(a.surface === "schema") - Number(b.surface === "schema") || (a.path < b.path ? -1 : 1));
    }
  }

  const last = groups[groups.length - 1];
  const homeOf = (companion: Unit): (typeof groups)[number] | undefined => {
    if (companion.surface === "test") {
      const name = base(companion.path).replace(/[._-]test$|[._-]spec$|^test[._-]/, "");
      return groups.find((g) => g.units.some((u) => base(u.path) === name));
    }
    if (companion.surface === "docs") {
      const text = input.readHead(companion.path) ?? "";
      return groups.find((g) => g.units.some((u) => text.includes(u.path) || text.includes(base(u.path))));
    }
    const dir = companion.path.slice(0, companion.path.lastIndexOf("/") + 1);
    return groups.find((g) => g.units.some((u) => u.surface === "deps" && u.path.startsWith(dir) && !u.path.slice(dir.length).includes("/")));
  };
  for (const companion of units.filter((u) => u.companion)) (homeOf(companion) ?? last)?.units.push(companion);

  const groupOfPath = new Map<string, number>();
  groups.forEach((group, i) => group.units.forEach((u) => groupOfPath.set(u.path, i)));
  const manual: string[] = [];
  const commitsOf: string[][] = groups.map(() => []);
  for (const commit of input.commits) {
    const touched = [...new Set(commit.paths.map((p) => groupOfPath.get(p)).filter((g): g is number => g !== undefined))];
    if (touched.length === 1) commitsOf[touched[0]].push(commit.sha);
    else if (touched.length > 1) {
      manual.push(commit.sha);
      touched.forEach((g) => commitsOf[g].push(commit.sha));
    }
  }
  const strategy = manual.length === 0 ? "cherry-pick" : "file-level";

  const result: SplitGroup[] = groups.map((group, i) => {
    const { risk, band } = input.score(group.units);
    return {
      step: group.step,
      effect: group.effect,
      risk,
      band,
      paths: group.units.map((u) => u.path).sort(),
      commits: commitsOf[i],
    };
  });

  const commands: string[] = [];
  let previous = input.mergeBase;
  result.forEach((group, i) => {
    const branch = `split/${i + 1}-${group.step}`;
    commands.push(`git switch -c ${branch} ${previous}`);
    if (strategy === "cherry-pick") commands.push(`git cherry-pick ${group.commits.join(" ")}`);
    else {
      commands.push(`git checkout ${input.head} -- ${group.paths.join(" ")}`);
      commands.push(`git commit`);
    }
    previous = branch;
  });

  return { strategy, groups: result, manual, commands };
};
