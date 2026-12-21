import { parse as parseYaml } from "yaml";
import { classifier, destructiveSchema, additiveSchema } from "./classify.ts";
import { ConfigError, parseRiskMap, rollout, type Band, type RiskMap, type Surface } from "./config.ts";
import { parseLcov, diffCoverage, type Coverage } from "./coverage.ts";
import { collectChanges, type Change } from "./diff.ts";
import { dependencyChanges, dependencyOccurrence, manifestOf } from "./deps.ts";
import { gitAt, lines, type Git } from "./git.ts";
import { gitignoreMatcher } from "./globs.ts";
import { logicLines } from "./logic-lines.ts";
import { declaredEffect, lintTrailers, parseMessage, trailerValues, type Effect, type Message } from "./message.ts";
import { flagFlips, onlyValuesChanged, parseRegistry, removedFlags, type Registry } from "./registry.ts";
import { additiveShape, complexity, exportedNames, flagGuardedLines, identifierPairs, importedPaths, isScript, structure, typeOnly } from "./ts-analysis.ts";
import * as v from "valibot";
import type { Adapters, Failure, Report, SplitPlan, Unit, Verdict, Verification } from "./types.ts";
import * as riskScan from "./risk-scan.generated.ts";
import { Decimal } from "./runtime.ts";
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
}

export interface ScanResult {
  report: Report;
  exitCode: 0 | 1 | 2;
  map: RiskMap;
}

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


const decimal = (value: number): Decimal => Decimal.of(String(value));

const bandsOf = (map: RiskMap) => ({ auto: map.bands.auto.map(decimal), review: map.bands.review.map(decimal), elevated: map.bands.elevated.map(decimal), blocked: map.bands.blocked.map(decimal) });

const bandOf = (map: RiskMap, rpn: number): Band => riskScan.bandOf(v.parse(riskScan.BandQuerySchema, { bands: bandsOf(map), rpn: decimal(rpn) })) as Band;

const configPath = "risk-map.yml";

export const loadMap = (git: Git, mergeBase: string, head: string): { map: RiskMap } => {
  const text = git.show(mergeBase, configPath) ?? git.show(head, configPath);
  if (text === undefined) throw new ConfigError(`${configPath} was not found on the base or the head`);
  return { map: parseRiskMap(text) };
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
  const until = decimal(Number(git.run("show", "-s", "--format=%ct", mergeBase).trim()));
  const log = git.tryRun(
    "log",
    "--format=%H%x1f%ct%x1f%s%x1f%(trailers:key=Incident,valueonly,separator=%x2c)%x1e",
    mergeBase,
    "--",
    path,
  );
  const facts = { log: log ?? "", until, "lookback-days": decimal(map.occurrence.hotspot.lookback_days) };
  return Number(riskScan.hotspotCount(v.parse(riskScan.HotspotFactsSchema, facts)).toString());
};

const jsonOf = (path: string, text: string | undefined): string | undefined => {
  if (text === undefined) return undefined;
  try {
    if (path.endsWith(".json")) return JSON.stringify(JSON.parse(text));
    if (/\.ya?ml$/.test(path)) return JSON.stringify(parseYaml(text));
  } catch {
    return undefined;
  }
  return undefined;
};

const shapeOf = (path: string, base: string | undefined, head: string | undefined) => {
  const [before, after] = [jsonOf(path, base), jsonOf(path, head)];
  return riskScan.structureCompare(v.parse(riskScan.StructureFactsSchema, { path, ...(before === undefined ? {} : { base: before }), ...(after === undefined ? {} : { head: after }) }));
};

