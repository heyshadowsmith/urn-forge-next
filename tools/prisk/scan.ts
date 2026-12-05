import { posix } from "node:path";
import { parse as parseYaml } from "yaml";
import { classifier, destructiveSchema, additiveSchema } from "./classify.ts";
import { BANDS, ConfigError, parseRiskMap, rollout, type Band, type RiskMap, type Surface } from "./config.ts";
import { parseLcov, diffCoverage, type Coverage } from "./coverage.ts";
import { collectChanges, type Change } from "./diff.ts";
import { dependencyChanges, dependencyOccurrence, manifestOf } from "./deps.ts";
import { gitAt, lines, type Git } from "./git.ts";
import { gitignoreMatcher } from "./globs.ts";
import { logicLines } from "./logic-lines.ts";
import { EFFECTS, declaredEffect, lintTrailers, parseMessage, trailerValues, type Effect, type Message } from "./message.ts";
import { flagFlips, onlyValuesChanged, parseRegistry, removedFlags, type Registry } from "./registry.ts";
import { additiveShape, complexity, exportedNames, flagGuardedLines, identifierPairs, importedPaths, isScript, structure, typeOnly } from "./ts-analysis.ts";
import type { Adapters, Failure, Report, SplitPlan, Unit, Verdict, Verification } from "./types.ts";
import { planSplit } from "./split.ts";

export interface ScanInput {
  cwd: string;
  base: string;
  head: string;
  coverage?: string;
  suite?: "passed" | "failed" | "unknown";
  prBody?: string;
  openPrs?: number[];
  adapters?: Adapters;
  configPath?: string;
}

export interface ScanResult {
  report: Report;
  exitCode: 0 | 1 | 2;
  map: RiskMap;
}

const RUNTIME: Surface[] = ["code", "config", "deps", "schema", "contract"];
const COMPANION: Surface[] = ["test", "docs"];
const ORDER: Verdict[] = ["invalid", "split", "blocked", "elevated", "review", "auto"];
const strength = (effect: Effect): number => EFFECTS.indexOf(effect);
const byPath = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

interface Commit {
  sha: string;
  message: Message;
  raw: string;
  paths: string[];
  effect: Effect | undefined;
}

interface Work {
  change: Change;
  surface: Surface;
  tier: number;
  matched: boolean;
  companion: boolean;
  lockfile: boolean;
  commits: Commit[];
  declared: Effect;
  effect: Effect;
  verification: Verification;
  flag: string | undefined;
  logic: number;
  reversible: boolean;
}

export const bandOf = (map: RiskMap, rpn: number): Band =>
  BANDS.find((band) => rpn >= map.bands[band][0] && rpn <= map.bands[band][1]) ?? "blocked";

const stricter = (a: Band, b: Band): Band => (BANDS.indexOf(a) >= BANDS.indexOf(b) ? a : b);

export const loadMap = (git: Git, mergeBase: string, head: string, configPath = "risk-map.yml"): { map: RiskMap; fromHead: boolean } => {
  const fromBase = git.show(mergeBase, configPath);
  const text = fromBase ?? git.show(head, configPath);
  if (text === undefined) throw new ConfigError(`${configPath} was not found on the base or the head`);
  return { map: parseRiskMap(text), fromHead: fromBase === undefined };
};

const readCommits = (git: Git, mergeBase: string, head: string): Commit[] =>
  lines(git.run("rev-list", "--reverse", "--no-merges", `${mergeBase}..${head}`)).map((sha) => {
    const raw = git.run("log", "-1", "--format=%B", sha);
    const message = parseMessage(raw);
    const fields = git.run("diff-tree", "--no-commit-id", "-r", "-M90%", "--name-status", "-z", sha).split("\0");
    const paths: string[] = [];
    for (let i = 0; i < fields.length - 1; ) {
      const code = fields[i++];
      if (code.startsWith("R")) {
        i++;
        paths.push(fields[i++]);
      } else paths.push(fields[i++]);
    }
    return { sha, raw, message, paths, effect: declaredEffect(message) };
  });

const hotspotIncidents = (git: Git, mergeBase: string, path: string, map: RiskMap): number => {
  const until = Number(git.run("show", "-s", "--format=%ct", mergeBase).trim());
  const since = until - map.occurrence.hotspot.lookback_days * 86400;
  const log = git.tryRun(
    "log",
    "--format=%H%x1f%ct%x1f%s%x1f%(trailers:key=Incident,valueonly,separator=%x2c)%x1e",
    mergeBase,
    "--",
    path,
  );
  if (log === undefined) return 0;
  return log
    .split("\x1e")
    .map((record) => record.trim())
    .filter(Boolean)
    .map((record) => record.split("\x1f"))
    .filter(([, time]) => Number(time) >= since && Number(time) <= until)
    .filter(([, , subject, incident]) => /^fix(?:\([^)]*\))?!?:/.test(subject) || /^Revert /.test(subject) || (incident ?? "").trim() !== "")
    .length;
};

const structuredEqual = (path: string, base: string, head: string): boolean | undefined => {
  try {
    if (path.endsWith(".json")) return JSON.stringify(JSON.parse(base)) === JSON.stringify(JSON.parse(head));
    if (/\.ya?ml$/.test(path)) return JSON.stringify(parseYaml(base)) === JSON.stringify(parseYaml(head));
  } catch {
    return false;
  }
  return undefined;
};

const subset = (base: unknown, head: unknown): boolean => {
  if (base === null || typeof base !== "object") return JSON.stringify(base) === JSON.stringify(head);
  if (head === null || typeof head !== "object" || Array.isArray(base) !== Array.isArray(head)) return false;
  if (Array.isArray(base)) return base.every((value, i) => subset(value, (head as unknown[])[i]));
  return Object.entries(base as Record<string, unknown>).every(([key, value]) => key in (head as object) && subset(value, (head as Record<string, unknown>)[key]));
};

const structuredSubset = (path: string, base: string, head: string): boolean => {
  try {
    if (path.endsWith(".json")) return subset(JSON.parse(base), JSON.parse(head));
    if (/\.ya?ml$/.test(path)) return subset(parseYaml(base), parseYaml(head));
  } catch {
    return false;
  }
  return false;
};