export const scan = (input: ScanInput): ScanResult => {
  const git = gitAt(input.cwd);
  const mergeBase = git.run("merge-base", input.base, input.head).trim();
  const head = git.run("rev-parse", input.head).trim();
  const { map } = loadMap(git, mergeBase, head);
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
    const effects = touching.map((c) => c.effect).filter((e): e is Effect => e !== undefined);
    const decided = riskScan.unitEffect(v.parse(riskScan.EffectFactsSchema, { surface, lockfile, effects }));
    const flag = touching.flatMap((c) => trailerValues(c.message, "Flag"))[0];
    return {
      change,
      surface,
      tier,
      matched,
      companion: decided.companion,
      lockfile,
      commits: touching,
      declared: decided.declared as Effect,
      effect: decided.effect as Effect,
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
    const surfaces = commit.paths.flatMap((p) => unitOf.get(p)?.surface ?? []);
    const flags = [...trailerValues(commit.message, "Flag")];
    const offFlags = flags.filter((flag) => baseRegistry.get(flag) === false || headRegistry.get(flag) === false);
    const facts = { type: commit.message.type, ...(commit.effect === undefined ? {} : { effect: commit.effect }), surfaces, flags, "off-flags": offFlags };
    for (const found of riskScan.commitChecks(v.parse(riskScan.CommitFactsSchema, facts))) invalid.push({ ...found, commit: commit.sha });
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
    return shapeOf(change.path, change.base, change.head).equal;
  };

  const testsTouched = work.some((w) => w.surface === "test" && w.change.status !== "A");
  const regressionTest = !testsTouched && work.some((w) => w.surface === "test" && w.change.status === "A" && /\.test\.[cm]?[jt]s$/.test(w.change.path));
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
  const removalFacts = (w: Work) => {
    const { change } = w;
    let unreadable = false;
    let gone: string[] = [];
    if (isScript(change.path) && change.base !== undefined) {
      try {
        const before = exportedNames(change.oldPath, change.base);
        const after = change.head === undefined ? new Set<string>() : exportedNames(change.path, change.head);
        gone = [...before].filter((name) => !after.has(name) && !(renamePairs.has(name) && after.has(renamePairs.get(name)!)));
      } catch {
        unreadable = true;
      }
    }
    return {
      deleted: change.status === "D",
      "exports-unreadable": unreadable,
      "gone-exports": gone,
      "removed-flags": registryPath !== undefined && change.path === registryPath ? removedFlags(baseRegistry, headRegistry) : [],
      destructive: destructiveSchema(change.added.map((l) => l.text)),
      "removed-dependencies": w.surface === "deps" ? dependencyChanges(change.base, change.head).removed : [],
    };
  };

  const additiveFacts = (w: Work, modules: Set<string>, names: Set<string>) => {
    const { change } = w;
    const script = isScript(change.path);
    const shape = shapeOf(change.path, change.base ?? "", change.head);
    let parsed = true;
    let offending: number[] = [];
    if (script && change.status === "A") {
      modules.add(change.path.replace(/\.[^./]+$/, ""));
      try {
        exportedNames(change.path, change.head ?? "").forEach((name) => names.add(name));
      } catch {
        parsed = false;
      }
    } else if (script && change.head !== undefined) {
      const shape = additiveShape(change.path, change.head, new Set(change.added.map((l) => l.number)), w.flag);
      shape.newNames.forEach((name) => names.add(name));
      offending = shape.offending;
    }
    const deps = w.surface === "deps" ? dependencyChanges(change.base, change.head) : undefined;
    return {
      "tests-touched": testsTouched,
      surface: w.surface,
      status: change.status,
      "schema-additive": w.surface !== "schema" || additiveSchema(change.added.map((l) => l.text).join("\n")),
      "dependencies-narrowed": deps !== undefined && (deps.removed.length > 0 || deps.bumped.length > 0),
      parsed,
      "lines-deleted": change.deleted.some((l) => l.text.trim() !== ""),
      head: change.head !== undefined,
      script,
      offending: offending.map(decimal),
      structured: shape.structured,
      subset: !shape.structured || change.head === undefined || shape.subset,
    };
  };

  for (const w of work) {
    if (w.companion) continue;
    const modules = new Set<string>();
    const names = new Set<string>();
    const problems = w.effect === "additive" ? [...riskScan.additiveProblems(v.parse(riskScan.AdditiveFactsSchema, additiveFacts(w, modules, names)))] : [];
    const coverageValue = coverageOf(w);
    const facts = {
      surface: w.surface,
      effect: w.effect,
      companion: w.companion,
      mechanical: mechanical(w),
      "tests-touched": testsTouched,
      suite,
      ...(coverageValue === undefined ? {} : { coverage: decimal(coverageValue) }),
      "d2-min-coverage": decimal(map.detection.d2_min_coverage),
      "additive-problems": problems,
      ...removalFacts(w),
    };
    const checked = riskScan.effectCheck(v.parse(riskScan.VerifyFactsSchema, facts));
    w.effect = checked.effect as Effect;
    w.verification = (checked.verification ?? null) as Verification | null;
    for (const found of checked.failures) invalid.push({ ...found, path: w.change.path });
    if (checked["additive-checked"]) {
      modules.forEach((module) => newModules.add(module));
      names.forEach((name) => newNames.add(name));
    }
  }

  for (const w of work) {
    if (!isScript(w.change.path) || w.change.head === undefined) continue;
    const guarded = w.flag === undefined ? new Set<number>() : flagGuardedLines(w.change.path, w.change.head, w.flag);
    const facts = {
      path: w.change.path,
      status: w.change.status,
      companion: w.companion,
      verified: w.verification === "verified",
      added: w.change.added.map((l) => ({ number: decimal(l.number), text: l.text })),
      guarded: [...guarded].map(decimal),
      "new-modules": [...newModules],
      "new-names": [...newNames],
    };
    for (const found of riskScan.callSite(v.parse(riskScan.CallSiteFactsSchema, facts))) invalid.push({ ...found, path: w.change.path });
  }

  for (const w of work) {
    const facts = {
      surface: w.surface,
      effect: w.effect,
      destructive: destructiveSchema(w.change.added.map((l) => l.text)),
      "irreversible-path": classify.irreversiblePath(w.change.path),
      declared: w.commits.flatMap((c) => [...trailerValues(c.message, "Reversible")]),
    };
    const checked = riskScan.reversibleCheck(v.parse(riskScan.ReversibleFactsSchema, facts));
    w.reversible = checked.reversible;
    for (const found of checked.failures) invalid.push({ ...found, path: w.change.path });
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

  const thresholds = {
    "logic-o3-max": decimal(map.occurrence.logic_lines.o3_max),
    "logic-o4-max": decimal(map.occurrence.logic_lines.o4_max),
    "complexity-o3-max": decimal(map.occurrence.complexity_delta.o3_max),
    "complexity-o4-max": decimal(map.occurrence.complexity_delta.o4_max),
    "hotspot-o4": decimal(map.occurrence.hotspot.o4_incidents),
    "hotspot-o5": decimal(map.occurrence.hotspot.o5_incidents),
    "d2-min-coverage": decimal(map.detection.d2_min_coverage),
    "d3-min-coverage": decimal(map.detection.d3_min_coverage),
  };
  const units: Unit[] = work.map((w) => {
    const { change } = w;
    const flagGated = w.flag !== undefined && (baseRegistry.get(w.flag) === false || headRegistry.get(w.flag) === false);
    const cx = isScript(change.path) && change.head !== undefined
      ? safe(() => complexity(change.path, change.head!) - (change.base === undefined ? 0 : complexity(change.oldPath, change.base)), 0)
      : 0;
    const hotspots = change.status === "A" || w.companion ? 0 : hotspotIncidents(git, mergeBase, change.oldPath, map);
    const isExecutable = executable(w);
    const measured = isExecutable && coverage !== undefined ? diffCoverage(coverage, change.path, change.added.map((l) => l.number)) : undefined;
    const typeOnlyFile = isExecutable && coverage !== undefined && measured === undefined && change.head !== undefined && safe(() => typeOnly(change.path, change.head!), false);
    const value = riskScan.coverageValue(v.parse(riskScan.CoverageFactsSchema, { executable: isExecutable, report: coverage !== undefined, ...(measured === undefined ? {} : { measured: decimal(measured) }), "type-only": typeOnlyFile }));
    const covValue = value.known ? Number(value.value.toString()) : null;
    const deps = w.surface === "deps" && !w.lockfile ? dependencyOccurrence(dependencyChanges(change.base, change.head)) : undefined;
    const facts = {
      path: change.path,
      surface: w.surface,
      tier: decimal(w.tier),
      lockfile: w.lockfile,
      companion: w.companion,
      reversible: w.reversible,
      effect: w.effect,
      ...(w.verification === null ? {} : { verification: w.verification }),
      ...(deps === undefined ? {} : { "dependency-occurrence": decimal(deps) }),
      "lockfile-alone": w.surface === "deps" && manifestOf(change.path) !== undefined,
      logic: decimal(w.logic),
      complexity: decimal(cx),
      hotspots: decimal(hotspots),
      "concurrency-patterns": map.occurrence.concurrency_patterns,
      "added-texts": change.added.map((line) => line.text),
      ...(covValue === null ? {} : { coverage: decimal(covValue) }),
      "flag-gated": flagGated,
      "risk-map": change.path === configPath,
      "map-valid": headMapValid,
      suite,
      "registry-values-only": registryPath !== undefined && change.path === registryPath && onlyValuesChanged(baseRegistry, headRegistry),
      canary: classify.canary(change.path),
      "schema-check": w.surface !== "schema" ? "none" : adapters.schema === undefined ? "none" : adapters.schema.migrationChecks({ path: change.path, base: change.base, head: change.head }) ? "pass" : "fail",
      "runs-on-pull-request": runsOnPullRequest(change),
      "loaded-by-tested-code": testedImports.has(change.path),
      "regression-test": regressionTest,
      script: isScript(change.path),
      thresholds,
    };
    const score = riskScan.unitScore(v.parse(riskScan.UnitFactsSchema, facts));
    const rpn = Number(score.rpn.toString());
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
      rollout_control: score.rollout,
      verification: w.verification,
      S: Number(score.s.toString()),
      O: Number(score.o.toString()),
      D: Number(score.d.toString()),
      rpn,
      band: bandOf(map, rpn),
      reasons: [...score.reasons],
      commits: w.commits.map((c) => c.sha),
    };
  });

  const scored = scoreGroup(map, units);
  const nonCompanion = units.filter((u) => !u.companion);
  const contractPaths = nonCompanion.filter((u) => u.surface === "contract").map((u) => u.path);
  const mixUnits = units.map((u) => {
    const w = unitOf.get(u.path)!;
    const text = contractPaths.length === 0 ? undefined : git.show(head, u.path);
    return {
      path: u.path,
      companion: u.companion,
      effect: u.effect,
      band: u.band,
      surface: u.surface,
      logic: decimal(u.logic_lines),
      "moved-unchanged": w.change.status === "R" && w.change.base === w.change.head,
      references: [...riskScan.contractReferences(v.parse(riskScan.ReferenceFactsSchema, { ...(text === undefined ? {} : { text }), from: u.path, targets: contractPaths }))],
    };
  });
  const mixed = riskScan.homogeneity(v.parse(riskScan.MixFactsSchema, { units: mixUnits, "dilution-share": decimal(map.split.dilution_share), "dilution-min-lines": decimal(map.split.dilution_min_lines) }));
  const homogeneity: Report["homogeneity"] = {
    failed: [...mixed.failed],
    effects: [...mixed.effects] as Effect[],
    ...(mixed["top-band-share"] === undefined ? {} : { top_band_share: Number(mixed["top-band-share"].toString()) }),
  };

  const schemaLines = work.filter((w) => w.surface === "schema").flatMap((w) => w.change.added.map((l) => l.text));
  const dropped = [...riskScan.droppedNames(v.parse(riskScan.SchemaLinesSchema, { lines: schemaLines }))];
  const isSchema = gitignoreMatcher(map.surfaces.schema ?? []);
  const contractUses = work
    .filter((w) => w.surface === "contract")
    .map((w) => {
      const gone = w.change.base !== undefined && isScript(w.change.path) ? [...safe(() => exportedNames(w.change.oldPath, w.change.base!), new Set<string>())] : [];
      return { effect: w.effect, consumed: gone.some((name) => grepPaths(git, head, name).some((p) => p !== w.change.path)) };
    });
  const flips = (registryPath === undefined ? [] : flagFlips(baseRegistry, headRegistry)).map((flag) => ({
    "on-main": grepPaths(git, mergeBase, flag, true).some((p) => p !== registryPath),
    "added-here": work.some((w) => w.change.path !== registryPath && w.change.added.some((l) => l.text.includes(flag))),
  }));
  const atomicityFacts = {
    split: homogeneity.failed.length > 0,
    suite,
    body: input.prBody ?? "",
    ...(input.openPrs === undefined ? {} : { "open-prs": input.openPrs.map(decimal) }),
    effects: nonCompanion.map((u) => u.effect),
    "schema-lines": schemaLines,
    "dropped-used": dropped.some((name) => grepPaths(git, head, name).some((p) => !isSchema(p))),
    contracts: contractUses,
    flips,
  };
  const atomicity: Report["atomicity"] = { failed: [...riskScan.atomicity(v.parse(riskScan.AtomicityFactsSchema, atomicityFacts))] };

  let split: SplitPlan | null = null;
  if (homogeneity.failed.length > 0) {
    split = planSplit({
      units,
      commits: commits.map((c) => ({ sha: c.sha, paths: c.paths })),
      mergeBase,
      head,
      flips: registryPath !== undefined && flagFlips(baseRegistry, headRegistry).length > 0 ? registryPath : undefined,
      readHead: (path) => git.show(head, path),
      bands: bandsOf(map),
    });
  }

  const rollbackMissing = riskScan.rollbackMissing(v.parse(riskScan.RollbackInputSchema, { band: scored.band, body: input.prBody ?? "" }));
  const decided = riskScan.verdictOf(v.parse(riskScan.VerdictInputSchema, { invalid: decimal(invalid.length), split: homogeneity.failed.length > 0, atomicity: atomicity.failed.length > 0, band: scored.band }));
  const verdict = decided.verdict as Verdict;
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
  return { report, map, exitCode: Number(decided["exit-code"].toString()) as 0 | 1 | 2 };
};

const safe = <T>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

const grepPaths = (git: Git, rev: string, needle: string, fixed = false): string[] => {
  const out = git.tryRun("grep", "-l", fixed ? "-F" : "-w", "-e", needle, rev, "--");
  if (out === undefined) return [];
  return lines(out).map((line) => line.slice(rev.length + 1));
};

const scoreGroup = (map: RiskMap, units: Unit[]): { risk: number; band: Band; overrides: string[] } => {
  const group = riskScan.scoreGroup(v.parse(riskScan.GroupInputSchema, { units: units.map((unit) => ({ s: decimal(unit.S), d: decimal(unit.D), rpn: decimal(unit.rpn) })), bands: bandsOf(map) }));
  return { risk: Number(group.risk.toString()), band: group.band as Band, overrides: [...group.overrides] };
};