export const scan = (input: ScanInput): ScanResult => {
  const git = gitAt(input.cwd);
  const mergeBase = git.run("merge-base", input.base, input.head).trim();
  const head = git.run("rev-parse", input.head).trim();
  const configPath = input.configPath ?? "risk-map.yml";
  const { map } = loadMap(git, mergeBase, head, configPath);
  const suite = input.suite ?? "unknown";
  const coverage: Coverage | undefined = input.coverage === undefined ? undefined : parseLcov(input.coverage, input.cwd);
  const adapters = input.adapters ?? {};
  const headPaths = lines(git.run("ls-tree", "-r", "--name-only", head));
  const classify = classifier(map, headPaths, (path) => git.show(head, path));
  const registryPath = map.detection.flags?.registry;
  const baseRegistry: Registry = parseRegistry(registryPath ? git.show(mergeBase, registryPath) : undefined);
  const headRegistry: Registry = parseRegistry(registryPath ? git.show(head, registryPath) : undefined);
  const changes = collectChanges(git, mergeBase, head);
  const commits = readCommits(git, mergeBase, head);
  const invalid: Failure[] = [];
  const changedPaths = new Set(changes.map((c) => c.path));

  const work: Work[] = changes.map((change) => {
    const { surface, matched } = classify.surface(change.path);
    const { tier } = classify.tier(change.path);
    const manifest = manifestOf(change.path);
    const lockfile = surface === "deps" && manifest !== undefined && changedPaths.has(manifest);
    const touching = commits.filter((c) => c.paths.includes(change.path));
    const declared = touching
      .map((c) => c.effect)
      .filter((e): e is Effect => e !== undefined)
      .reduce<Effect>((a, b) => (strength(b) > strength(a) ? b : a), "none");
    const flag = touching.flatMap((c) => trailerValues(c.message, "Flag"))[0];
    return {
      change,
      surface,
      tier,
      matched,
      companion: COMPANION.includes(surface) || lockfile,
      lockfile,
      commits: touching,
      declared,
      effect: COMPANION.includes(surface) || lockfile ? "none" : declared,
      verification: null,
      flag,
      logic: logicLines(change).count,
      reversible: true,
    };
  });
  const unitOf = new Map(work.map((w) => [w.change.path, w]));

  for (const commit of commits) {
    for (const problem of lintTrailers(commit.raw)) {
      invalid.push({ check: "lint", rule: problem.rule, message: problem.message, commit: commit.sha });
    }
    const touched = commit.paths.map((p) => unitOf.get(p)).filter((w): w is Work => w !== undefined);
    if (touched.length > 0 && touched.every((w) => w.surface === "test" || w.surface === "docs") && commit.effect !== undefined && commit.effect !== "none") {
      invalid.push({ check: "lint", rule: "trailer-effect-companion", message: "commits that touch only test or docs files must use Effect: none", commit: commit.sha });
    }
    if (commit.message.type === "chore" && (commit.effect === "modify" || commit.effect === "remove") && !touched.every((w) => w.surface === "deps")) {
      invalid.push({ check: "lint", rule: "trailer-effect-type-compat", message: "chore allows Effect: modify or remove only for dependency changes", commit: commit.sha });
    }
    for (const flag of trailerValues(commit.message, "Flag")) {
      if (baseRegistry.get(flag) !== false && headRegistry.get(flag) !== false) {
        invalid.push({ check: "verify", rule: "flag-registered-off", message: `Flag: ${flag} is not in the flag registry with default: off`, commit: commit.sha });
      }
    }
  }

  const renamePairs = new Map<string, string>();
  const reverse = new Map<string, string>();
  const conflicted = new Set<string>();
  const fileRenames = new Map<string, string>();
  for (const w of work) if (w.change.status === "R") fileRenames.set(w.change.oldPath.replace(/\.[^./]+$/, ""), w.change.path.replace(/\.[^./]+$/, ""));
  const pairsByUnit = new Map<string, [string, string][] | undefined>();
  for (const w of work) {
    const { change } = w;
    if (w.companion || !isScript(change.path) || change.base === undefined || change.head === undefined) continue;
    try {
      const before = structure(change.oldPath, change.base, (target) => fileRenames.get(target) ?? target);
      const after = structure(change.path, change.head);
      const pairs = identifierPairs(before, after);
      pairsByUnit.set(change.path, pairs);
      for (const [from, to] of pairs ?? []) {
        if ((renamePairs.has(from) && renamePairs.get(from) !== to) || (reverse.has(to) && reverse.get(to) !== from)) conflicted.add(from);
        renamePairs.set(from, to);
        reverse.set(to, from);
      }
    } catch {
      pairsByUnit.set(change.path, undefined);
    }
  }

  const mechanical = (w: Work): boolean => {
    const { change } = w;
    if (change.status !== "M" && change.status !== "R") return false;
    if (change.base === undefined || change.head === undefined) return false;
    if (change.base === change.head) return true;
    if (isScript(change.path)) {
      const pairs = pairsByUnit.get(change.path);
      return pairs !== undefined && pairs.every(([from]) => !conflicted.has(from));
    }
    return structuredEqual(change.path, change.base, change.head) === true;
  };

  const testsTouched = work.some((w) => w.surface === "test" && w.change.status !== "A");
  const coverageOf = (w: Work): number | undefined => {
    if (coverage === undefined) return undefined;
    const measured = diffCoverage(coverage, w.change.path, w.change.added.map((l) => l.number));
    if (measured !== undefined || w.change.head === undefined) return measured;
    return safe(() => typeOnly(w.change.path, w.change.head!), false) ? 100 : undefined;
  };
  const executable = (w: Work): boolean => isScript(w.change.path) || (coverage?.has(w.change.path) ?? false);

  const testedImports = new Set<string>();
  for (const [file, hits] of coverage ?? new Map<string, Map<number, number>>()) {
    if (!isScript(file) || ![...hits.values()].some((h) => h > 0)) continue;
    const text = git.show(head, file);
    if (text !== undefined) safe(() => importedPaths(file, text), []).forEach((path) => testedImports.add(path));
  }
  const runsOnPullRequest = (change: Change): boolean => {
    if (!/^\.github\/workflows\/[^/]+\.ya?ml$/.test(change.path) || change.head === undefined) return false;
    const on = safe(() => (parseYaml(change.head!) as { on?: unknown } | null)?.on, undefined);
    if (typeof on === "string") return on === "pull_request";
    if (Array.isArray(on)) return on.includes("pull_request");
    return typeof on === "object" && on !== null && "pull_request" in on;
  };

  const newModules = new Set<string>();
  const newNames = new Set<string>();
  const removalSignals = (w: Work): string[] => {
    const { change } = w;
    const signals: string[] = [];
    if (change.status === "D") signals.push("file deleted");
    if (isScript(change.path) && change.base !== undefined) {
      try {
        const before = exportedNames(change.oldPath, change.base);
        const after = change.head === undefined ? new Set<string>() : exportedNames(change.path, change.head);
        const gone = [...before].filter((name) => !after.has(name) && !(renamePairs.has(name) && after.has(renamePairs.get(name)!)));
        if (gone.length > 0) signals.push(`deleted exports: ${gone.sort().join(", ")}`);
      } catch {
        signals.push("exports could not be parsed");
      }
    }
    if (registryPath !== undefined && change.path === registryPath) {
      const gone = removedFlags(baseRegistry, headRegistry);
      if (gone.length > 0) signals.push(`removed flags: ${gone.join(", ")}`);
    }
    if (w.surface === "schema") {
      const found = destructiveSchema(change.added.map((l) => l.text));
      if (found.length > 0) signals.push(`destructive schema operations: ${found.join(" | ")}`);
    }
    if (w.surface === "contract" && adapters.contract) {
      const breaking = adapters.contract.breakingChanges({ path: change.path, base: change.base, head: change.head });
      if (breaking > 0) signals.push(`${breaking} breaking contract changes`);
    }
    if (w.surface === "deps" && !w.lockfile) {
      const removed = dependencyChanges(change.base, change.head).removed;
      if (removed.length > 0) signals.push(`removed dependencies: ${removed.join(", ")}`);
    }
    return signals;
  };

  const additiveProblems = (w: Work): string[] => {
    const { change } = w;
    const problems: string[] = [];
    if (testsTouched) problems.push("an existing test file was modified or deleted");
    if (w.surface === "schema") {
      if (!additiveSchema(change.added.map((l) => l.text).join("\n"))) problems.push("the migration does more than add tables, nullable columns, defaulted columns or concurrent indexes");
      return problems;
    }
    if (w.surface === "contract") {
      if (!adapters.contract) problems.push("no contract checker is configured");
      else if (adapters.contract.breakingChanges({ path: change.path, base: change.base, head: change.head }) > 0) problems.push("the contract checker reports breaking changes");
      return problems;
    }
    if (w.surface === "deps") {
      const deps = dependencyChanges(change.base, change.head);
      if (deps.removed.length > 0 || deps.bumped.length > 0) problems.push("dependencies were bumped or removed, not only added");
      return problems;
    }
    if (change.status === "A") {
      if (isScript(change.path)) {
        newModules.add(change.path.replace(/\.[^./]+$/, ""));
        try {
          exportedNames(change.path, change.head ?? "").forEach((name) => newNames.add(name));
        } catch {
          problems.push("the new file could not be parsed");
        }
      }
      return problems;
    }
    if (change.deleted.some((l) => l.text.trim() !== "")) problems.push("existing lines were changed or deleted");
    if (change.head === undefined) return [...problems, "the file was deleted"];
    if (isScript(change.path)) {
      const shape = additiveShape(change.path, change.head, new Set(change.added.map((l) => l.number)), w.flag);
      shape.newNames.forEach((name) => newNames.add(name));
      if (shape.offending.length > 0) problems.push(`lines ${shape.offending.join(", ")} edit existing behavior outside a flag check`);
    } else if (/\.(?:json|ya?ml)$/.test(change.path)) {
      if (!structuredSubset(change.path, change.base ?? "", change.head)) problems.push("existing values were changed");
    } else problems.push("additive changes can only be proven for scripts, JSON, YAML, schema and contracts");
    return problems;
  };

  for (const w of work) {
    if (w.companion) continue;
    const runtime = RUNTIME.includes(w.surface);
    if (mechanical(w)) {
      w.effect = "none";
      w.verification = "mechanical";
      continue;
    }
    if (w.effect === "none") {
      const testBacked = !testsTouched && suite === "passed" && (coverageOf(w) ?? 0) >= map.detection.d2_min_coverage;
      if ((w.surface === "code" || w.surface === "build") && testBacked) w.verification = "test-backed";
      else if (runtime) {
        invalid.push({
          check: "verify",
          rule: "effect-none",
          path: w.change.path,
          message:
            w.surface === "code"
              ? "Effect: none needs a mechanical check or tests: no existing test edited, suite passing and diff coverage at least the minimum"
              : `Effect: none on a ${w.surface} file needs a mechanical check, which did not pass`,
        });
      } else w.verification = "unverified";
    } else if (w.effect === "additive") {
      if (!runtime) w.verification = "unverified";
      else {
        const problems = additiveProblems(w);
        if (problems.length === 0) w.verification = "verified";
        else for (const message of problems) invalid.push({ check: "verify", rule: "effect-additive", path: w.change.path, message });
      }
    }
    if (runtime && w.effect !== "remove") {
      const signals = removalSignals(w);
      for (const signal of signals) invalid.push({ check: "verify", rule: "effect-under-declared", path: w.change.path, message: `declared ${w.effect}, but found ${signal}` });
    }
  }

  for (const w of work) {
    if (w.companion || w.change.status !== "M" || !isScript(w.change.path) || w.change.head === undefined) continue;
    if (newModules.size === 0 && newNames.size === 0) break;
    const guarded = w.flag === undefined ? new Set<number>() : flagGuardedLines(w.change.path, w.change.head, w.flag);
    for (const line of w.change.added) {
      if (guarded.has(line.number)) continue;
      const specifier = /from\s+["']([^"']+)["']|require\(\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']/.exec(line.text);
      const target = specifier ? (specifier[1] ?? specifier[2] ?? specifier[3]) : undefined;
      const resolved = target?.startsWith(".") ? posix.normalize(posix.join(posix.dirname(w.change.path), target)).replace(/\.[^./]+$/, "") : undefined;
      const name = [...newNames].find((n) => new RegExp(`\\b${n.replace(/[$]/g, "\\$")}\\b`).test(line.text));
      if ((resolved !== undefined && newModules.has(resolved)) || (name !== undefined && w.verification !== "verified")) {
        invalid.push({ check: "verify", rule: "effect-additive", path: w.change.path, message: `line ${line.number} adds a call site for new code outside a flag check` });
        break;
      }
    }
  }

  for (const w of work) {
    const flagged =
      (w.surface === "schema" && destructiveSchema(w.change.added.map((l) => l.text)).length > 0) ||
      (w.surface === "contract" && (w.effect === "remove" || w.effect === "modify")) ||
      classify.irreversiblePath(w.change.path);
    const declaredNo = w.commits.some((c) => trailerValues(c.message, "Reversible").includes("no"));
    w.reversible = !(flagged || declaredNo);
    if (flagged && w.commits.some((c) => trailerValues(c.message, "Reversible").includes("yes"))) {
      invalid.push({ check: "verify", rule: "reversible", path: w.change.path, message: "Reversible: yes on a change a detector marks irreversible" });
    }
  }

  const headMapValid = (() => {
    const text = git.show(head, configPath);
    if (text === undefined) return false;
    try {
      parseRiskMap(text);
      return true;
    } catch {
      return false;
    }
  })();

  const units: Unit[] = work.map((w) => {
    const { change } = w;
    const reasons: string[] = [];
    const flagGated = w.flag !== undefined && (baseRegistry.get(w.flag) === false || headRegistry.get(w.flag) === false);
    const rollout = flagGated || classify.canary(change.path);
    const cx = isScript(change.path) && change.head !== undefined
      ? safe(() => complexity(change.path, change.head!) - (change.base === undefined ? 0 : complexity(change.oldPath, change.base)), 0)
      : 0;
    const hotspots = change.status === "A" || w.companion ? 0 : hotspotIncidents(git, mergeBase, change.oldPath, map);
    const cov = executable(w) ? coverageOf(w) : undefined;
    const covValue = cov === undefined ? (executable(w) && coverage !== undefined ? 0 : null) : cov;

    let S: number;
    let O: number;
    let D: number;
    if (w.lockfile) {
      S = 1;
      O = 1;
      D = 1;
      reasons.push("S, O, D: lockfile scored with its manifest");
    } else {
      const t = w.tier;
      switch (w.surface) {
        case "docs":
        case "test":
          S = 1;
          reasons.push(`S: ${w.surface}`);
          break;
        case "build":
          S = Math.min(t, 2);
          reasons.push(`S: build, tier ${t} capped at 2`);
          break;
        case "deps":
          S = Math.max(t, 3);
          reasons.push(`S: deps, tier ${t} raised to at least 3`);
          break;
        case "contract":
        case "schema":
          S = Math.max(t, 4);
          reasons.push(`S: ${w.surface}, tier ${t} raised to at least 4`);
          break;
        case "instruction":
          S = Math.max(t, 4);
          reasons.push(`S: instruction, tier ${t} raised to at least 4`);
          break;
        default:
          S = t;
          reasons.push(`S: tier ${t}`);
      }
      if (!w.reversible) {
        S = Math.min(5, S + 1);
        reasons.push("S: +1, not reversible");
      }

      if (w.companion) {
        O = 1;
        reasons.push(`O: ${w.surface}`);
      } else {
        const rows: { o: number; why: string }[] = [];
        if (w.effect === "none" && (w.verification === "mechanical" || w.verification === "test-backed")) rows.push({ o: 1, why: `none, ${w.verification}` });
        else if (w.effect === "additive" && w.verification === "verified") rows.push({ o: 2, why: "additive, verified unreachable" });
        else {
          const deps = w.surface === "deps" ? dependencyOccurrence(dependencyChanges(change.base, change.head)) : undefined;
          if (deps !== undefined) rows.push({ o: deps, why: "dependency changes" });
          else if (w.surface === "deps" && manifestOf(change.path) !== undefined) rows.push({ o: 3, why: "lockfile without its manifest" });
          else {
            const { o3_max, o4_max } = map.occurrence.logic_lines;
            const size = w.logic <= o3_max ? 3 : w.logic <= o4_max ? 4 : 5;
            rows.push({ o: size, why: `${w.effect}${w.verification === "unverified" ? " (unverified)" : ""}, ${w.logic} logic lines` });
            const c = map.occurrence.complexity_delta;
            const byCx = cx <= c.o3_max ? 3 : cx <= c.o4_max ? 4 : 5;
            if (byCx > 3) rows.push({ o: byCx, why: `complexity +${cx}` });
          }
        }
        const h = map.occurrence.hotspot;
        if (hotspots >= h.o5_incidents) rows.push({ o: 5, why: `hotspot, ${hotspots} incidents` });
        else if (hotspots >= h.o4_incidents) rows.push({ o: 4, why: `hotspot, ${hotspots} incident${hotspots === 1 ? "" : "s"}` });
        const pattern = map.occurrence.concurrency_patterns.find((p) => change.added.some((l) => new RegExp(p).test(l.text)));
        if (pattern !== undefined) rows.push({ o: 5, why: `concurrency pattern ${pattern}` });
        const top = rows.reduce((a, b) => (b.o > a.o ? b : a), { o: 1, why: "no risk signal" });
        O = top.o;
        reasons.push(`O: ${top.why}`);
      }

      const d = ((): { d: number; why: string } => {
        if (w.surface === "docs") return { d: 1, why: "docs" };
        if (w.verification === "mechanical") return { d: 1, why: "none, mechanical check" };
        if (covValue === 100 && flagGated) return { d: 1, why: "full coverage behind a default-off flag" };
        if (w.surface === "test") return { d: 2, why: "test, run by CI" };
        if (w.surface === "build") return { d: 2, why: "build, run by CI" };
        if (w.surface === "instruction") return { d: 3, why: "instruction, read by agents with no test signal" };
        if (change.path === configPath) return headMapValid && suite === "passed" ? { d: 2, why: "risk map validates and the suite passes" } : { d: 5, why: "risk map fails validation or the suite" };
        if (w.surface === "config" && registryPath !== undefined && change.path === registryPath && onlyValuesChanged(baseRegistry, headRegistry)) return { d: 2, why: "flag registry values only" };
        if (w.surface === "deps") {
          if (suite !== "passed") return { d: 5, why: "deps, suite not passing" };
          return classify.canary(change.path) ? { d: 2, why: "deps, canary" } : { d: 3, why: "deps, suite passes" };
        }
        if (w.surface === "schema") {
          const pass = adapters.schema?.migrationChecks({ path: change.path, base: change.base, head: change.head }) ?? false;
          return pass ? { d: 2, why: "schema, migration checks pass" } : { d: 4, why: adapters.schema ? "schema, migration checks fail" : "schema, no migration checker configured" };
        }
        if (runsOnPullRequest(change)) return { d: 2, why: "workflow, runs on this pull request" };
        if (covValue === null && !isScript(change.path) && testedImports.has(change.path)) {
          return suite === "passed" ? { d: 3, why: "loaded by tested code, suite passes" } : { d: 5, why: "loaded by tested code, suite not passing" };
        }
        if (covValue === null) return w.surface === "code" ? { d: 5, why: "no coverage data" } : { d: 4, why: "not executable, no test signal" };
        const { d2_min_coverage: d2, d3_min_coverage: d3 } = map.detection;
        const control = rollout ? " with rollout control" : "";
        if (covValue >= d2 && rollout) return { d: 2, why: `coverage ${covValue}%${control}` };
        if ((covValue >= d2 && !rollout) || (covValue >= d3 && rollout)) return { d: 3, why: `coverage ${covValue}%${control}` };
        if (covValue >= 1) return { d: 4, why: `coverage ${covValue}%` };
        return w.logic > 0 ? { d: 5, why: "coverage 0%" } : { d: 4, why: "coverage 0%, no logic lines" };
      })();
      D = d.d;
      reasons.push(`D: ${d.why}`);
    }

    const rpn = S * O * D;
    return {
      path: change.path,
      ...(change.status === "R" ? { old_path: change.oldPath } : {}),
      status: change.status,
      surface: w.surface,
      tier: w.tier,
      effect: w.effect,
      reversible: w.reversible,
      companion: w.companion,
      logic_lines: w.logic,
      complexity_delta: cx,
      hotspot_incidents: hotspots,
      diff_coverage: covValue,
      rollout_control: rollout,
      verification: w.verification,
      S,
      O,
      D,
      rpn,
      band: bandOf(map, rpn),
      reasons,
      commits: w.commits.map((c) => c.sha),
    };
  });

  const scored = scoreGroup(map, units);
  const nonCompanion = units.filter((u) => !u.companion);
  const pureMoves = new Set(work.filter((w) => w.change.status === "R" && w.change.base === w.change.head && !RUNTIME.includes(w.surface)).map((w) => w.change.path));
  const effects = [...new Set(nonCompanion.filter((u) => !pureMoves.has(u.path)).map((u) => u.effect))].sort((a, b) => strength(a) - strength(b));
  const homogeneity: Report["homogeneity"] = { failed: [], effects };
  if (effects.length > 1) homogeneity.failed.push("H1");
  const bandsPresent = [...new Set(nonCompanion.map((u) => u.band))];
  if (bandsPresent.length > 1) {
    const top = bandsPresent.reduce(stricter);
    const total = nonCompanion.reduce((n, u) => n + u.logic_lines, 0);
    const topLines = nonCompanion.filter((u) => u.band === top).reduce((n, u) => n + u.logic_lines, 0);
    const share = total === 0 ? 1 : topLines / total;
    homogeneity.top_band_share = Math.round(share * 1000) / 1000;
    if (share < map.split.dilution_share && total - topLines > map.split.dilution_min_lines) homogeneity.failed.push("H2");
  }
  if (nonCompanion.some((u) => u.surface === "schema") && nonCompanion.some((u) => u.surface !== "schema")) homogeneity.failed.push("H3");
  const contracts = nonCompanion.filter((u) => u.surface === "contract" && (u.effect === "modify" || u.effect === "remove"));
  if (contracts.some((c) => nonCompanion.some((u) => u !== c && references(git.show(head, u.path), u.path, c.path)))) homogeneity.failed.push("H4");

  const atomicity: Report["atomicity"] = { failed: [] };
  if (homogeneity.failed.length === 0) {
    if (suite !== "passed") atomicity.failed.push("builds-alone");
    const depends = [...(input.prBody ?? "").matchAll(/^Depends-On:\s*#?(\d+)/gim)].map((m) => Number(m[1]));
    if (depends.some((n) => input.openPrs === undefined || input.openPrs.includes(n))) atomicity.failed.push("no-hidden-dependencies");
    const contractPhase = nonCompanion.length > 0 && nonCompanion.every((u) => u.effect === "remove");
    const schemaUnits = work.filter((w) => w.surface === "schema");
    if (schemaUnits.some((w) => destructiveSchema(w.change.added.map((l) => l.text)).length > 0)) {
      if (!contractPhase) atomicity.failed.push("safe-deploy-order");
      else {
        const dropped = schemaUnits.flatMap((w) =>
          w.change.added.flatMap((l) => [...l.text.matchAll(/\bDROP\s+(?:TABLE|COLUMN)\s+(?:IF\s+EXISTS\s+)?"?(\w+)"?/gi)].map((m) => m[1])),
        );
        const schemaGlobs = map.surfaces.schema ?? [];
        const isSchema = gitignoreMatcher(schemaGlobs);
        if (dropped.some((name) => grepPaths(git, head, name).some((p) => !isSchema(p)))) atomicity.failed.push("safe-deploy-order");
      }
    }
    for (const w of work.filter((x) => x.surface === "contract" && x.effect === "remove")) {
      const gone = w.change.base !== undefined && isScript(w.change.path) ? [...safe(() => exportedNames(w.change.oldPath, w.change.base!), new Set<string>())] : [];
      if (gone.some((name) => grepPaths(git, head, name).some((p) => p !== w.change.path))) atomicity.failed.push("safe-consumers");
    }
    if (registryPath !== undefined) {
      for (const flag of flagFlips(baseRegistry, headRegistry)) {
        const onMain = grepPaths(git, mergeBase, flag, true).some((p) => p !== registryPath);
        const addedHere = work.some((w) => w.change.path !== registryPath && w.change.added.some((l) => l.text.includes(flag)));
        if (!onMain || addedHere) atomicity.failed.push("flag-flips-last");
      }
    }
    atomicity.failed = [...new Set(atomicity.failed)];
  }

  let split: SplitPlan | null = null;
  if (homogeneity.failed.length > 0) {
    split = planSplit({
      units,
      commits: commits.map((c) => ({ sha: c.sha, paths: c.paths })),
      mergeBase,
      head,
      flips: registryPath !== undefined && flagFlips(baseRegistry, headRegistry).length > 0 ? registryPath : undefined,
      readHead: (path) => git.show(head, path),
      score: (subset) => scoreGroup(map, subset),
    });
  }

  const rollbackMissing = scored.band === "elevated" && !/^##\s+Rollback\b/m.test(input.prBody ?? "");
  const verdict: Verdict =
    invalid.length > 0 ? "invalid" : homogeneity.failed.length > 0 ? "split" : atomicity.failed.length > 0 ? "blocked" : scored.band;
  const report: Report = {
    schema_version: 1,
    rollout: rollout(map),
    base: mergeBase,
    head,
    verdict,
    risk: scored.risk,
    band: scored.band,
    overrides: scored.overrides,
    units,
    unmatched: work.filter((w) => !w.matched).map((w) => w.change.path).sort(byPath),
    invalid,
    homogeneity,
    atomicity,
    rollback_missing: rollbackMissing,
    split_plan: split,
  };
  return { report, map, exitCode: verdict === "invalid" ? 2 : verdict === "split" || verdict === "blocked" ? 1 : 0 };
};

export const verdictOrder = ORDER;

const safe = <T>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

const references = (text: string | undefined, fromPath: string, target: string): boolean => {
  if (text === undefined) return false;
  const stem = target.replace(/\.[^./]+$/, "");
  return [...text.matchAll(/["']([^"']+)["']/g)].some(([, specifier]) => {
    const resolved = specifier.startsWith(".") ? posix.normalize(posix.join(posix.dirname(fromPath), specifier)).replace(/\.[^./]+$/, "") : specifier;
    return resolved === stem || resolved === target;
  });
};

const grepPaths = (git: Git, rev: string, needle: string, fixed = false): string[] => {
  const out = git.tryRun("grep", "-l", fixed ? "-F" : "-w", "-e", needle, rev, "--");
  if (out === undefined) return [];
  return lines(out).map((line) => line.slice(rev.length + 1));
};

export const scoreGroup = (map: RiskMap, units: Unit[]): { risk: number; band: Band; overrides: string[] } => {
  const risk = units.reduce((n, u) => Math.max(n, u.rpn), 0);
  let band = bandOf(map, Math.max(risk, 1));
  const overrides: string[] = [];
  const raise = (name: string, to: Band): void => {
    overrides.push(name);
    band = stricter(band, to);
  };
  if (units.some((u) => u.S >= 4)) raise("S4_min_review", "review");
  if (units.some((u) => u.S === 5)) raise("S5_min_elevated", "elevated");
  if (units.some((u) => u.S >= 4 && u.D === 5)) raise("S4_D5_blocked", "blocked");
  return { risk, band, overrides };
};
