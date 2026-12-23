import { EffectsSchema, SettingsSourceSchema, type ReasonFields, CountSchema, PrStatusSchema, StructureResultSchema, SplitPlanSchema, MixResultSchema, CheckFailuresSchema, type CheckFailure, ReversibleResultSchema, UnitEffectSchema, VerifyResultSchema, type VerifyFactsFields, CoverageValueSchema, GroupScoreSchema, UnitScoreSchema, type UnitFactsFields, VerdictResultSchema, CoverageResultSchema, CoverageSchema, DependencyDiffSchema, GlobRuleSchema, HunksSchema, ChangeEntriesSchema, ImportNextSchema, LogicResultSchema, OccurrenceResultSchema, RegistrySchema, MessageSchema, type Message, type RiskScanImplementation, type Problem, ProblemsSchema, type Problems, SurfacePickSchema, TierPickSchema, type Trailer, ValuesSchema } from "./risk-scan.generated.ts";
import { parseOrFail, Decimal, valueOf } from "./runtime.ts";

const OPERATION = "urn:urn-smith-tools:risk-scan:operation:";
const EFFECTS = ["none", "additive", "modify", "remove"];
const KNOWN = ["Effect", "Flag", "Reversible", "Incident", "Split-Of", "Risk-Score", "Risk-Band", "Docs", "Decision"];
const TRAILER = /^([A-Za-z0-9][A-Za-z0-9-]*): (.+)$/g;
const DECISION = /^\d{4}$/;
const HEADER = /^(\w+)(?:\(([^)]*)\))?(!)?: /;
const ALLOWED = new Map([
  ["style", ["none"]],
  ["refactor", ["none"]],
  ["docs", ["none"]],
  ["test", ["none"]],
  ["build", ["none"]],
  ["ci", ["none"]],
  ["chore", ["none", "modify", "remove"]],
  ["feat", ["additive", "modify"]],
  ["fix", ["modify"]],
  ["perf", ["none", "modify"]],
  ["instruction", ["modify", "remove"]],
]);

const read = (raw: string): Message => {
  const text = raw.replace(/\r\n/g, "\n").replace(/^#.*$/gm, "").trim();
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== "");
  const [first = "", ...rest] = paragraphs;
  const [header = ""] = first.split("\n");
  const last = rest.at(-1);
  const lines = last === undefined ? [] : last.split("\n");
  const found = lines.flatMap((line) => [...line.matchAll(TRAILER)].map(([, key, value]) => ({ key, value: value?.trim() })));
  const trailing = found.length === lines.length;
  const trailers = trailing ? found : [];
  const body = (trailing ? rest.slice(0, -1) : rest).join("\n\n");
  const [, type, scope, bang] = HEADER.exec(header) ?? [];
  return parseOrFail(MessageSchema, { header, ...(type === undefined ? {} : { type }), ...(scope === undefined ? {} : { scope }), breaking: bang === "!", body, trailers }, `${OPERATION}parse-message`);
};

const valuesOf = (message: Message, key: string): string[] =>
  message.trailers.filter((trailer: Trailer) => trailer.key.toLowerCase() === key.toLowerCase()).map((trailer: Trailer) => trailer.value);

const declared = (message: Message): string => {
  const values = valuesOf(message, "Effect");
  return values.length === 1 ? values.filter((value) => EFFECTS.includes(value)).join("") : "";
};

const allowedEffects = (type: string | undefined, breaking: boolean): readonly string[] => {
  if (type === "revert") return EFFECTS;
  if (breaking) return ["modify", "remove"];
  return [...ALLOWED].flatMap(([known, effects]) => (known === type ? effects : []));
};

const problem = (rule: string, message: string): Problem => ({ rule, message }) as Problem;

const effectProblems = (message: Message): Problem[] => {
  const effects = valuesOf(message, "Effect");
  const [effect = ""] = effects;
  if (effects.length !== 1) return [problem("trailer-effect-required", `needs exactly one Effect: trailer, found ${String(effects.length)}`)];
  if (!EFFECTS.includes(effect)) return [problem("trailer-effect-required", `Effect: must be one of ${EFFECTS.join(", ")}`)];
  const allowed = allowedEffects(message.type, message.breaking);
  if (allowed.includes(effect)) return [];
  const named = `${message.type ?? "this type"}${message.breaking ? "!" : ""}`;
  return [problem("trailer-effect-type-compat", `${named} allows Effect: ${allowed.length > 0 ? allowed.join(" or ") : "nothing"}, not ${effect}`)];
};

const SURFACES = ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"];
const DESTRUCTIVE = [/\bDROP\b/i, /\bRENAME\b/i, /\bALTER\s+(?:TABLE\s+\S+\s+)?(?:ALTER\s+)?COLUMN\s+\S+\s+(?:SET\s+DATA\s+)?TYPE\b/i, /\bUPDATE\b/i, /\bDELETE\b/i];
const ADDITIVE = [/^\s*CREATE\s+TABLE\b/i, /^\s*ALTER\s+TABLE\s+\S+\s+ADD\s+(?:COLUMN\s+)?(?!.*\bNOT\s+NULL\b(?!.*\bDEFAULT\b))/i, /^\s*CREATE\s+(?:UNIQUE\s+)?INDEX\s+CONCURRENTLY\b/i];
const IMPORT = /^@(\S+)\s*$/;

const normalized = (path: string): string => {
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part !== "..") parts.push(part);
    else if (parts.length === 0) return "";
    else parts.pop();
  }
  return parts.join("/");
};

const folderOf = (path: string): string => path.slice(0, Math.max(0, path.lastIndexOf("/")));

const importsOf = (path: string, text: string): string[] =>
  text.split("\n").flatMap((line) => {
    const found = IMPORT.exec(line.trim());
    if (found === null) return [];
    const [, target = ""] = found;
    return [normalized(`${folderOf(path)}/${target}`)];
  });

const HUNK = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
const FIELDS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];
const LOCKFILES = new Map([
  ["package-lock.json", "package.json"],
  ["npm-shrinkwrap.json", "package.json"],
  ["yarn.lock", "package.json"],
  ["pnpm-lock.yaml", "package.json"],
  ["go.sum", "go.mod"],
  ["Cargo.lock", "Cargo.toml"],
  ["poetry.lock", "pyproject.toml"],
  ["Gemfile.lock", "Gemfile"],
]);
const HASH = /\.(?:py|sh|bash|ya?ml|toml|ini|rb|tf|cfg|conf)$|(?:^|\/)(?:Makefile|Dockerfile|\.gitignore|\.gitattributes)$/;
const DASH = /\.sql$/;
const MARKUP = /\.(?:md|html?|xml|svg|vue)$/;

const decimal = (value: number): Decimal => Decimal.of(String(value));

const posixNormal = (path: string): string => {
  const absolute = path.startsWith("/");
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part !== "..") parts.push(part);
    else if (parts.length > 0 && parts.at(-1) !== "..") parts.pop();
    else if (!absolute) parts.push(part);
  }
  return `${absolute ? "/" : ""}${parts.join("/")}`;
};

const kindOf = (value: unknown): string => String(JSON.stringify(value)).charAt(0);

const isRecord = (value: unknown): value is object => kindOf(value) === "{";

const recordOf = (value: unknown): Map<string, unknown> => new Map(isRecord(value) ? Object.entries(value) : []);

const parsed = (text: string | undefined): unknown => {
  try {
    return JSON.parse(String(text));
  } catch {
    return undefined;
  }
};

const direct = (text: string | undefined): Map<string, string> => {
  const manifest = recordOf(parsed(text));
  return new Map(FIELDS.flatMap((field) => [...recordOf(manifest.get(field)).entries()].map(([name, range]): [string, string] => [name, String(range)])));
};

const lineComment = (path: string, text: string): boolean => {
  const trimmed = text.trim();
  if (HASH.test(path)) return trimmed.startsWith("#") || (path.endsWith(".ini") && trimmed.startsWith(";"));
  if (DASH.test(path)) return trimmed.startsWith("--");
  if (MARKUP.test(path)) return /^<!--.*-->$/.test(trimmed);
  return false;
};

interface PlainLine {
  number: Decimal;
  text: string;
}

const meaningful = (path: string, lines: readonly PlainLine[], code: readonly Decimal[] | undefined): PlainLine[] =>
  lines.filter((line) => line.text.trim() !== "" && (code === undefined ? !lineComment(path, line.text) : code.some((number) => number.equals(line.number))));

const squash = (text: string): string => text.replace(/\s+/g, "");

const unpaired = (lines: PlainLine[], others: PlainLine[]): PlainLine[] => {
  const pool = new Map<string, number>();
  for (const line of others) pool.set(squash(line.text), (pool.get(squash(line.text)) ?? 0) + 1);
  return lines.filter((line) => {
    const left = pool.get(squash(line.text));
    if (left === undefined || left === 0) return true;
    pool.set(squash(line.text), left - 1);
    return false;
  });
};

const onOf = (json: string): boolean => {
  const value = parsed(json);
  const fallback = isRecord(value) ? recordOf(value).get("default") : value;
  return fallback === true || fallback === "on" || fallback === "true";
};

const BANDS = ["auto", "review", "elevated", "blocked"];
const COMPANIONS = ["docs", "test"];

const whole = (value: Decimal): number => Number(value.toString());

const severity = ({ surface, tier, reversible }: UnitFactsFields): [number, string[]] => {
  const t = whole(tier);
  const [s, why] =
    COMPANIONS.includes(surface) ? [1, `S: ${surface}`]
    : surface === "build" ? [Math.min(t, 2), `S: build, tier ${String(t)} capped at 2`]
    : surface === "deps" ? [Math.max(t, 3), `S: deps, tier ${String(t)} raised to at least 3`]
    : surface === "contract" || surface === "schema" || surface === "instruction" ? [Math.max(t, 4), `S: ${surface}, tier ${String(t)} raised to at least 4`]
    : [t, `S: tier ${String(t)}`];
  return reversible ? [s, [why]] : [Math.min(5, s + 1), [why, "S: +1, not reversible"]];
};

type Row = [number, ReasonFields];

const named = (name: string, rest: object = {}): ReasonFields => ({ name, ...rest }) as ReasonFields;

const sizeRows = ({ effect, verification, logic, complexity, thresholds, "dependency-occurrence": dependency, "lockfile-alone": lockfileAlone }: UnitFactsFields): Row[] => {
  const { "logic-o3-max": logicO3, "logic-o4-max": logicO4, "complexity-o3-max": complexityO3, "complexity-o4-max": complexityO4 } = thresholds;
  if (dependency !== undefined) return [[whole(dependency), named("dependency-changes")]];
  if (lockfileAlone) return [[3, named("lockfile-alone")]];
  const lines = whole(logic);
  const size = lines <= whole(logicO3) ? 3 : lines <= whole(logicO4) ? 4 : 5;
  const rows: Row[] = [[size, named(verification === "unverified" ? "logic-lines-unproven" : "logic-lines", { effect, count: logic })]];
  const cx = whole(complexity);
  if (cx > whole(complexityO4)) rows.push([5, named("complexity", { count: complexity })]);
  else if (cx > whole(complexityO3)) rows.push([4, named("complexity", { count: complexity })]);
  return rows;
};

const matcherOf = (pattern: string): RegExp | undefined => {
  try {
    return new RegExp(pattern);
  } catch {
    return undefined;
  }
};

const matchesPattern = (pattern: string, text: string): boolean => matcherOf(pattern)?.test(text) === true;

const provenRow = ({ verification }: UnitFactsFields): Row | undefined =>
  verification === "verified" ? [2, named("additive-verified")]
  : verification === "mechanical" ? [1, named("none-mechanical")]
  : verification === "test-backed" ? [1, named("none-test-backed")]
  : undefined;

const occurrence = (facts: UnitFactsFields): Row => {
  const { hotspots, thresholds, companion, surface, "concurrency-patterns": patterns, "added-texts": texts } = facts;
  const { "hotspot-o4": hotspotO4, "hotspot-o5": hotspotO5 } = thresholds;
  if (companion) return [1, named("companion-file", { surface })];
  const proven = provenRow(facts);
  const rows = proven === undefined ? sizeRows(facts) : [proven];
  const incidents = whole(hotspots);
  if (incidents >= whole(hotspotO5)) rows.push([5, named("hotspot", { count: hotspots })]);
  else if (incidents >= whole(hotspotO4)) rows.push([4, named("hotspot", { count: hotspots })]);
  const pattern = patterns.find((found) => texts.some((text) => matchesPattern(found, text)));
  if (pattern !== undefined) rows.push([5, named("concurrency-pattern", { pattern })]);
  return rows.reduce((best, row) => {
    const [[highest], [score]] = [best, row];
    return score > highest ? row : best;
  });
};

const coverageDetection = ({ thresholds, logic }: UnitFactsFields, coverage: Decimal, rollout: boolean): Row => {
  const { "d2-min-coverage": d2, "d3-min-coverage": d3 } = thresholds;
  const share = whole(coverage);
  const alone = named("coverage", { count: coverage });
  const controlled = named("coverage-with-control", { count: coverage });
  if (share >= whole(d2)) return rollout ? [2, controlled] : [3, alone];
  if (share >= whole(d3) && rollout) return [3, controlled];
  if (share >= 1) return [4, alone];
  return whole(logic) > 0 ? [5, named("no-coverage")] : [4, named("no-coverage-no-logic")];
};

const detection = (facts: UnitFactsFields, rollout: boolean): Row => {
  const { surface, verification, suite, canary, script, coverage } = facts;
  const { "flag-gated": flagGated, "risk-map": riskMap, "map-valid": mapValid, "registry-values-only": valuesOnly, "schema-check": check, "runs-on-pull-request": onPullRequest, "loaded-by-tested-code": loaded } = facts;
  if (surface === "docs") return [1, named("docs-only")];
  if (verification === "mechanical") return [1, named("mechanical-check")];
  if (coverage?.toString() === "100" && flagGated) return [1, named("full-coverage-behind-flag")];
  if (surface === "test" || surface === "build") return [2, named("run-by-ci", { surface })];
  if (surface === "instruction") return [3, named("instruction")];
  if (riskMap) return mapValid && suite === "passed" ? [2, named("risk-map-valid")] : [5, named("risk-map-invalid")];
  if (surface === "config" && valuesOnly) return [2, named("registry-values")];
  if (surface === "deps") return suite !== "passed" ? [5, named("deps-failing")] : canary ? [2, named("deps-canary")] : [3, named("deps-passing")];
  if (surface === "schema") return check === "pass" ? [2, named("schema-pass")] : [4, named(check === "fail" ? "schema-fail" : "schema-unchecked")];
  if (onPullRequest) return [2, named("workflow-on-pull-request")];
  if (coverage !== undefined) return coverageDetection(facts, coverage, rollout);
  if (loaded && !script) return suite === "passed" ? [3, named("loaded-passing")] : [5, named("loaded-failing")];
  return surface === "code" ? [5, named("no-coverage-data")] : [4, named("not-executable")];
};

const grouping = (count: string): string => count.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const plural = (count: string, one: string, many: string): string => `${grouping(count)} ${count === "1" ? one : many}`;

const EFFECT_VERBS = new Map([
  ["none", "touches"],
  ["additive", "adds"],
  ["modify", "changes"],
  ["remove", "removes"],
]);

interface Details {
  surface: string;
  effect: string;
  count: string;
  pattern: string;
}

const detailsOf = ({ surface, effect, count, pattern }: ReasonFields): Details => ({ surface: String(surface), effect: String(effect), count: String(count), pattern: String(pattern) });

const logicWords = ({ effect, count }: Details): string => `${String(EFFECT_VERBS.get(effect))} ${plural(count, "logic line", "logic lines")}`;

const REASONS = new Map<string, { text: (details: Details) => string; words: (details: Details) => string }>([
  ["with-manifest", { text: () => "lockfile scored with its manifest", words: () => "is scored with its manifest" }],
  ["companion-file", { text: ({ surface }) => surface, words: ({ surface }) => `is a ${surface} file` }],
  ["none-mechanical", { text: () => "none, mechanical", words: () => "changes no behavior, and a tool checked it" }],
  ["none-test-backed", { text: () => "none, test-backed", words: () => "changes no behavior, and tests show it" }],
  ["additive-verified", { text: () => "additive, verified unreachable", words: () => "only adds code that nothing calls yet" }],
  ["dependency-changes", { text: () => "dependency changes", words: () => "changes dependencies" }],
  ["lockfile-alone", { text: () => "lockfile without its manifest", words: () => "changes a lockfile without its manifest" }],
  ["logic-lines", { text: ({ effect, count }) => `${effect}, ${count} logic lines`, words: logicWords }],
  ["logic-lines-unproven", { text: ({ effect, count }) => `${effect} (unverified), ${count} logic lines`, words: (details) => `${logicWords(details)}, and its Effect is not proven` }],
  ["complexity", { text: ({ count }) => `complexity +${count}`, words: ({ count }) => `adds ${plural(count, "branch", "branches")} to the logic` }],
  ["hotspot", { text: ({ count }) => `hotspot, ${count} incident${count === "1" ? "" : "s"}`, words: ({ count }) => `is a hotspot, with ${plural(count, "past incident", "past incidents")}` }],
  ["concurrency-pattern", { text: ({ pattern }) => `concurrency pattern ${pattern}`, words: ({ pattern }) => `matches the concurrency pattern \`${pattern}\`` }],
  ["docs-only", { text: () => "docs", words: () => "is only docs" }],
  ["mechanical-check", { text: () => "none, mechanical check", words: () => "passes the no-change check" }],
  ["full-coverage-behind-flag", { text: () => "full coverage behind a default-off flag", words: () => "has full test coverage behind an off flag" }],
  ["run-by-ci", { text: ({ surface }) => `${surface}, run by CI`, words: () => "runs in CI" }],
  ["instruction", { text: () => "instruction, read by agents with no test signal", words: () => "steers agents, and no test checks it" }],
  ["risk-map-valid", { text: () => "risk map validates and the suite passes", words: () => "validates, and the tests pass" }],
  ["risk-map-invalid", { text: () => "risk map fails validation or the suite", words: () => "fails validation or the tests" }],
  ["registry-values", { text: () => "flag registry values only", words: () => "changes only flag values" }],
  ["deps-failing", { text: () => "deps, suite not passing", words: () => "comes with failing tests" }],
  ["deps-canary", { text: () => "deps, canary", words: () => "is a canary dependency" }],
  ["deps-passing", { text: () => "deps, suite passes", words: () => "passes the tests" }],
  ["schema-pass", { text: () => "schema, migration checks pass", words: () => "passes the migration checks" }],
  ["schema-fail", { text: () => "schema, migration checks fail", words: () => "fails the migration checks" }],
  ["schema-unchecked", { text: () => "schema, no migration checker configured", words: () => "has no migration check" }],
  ["workflow-on-pull-request", { text: () => "workflow, runs on this pull request", words: () => "runs on this PR" }],
  ["loaded-passing", { text: () => "loaded by tested code, suite passes", words: () => "is loaded by tested code, and the tests pass" }],
  ["loaded-failing", { text: () => "loaded by tested code, suite not passing", words: () => "is loaded by tested code, and the tests fail" }],
  ["no-coverage-data", { text: () => "no coverage data", words: () => "has no test coverage" }],
  ["not-executable", { text: () => "not executable, no test signal", words: () => "has nothing that tests it" }],
  ["no-coverage", { text: () => "coverage 0%", words: () => "has no test coverage" }],
  ["no-coverage-no-logic", { text: () => "coverage 0%, no logic lines", words: () => "has no test coverage and no logic" }],
  ["coverage", { text: ({ count }) => `coverage ${count}%`, words: ({ count }) => `has ${count}% test coverage` }],
  ["coverage-with-control", { text: ({ count }) => `coverage ${count}% with rollout control`, words: ({ count }) => `has ${count}% test coverage, behind a rollout control` }],
]);

const textOf = (reason: ReasonFields): string => String(REASONS.get(reason.name)?.text(detailsOf(reason)));

const ranked = (band: string): number => BANDS.indexOf(band);

const bandOf = (bands: { auto: readonly Decimal[]; review: readonly Decimal[]; elevated: readonly Decimal[]; blocked: readonly Decimal[] }, rpn: number): string => {
  const ranges: [string, readonly Decimal[]][] = [["auto", bands.auto], ["review", bands.review], ["elevated", bands.elevated], ["blocked", bands.blocked]];
  const found = ranges.find(([, [low, high]]) => rpn >= Number(low) && rpn <= Number(high));
  const [name = "blocked"] = found ?? [];
  return name;
};

const listed = (problems: Problem[], operation: string): Problems => parseOrFail(ProblemsSchema, problems, `${OPERATION}${operation}`);

const RUNTIME = ["code", "config", "deps", "schema", "contract"];
const CALL = /from\s+["']([^"']+)["']|require\(\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']/;

const failure = (check: string, rule: string, message: string): CheckFailure => ({ check, rule, message }) as CheckFailure;

const failed = (failures: CheckFailure[], operation: string) => parseOrFail(CheckFailuresSchema, failures, `${OPERATION}${operation}`);

const strongest = (effects: readonly string[]): string => EFFECTS.at(Math.max(0, ...effects.map((effect) => EFFECTS.indexOf(effect)))) as string;

const removalSignals = ({ surface, deleted, "exports-unreadable": unreadable, "gone-exports": gone, "removed-flags": flags, destructive, "removed-dependencies": dependencies }: VerifyFactsFields): string[] => [
  ...(deleted ? ["file deleted"] : []),
  ...(unreadable ? ["exports could not be parsed"] : gone.length > 0 ? [`deleted exports: ${[...gone].sort().join(", ")}`] : []),
  ...(flags.length > 0 ? [`removed flags: ${flags.join(", ")}`] : []),
  ...(surface === "schema" && destructive.length > 0 ? [`destructive schema operations: ${destructive.join(" | ")}`] : []),
  ...(surface === "deps" && dependencies.length > 0 ? [`removed dependencies: ${dependencies.join(", ")}`] : []),
];

const proof = ({ surface, effect, "tests-touched": testsTouched, suite, coverage, "d2-min-coverage": minimum, "additive-problems": problems }: VerifyFactsFields): [string | undefined, boolean, CheckFailure[]] => {
  const runtime = RUNTIME.includes(surface);
  if (effect === "none") {
    const tested = !testsTouched && suite === "passed" && coverage !== undefined && whole(coverage) >= whole(minimum);
    if ((surface === "code" || surface === "build") && tested) return ["test-backed", false, []];
    if (!runtime) return ["unverified", false, []];
    const message = surface === "code" ? "Effect: none needs a mechanical check or tests: no existing test edited, suite passing and diff coverage at least the minimum" : `Effect: none on a ${surface} file needs a mechanical check, which did not pass`;
    return [undefined, false, [failure("verify", "effect-none", message)]];
  }
  if (effect !== "additive") return [undefined, false, []];
  if (!runtime) return ["unverified", false, []];
  return [problems.length === 0 ? "verified" : undefined, true, problems.map((message) => failure("verify", "effect-additive", message))];
};

const joined = (folder: string, target: string): string => posixNormal(folder === "" ? target : `${folder}/${target}`).replace(/\.[^./]+$/, "");

const callTarget = (text: string): string | undefined => {
  const found = CALL.exec(text);
  if (found === null) return undefined;
  const [, from, required, imported] = found;
  return from ?? required ?? imported;
};

const names = (text: string, list: readonly string[]): boolean => list.some((name) => new RegExp(`\\b${name.replace(/[$]/g, "\\$")}\\b`).test(text));

const DROPPED = /\bDROP\s+(?:TABLE|COLUMN)\s+(?:IF\s+EXISTS\s+)?"?(\w+)"?/gi;
const DEPENDS = /^Depends-On:\s*#?(\d+)/gim;

const lineSum = (units: readonly { logic: Decimal }[]): number => units.reduce((total, { logic }) => total + whole(logic), 0);

type Scored = { s: Decimal; d: Decimal; rpn: Decimal };
type Ranges = { auto: readonly Decimal[]; review: readonly Decimal[]; elevated: readonly Decimal[]; blocked: readonly Decimal[] };

const grouped = (units: readonly Scored[], bands: Ranges): { risk: number; band: string; overrides: string[] } => {
  const risk = units.reduce((top, unit) => Math.max(top, whole(unit.rpn)), 0);
  const overrides: [string, string, boolean][] = [
    ["S4_min_review", "review", units.some((unit) => whole(unit.s) >= 4)],
    ["S5_min_elevated", "elevated", units.some((unit) => whole(unit.s) === 5)],
    ["S4_D5_blocked", "blocked", units.some((unit) => whole(unit.s) >= 4 && whole(unit.d) === 5)],
  ];
  const applied = overrides.filter(([, , applies]) => applies);
  const band = BANDS.at(Math.max(ranked(bandOf(bands, Math.max(risk, 1))), ...applied.map(([, floor]) => ranked(floor)))) as string;
  return { risk, band, overrides: applied.map(([name]) => name) };
};

const STEPS = ["prepare", "expand-schema", "add-dark", "flip", "modify", "contract"];
const STRICTEST = ["blocked", "elevated", "review", "auto"];

type Placed = { path: string; effect: string; surface: string; band: string; companion: boolean; s: Decimal; d: Decimal; rpn: Decimal; text?: string };
type Part = { step: string; effect: string; band: number; units: Placed[] };

const stepOf = ({ effect, surface, path }: Placed, flips: string | undefined): string => {
  if (effect === "none") return "prepare";
  if (effect === "additive") return surface === "schema" ? "expand-schema" : "add-dark";
  if (effect === "remove") return "contract";
  return path === flips ? "flip" : "modify";
};

const baseName = (path: string): string => path.replace(/\.[^/]*$/, "").split("/").at(-1) as string;

const homeOf = (parts: readonly Part[], { path, surface, text }: Placed): Part | undefined => {
  if (surface === "test") {
    const name = baseName(path).replace(/[._-]test$|[._-]spec$|^test[._-]/, "");
    return parts.find(({ units }) => units.some((unit) => baseName(unit.path) === name));
  }
  if (surface === "docs") {
    return parts.find(({ units }) => units.some((unit) => text?.includes(baseName(unit.path))));
  }
  return parts.find(({ units }) => units.some((unit) => unit.surface === "deps" && folderOf(unit.path) === folderOf(path)));
};

const partsOf = (units: readonly Placed[], flips: string | undefined): Part[] => {
  const parts: Part[] = [];
  for (const unit of units.filter(({ companion }) => !companion)) {
    const step = stepOf(unit, flips);
    const band = STRICTEST.indexOf(step === "modify" ? unit.band : "");
    const part = parts.find((known) => known.step === step && known.band === band);
    if (part === undefined) parts.push({ step, effect: unit.effect, band, units: [unit] });
    else part.units.push(unit);
  }
  parts.sort((a, b) => STEPS.indexOf(a.step) - STEPS.indexOf(b.step) || a.band - b.band);
  const last = parts.at(-1);
  for (const companion of units.filter(({ companion }) => companion)) (homeOf(parts, companion) ?? last)?.units.push(companion);
  return parts;
};

const ticked = (values: readonly string[]): string => values.map((value) => `\`${value}\``).join(", ");

const failureLine = ({ rule, message, commit, path }: { rule: string; message: string; commit?: string; path?: string }): string => {
  const where = [...(commit === undefined ? [] : [`\`${commit.slice(0, 7)}\``]), ...(path === undefined ? [] : [`\`${path}\``])];
  return `- \`${rule}\`${where.map((part) => ` ${part}`).join("")}: ${message}`;
};

const splitLines = ({ failed, plan }: { failed: readonly string[]; plan: { strategy: string; groups: readonly { step: string; effect: string; risk: Decimal; band: string; paths: readonly string[] }[]; manual: readonly string[]; commands: readonly string[] } }): string[] => [
  "",
  `**Split required** (${failed.join(", ")}), strategy \`${plan.strategy}\``,
  "",
  ...plan.groups.map(({ step, effect, risk, band, paths }, index) => `${String(index + 1)}. \`${step}\` · Effect \`${effect}\` · risk ${risk.toString()} (\`${band}\`) · ${String(paths.length)} file${paths.length === 1 ? "" : "s"}`),
  ...(plan.manual.length > 0 ? ["", `Commits to split by hand: ${ticked(plan.manual.map((sha) => sha.slice(0, 7)))}`] : []),
  "",
  "```sh",
  ...plan.commands,
  "```",
];

const RECORD = "\x1e";
const FIELD = "\x1f";
const FIX = /^fix(?:\([^)]*\))?!?:/;
const EXTENSION = /\.[^./]+$/;
const STRUCTURED = /\.(?:json|ya?ml)$/;
const VERDICTS = ["invalid", "split", "blocked", "elevated", "review", "auto"];

const broke = (record: string, since: number, until: number): boolean => {
  const [, time, subject = "", incident = ""] = record.split(FIELD);
  const at = Number(time);
  return at >= since && at <= until && (FIX.test(subject) || subject.startsWith("Revert ") || incident.trim() !== "");
};

const imports = (specifiers: readonly string[], from: string, target: string): boolean => {
  const stem = target.replace(EXTENSION, "");
  const folder = from.includes("/") ? folderOf(from) : ".";
  return specifiers.some((specifier) => {
    const resolved = specifier.startsWith(".") ? posixNormal(`${folder}/${specifier}`).replace(EXTENSION, "") : specifier;
    return resolved === stem || resolved === target;
  });
};

const keeps = (base: unknown, head: unknown): boolean => {
  if (kindOf(base) !== kindOf(head)) return false;
  if (Array.isArray(base)) return base.every((value: unknown, index) => keeps(value, (head as unknown[]).at(index)));
  if (isRecord(base)) return [...recordOf(base)].every(([key, value]) => keeps(value, recordOf(head).get(key)));
  return base === head;
};

export const implementation: RiskScanImplementation = {
  parseMessage: ({ raw }) => read(raw),
  trailerValues: ({ message, key }) => parseOrFail(ValuesSchema, valuesOf(message, key), `${OPERATION}trailer-values`),
  hasDeclaredEffect: ({ message }) => declared(message) !== "",
  declaredEffect: ({ message }) => declared(message),
  lintTrailers: ({ raw }) => {
    const message = read(raw);
    return listed(
      [
        ...effectProblems(message),
        ...valuesOf(message, "Flag")
          .filter((flag) => !/^[a-z0-9_.-]+$/.test(flag))
          .map((flag) => problem("trailer-flag-format", `Flag: ${flag} must match ^[a-z0-9_.-]+$`)),
        ...valuesOf(message, "Reversible")
          .filter((value) => value !== "yes" && value !== "no")
          .map(() => problem("trailer-reversible-enum", "Reversible: must be yes or no")),
        ...valuesOf(message, "Docs")
          .filter((value) => value !== "unchanged")
          .map(() => problem("trailer-docs-enum", "Docs: must be unchanged")),
        ...valuesOf(message, "Decision")
          .filter((value) => !DECISION.test(value))
          .map((value) => problem("trailer-decision-format", `Decision: ${value} must be the four-digit number of a decision record`)),
      ],
      "lint-trailers",
    );
  },
  allowedEffects: ({ type, breaking }) => parseOrFail(EffectsSchema, allowedEffects(type, breaking), `${OPERATION}allowed-effects`),
  decisionProblems: ({ raw, folder, records }) => {
    const numbers = valuesOf(read(raw), "Decision").filter((value) => DECISION.test(value));
    const missing = numbers.filter((number) => !records.some((record) => record === number));
    const found =
      folder !== undefined ? missing.map((number) => problem("trailer-decision-exists", `Decision: ${number} names no record in ${folder}`))
      : numbers.length > 0 ? [problem("trailer-decision-exists", "Decision: needs docs-map.yml to find the decision records")]
      : [];
    return listed(found, "decision-problems");
  },
  settingsSource: ({ "on-base": onBase, "on-head": onHead }) => parseOrFail(SettingsSourceSchema, onBase ? "base" : onHead ? "head" : "none", `${OPERATION}settings-source`),
  renameConflicts: ({ renames }) => {
    const forward = new Map<string, string>();
    const backward = new Map<string, string>();
    const conflicts = renames.filter(({ from, to }) => {
      const other = (forward.has(from) && forward.get(from) !== to) || (backward.has(to) && backward.get(to) !== from);
      forward.set(from, to);
      backward.set(to, from);
      return other;
    });
    return parseOrFail(ValuesSchema, [...new Set(conflicts.map(({ from }) => from))], `${OPERATION}rename-conflicts`);
  },
  mechanicalChange: ({ status, "both-texts": bothTexts, "same-text": sameText, script, "same-structure": sameStructure, renames, conflicts }) => {
    if (!bothTexts || (status !== "M" && status !== "R")) return false;
    return sameText || (sameStructure && !(script && renames.some(({ from }) => conflicts.includes(from))));
  },
  unreadablePatterns: ({ patterns }) => parseOrFail(ValuesSchema, patterns.filter((pattern) => matcherOf(pattern) === undefined), `${OPERATION}unreadable-patterns`),
  reasonWords: ({ reason }) => String(REASONS.get(reason.name)?.words(detailsOf(reason))),
  lintFooter: ({ raw }) =>
    listed(
      read(raw)
        .trailers.filter((trailer: Trailer) => !KNOWN.some((known) => known.toLowerCase() === trailer.key.toLowerCase()))
        .map((trailer: Trailer) => problem("trailer-known", `${trailer.key}: is not an allowed trailer (${KNOWN.join(", ")})`)),
      "lint-footer",
    ),
  globRule: ({ pattern }) => {
    const negated = pattern.startsWith("!");
    const body = (negated ? pattern.slice(1) : pattern).replace(/\/$/, "");
    const glob = body.startsWith("/") ? body.slice(1) : body.includes("/") ? body : `**/${body}`;
    return parseOrFail(GlobRuleSchema, { negated, glob }, `${OPERATION}glob-rule`);
  },
  globsMatch: ({ hits }) => hits.reduce((matched: boolean, { negated, hit }) => (hit ? !negated : matched), false),
  pickSurface: ({ matched, fallback }) => {
    const surface = SURFACES.find((name) => valueOf(matched, name) === true);
    return parseOrFail(SurfacePickSchema, { surface: surface ?? fallback, matched: surface !== undefined }, `${OPERATION}pick-surface`);
  },
  pickTier: ({ tiers, fallback }) => {
    const [best] = tiers
      .filter(({ matched }) => matched)
      .map(({ tier }) => tier)
      .sort((left, right) => right.compare(left));
    return parseOrFail(TierPickSchema, { tier: best ?? fallback, matched: best !== undefined }, `${OPERATION}pick-tier`);
  },
  importStep: ({ existing, found, texts }) => {
    const known = new Set(found);
    const fresh = [...new Set(texts.flatMap(({ path, text }) => importsOf(path, text)))].filter((target) => existing.includes(target) && !known.has(target)).sort();
    return parseOrFail(ImportNextSchema, { found: [...found, ...fresh].sort(), fresh }, `${OPERATION}import-step`);
  },
  destructiveSchema: ({ lines }) =>
    parseOrFail(
      ValuesSchema,
      lines.filter((line) => DESTRUCTIVE.some((pattern) => pattern.test(line)) || (/\bNOT\s+NULL\b/i.test(line) && !/\bDEFAULT\b/i.test(line) && /\b(?:ADD|ALTER)\b/i.test(line))).map((line) => line.trim()),
      `${OPERATION}destructive-schema`,
    ),
  additiveSchema: ({ text }) =>
    text
      .replace(/--.*$/gm, "")
      .split(";")
      .map((statement) => statement.replace(/\s+/g, " ").trim())
      .filter((statement) => statement !== "")
      .every((statement) => ADDITIVE.some((pattern) => pattern.test(statement))),
  parseHunks: ({ patch }) => {
    const added: PlainLine[] = [];
    const deleted: PlainLine[] = [];
    let at: { old: number; now: number } | undefined;
    for (const line of patch.split("\n")) {
      const hunk = HUNK.exec(line);
      if (hunk !== null) {
        const [, from = "", to = ""] = hunk;
        at = { old: Number(from), now: Number(to) };
      } else if (at !== undefined && line.startsWith("+")) added.push({ number: decimal(at.now++), text: line.slice(1) });
      else if (at !== undefined && line.startsWith("-")) deleted.push({ number: decimal(at.old++), text: line.slice(1) });
      else if (at !== undefined && line.startsWith(" ")) at = { old: at.old + 1, now: at.now + 1 };
    }
    return parseOrFail(HunksSchema, { added, deleted }, `${OPERATION}parse-hunks`);
  },
  parseNameStatus: ({ fields }) => {
    const entries: { status: string; "old-path": string; path: string }[] = [];
    const rest = [...fields];
    while (rest.length > 1) {
      const [code = "", first = "", second = ""] = rest;
      const renamed = code.startsWith("R");
      entries.push(renamed ? { status: "R", "old-path": first, path: second } : { status: code === "A" || code === "D" ? code : "M", "old-path": first, path: first });
      rest.splice(0, renamed ? 3 : 2);
    }
    return parseOrFail(ChangeEntriesSchema, entries, `${OPERATION}parse-name-status`);
  },
  parseLcov: ({ text, root }) => {
    const files = new Map<string, Map<number, number>>();
    const prefix = root.endsWith("/") ? root : `${root}/`;
    let current: Map<number, number> | undefined;
    for (const raw of text.split("\n")) {
      const line = raw.trim();
      if (line.startsWith("SF:")) {
        const named = line.slice(3).replace(/\\/g, "/");
        const path = posixNormal(named.startsWith(prefix) ? named.slice(prefix.length) : named);
        current = files.get(path) ?? new Map<number, number>();
        files.set(path, current);
      } else if (line.startsWith("DA:") && current !== undefined) {
        const [number = "", hits = ""] = line.slice(3).split(",");
        current.set(Number(number), Math.max(current.get(Number(number)) ?? Number(hits), Number(hits)));
      } else if (line === "end_of_record") current = undefined;
    }
    const coverage = [...files.keys()].sort().flatMap((path) =>
      [...files]
        .filter(([known]) => known === path)
        .map(([, lines]) => ({ path, lines: [...lines].sort(([left], [right]) => left - right).map(([line, hits]) => ({ line: decimal(line), hits: decimal(hits) })) })),
    );
    return parseOrFail(CoverageSchema, coverage, `${OPERATION}parse-lcov`);
  },
  diffCoverage: ({ coverage, path, added }) => {
    const file = coverage.find((found) => found.path === path);
    const executable = file === undefined ? [] : added.flatMap((number) => file.lines.filter((line) => line.line.equals(number)));
    const covered = executable.filter((line) => line.hits.compare(Decimal.of("0")) > 0).length;
    const percent = executable.length === 0 ? 100 : Math.floor((covered * 100) / executable.length);
    return parseOrFail(CoverageResultSchema, { measured: file !== undefined, percent: decimal(file === undefined ? 0 : percent) }, `${OPERATION}diff-coverage`);
  },
  manifestOf: ({ path }) => {
    const slash = path.lastIndexOf("/");
    const manifest = LOCKFILES.get(path.slice(slash + 1));
    return manifest === undefined ? "" : `${path.slice(0, slash + 1)}${manifest}`;
  },
  dependencyDiff: ({ base, head }) => {
    const before = direct(base);
    const after = direct(head);
    const names = [...new Set([...before.keys(), ...after.keys()])].sort();
    return parseOrFail(
      DependencyDiffSchema,
      {
        added: names.filter((name) => !before.has(name)),
        removed: names.filter((name) => !after.has(name)),
        bumped: names.flatMap((name) => {
          const from = before.get(name);
          const to = after.get(name);
          return from === undefined || to === undefined || from === to ? [] : [{ name, from, to }];
        }),
      },
      `${OPERATION}dependency-diff`,
    );
  },
  dependencyOccurrence: ({ added, removed, bumped }) => {
    const total = added.length + removed.length + bumped.length;
    const occurrence = total > 5 ? 5 : total > 1 || added.length > 0 || bumped.some((bump) => bump.major) ? 4 : 3;
    return parseOrFail(OccurrenceResultSchema, { changed: total > 0, occurrence: decimal(total === 0 ? 0 : occurrence) }, `${OPERATION}dependency-occurrence`);
  },
  logicLines: ({ path, "old-path": oldPath, added: addedLines, deleted: deletedLines, "added-code": addedCode, "deleted-code": deletedCode }) => {
    const added = meaningful(path, addedLines, addedCode);
    const deleted = meaningful(oldPath, deletedLines, deletedCode);
    const keptAdded = unpaired(added, deleted);
    const keptDeleted = unpaired(deleted, added);
    return parseOrFail(LogicResultSchema, { added: keptAdded, deleted: keptDeleted, count: decimal(keptAdded.length + keptDeleted.length) }, `${OPERATION}logic-lines`);
  },
  readRegistry: ({ entries }) => parseOrFail(RegistrySchema, entries.map(({ key, json }) => ({ key, on: onOf(json) })), `${OPERATION}read-registry`),
  flagFlips: ({ base, head }) =>
    parseOrFail(
      ValuesSchema,
      head
        .filter((flag) => flag.on && base.some((old) => old.key === flag.key && !old.on))
        .map((flag) => flag.key)
        .sort(),
      `${OPERATION}flag-flips`,
    ),
  removedFlags: ({ base, head }) =>
    parseOrFail(
      ValuesSchema,
      base
        .filter((flag) => !head.some((now) => now.key === flag.key))
        .map((flag) => flag.key)
        .sort(),
      `${OPERATION}removed-flags`,
    ),
  onlyValuesChanged: ({ base, head }) => base.length === head.length && base.every((flag) => head.some((now) => now.key === flag.key)),
  unitScore: (facts) => {
    const { "flag-gated": flagGated, canary } = facts;
    const rollout = flagGated || canary;
    if (facts.lockfile) return parseOrFail(UnitScoreSchema, { s: decimal(1), o: decimal(1), d: decimal(1), rpn: decimal(1), rollout, bug: named("with-manifest"), miss: named("with-manifest"), reasons: [`S, O, D: ${textOf(named("with-manifest"))}`] }, `${OPERATION}unit-score`);
    const [s, severityWhy] = severity(facts);
    const [o, bug] = occurrence(facts);
    const [d, miss] = detection(facts, rollout);
    return parseOrFail(UnitScoreSchema, { s: decimal(s), o: decimal(o), d: decimal(d), rpn: decimal(s * o * d), rollout, bug, miss, reasons: [...severityWhy, `O: ${textOf(bug)}`, `D: ${textOf(miss)}`] }, `${OPERATION}unit-score`);
  },
  coverageValue: ({ executable, report, measured, "type-only": typeOnly }) => {
    const known = executable ? (measured ?? (typeOnly ? decimal(100) : undefined)) : undefined;
    const value = known ?? (executable && report ? decimal(0) : undefined);
    return parseOrFail(CoverageValueSchema, { known: value !== undefined, value: value ?? decimal(0) }, `${OPERATION}coverage-value`);
  },
  bandOf: ({ bands, rpn }) => bandOf(bands, whole(rpn)) as never,
  scoreGroup: ({ units, bands }) => {
    const { risk, band, overrides } = grouped(units, bands);
    return parseOrFail(GroupScoreSchema, { risk: decimal(risk), band, overrides }, `${OPERATION}score-group`);
  },
  verdictOf: ({ invalid, split, atomicity, band }) => {
    const verdict = whole(invalid) > 0 ? "invalid" : split ? "split" : atomicity ? "blocked" : band;
    const code = verdict === "invalid" ? 2 : verdict === "split" || verdict === "blocked" ? 1 : 0;
    return parseOrFail(VerdictResultSchema, { verdict, "exit-code": decimal(code) }, `${OPERATION}verdict-of`);
  },
  unitEffect: ({ surface, lockfile, effects }) => {
    const declared = strongest(effects);
    const companion = COMPANIONS.includes(surface) || lockfile;
    return parseOrFail(UnitEffectSchema, { declared, effect: companion ? "none" : declared, companion }, `${OPERATION}unit-effect`);
  },
  commitChecks: ({ type, effect, surfaces, flags, "off-flags": off }) =>
    failed(
      [
        ...(surfaces.length > 0 && surfaces.every((surface) => COMPANIONS.includes(surface)) && effect !== undefined && effect !== "none" ? [failure("lint", "trailer-effect-companion", "commits that touch only test or docs files must use Effect: none")] : []),
        ...(type === "chore" && (effect === "modify" || effect === "remove") && !surfaces.every((surface) => surface === "deps") ? [failure("lint", "trailer-effect-type-compat", "chore allows Effect: modify or remove only for dependency changes")] : []),
        ...flags.filter((flag) => !off.includes(flag)).map((flag) => failure("verify", "flag-registered-off", `Flag: ${flag} is not in the flag registry with default: off`)),
      ],
      "commit-checks",
    ),
  additiveProblems: ({ "tests-touched": testsTouched, surface, status, "schema-additive": schemaAdditive, "dependencies-narrowed": narrowed, parsed, "lines-deleted": linesDeleted, head, script, offending, structured, subset }) => {
    const touched = testsTouched ? ["an existing test file was modified or deleted"] : [];
    const own = (): string[] => {
      if (surface === "schema") return schemaAdditive ? [] : ["the migration does more than add tables, nullable columns, defaulted columns or concurrent indexes"];
      if (surface === "contract") return ["no contract checker is configured"];
      if (surface === "deps") return narrowed ? ["dependencies were bumped or removed, not only added"] : [];
      if (status === "A") return script && !parsed ? ["the new file could not be parsed"] : [];
      const deleted = linesDeleted ? ["existing lines were changed or deleted"] : [];
      if (!head) return [...deleted, "the file was deleted"];
      if (script) return offending.length > 0 ? [...deleted, `lines ${offending.map((line) => line.toString()).join(", ")} edit existing behavior outside a flag check`] : deleted;
      if (structured) return subset ? deleted : [...deleted, "existing values were changed"];
      return [...deleted, "additive changes can only be proven for scripts, JSON, YAML, schema and contracts"];
    };
    return parseOrFail(ValuesSchema, [...touched, ...own()], `${OPERATION}additive-problems`);
  },
  effectCheck: (facts) => {
    const { surface, effect, companion, mechanical } = facts;
    const result = (fields: object) => parseOrFail(VerifyResultSchema, fields, `${OPERATION}effect-check`);
    if (companion) return result({ effect, "additive-checked": false, failures: [] });
    if (mechanical) return result({ effect: "none", verification: "mechanical", "additive-checked": false, failures: [] });
    const [verification, checked, failures] = proof(facts);
    const signals = RUNTIME.includes(surface) && effect !== "remove" ? removalSignals(facts) : [];
    const under = signals.map((signal) => failure("verify", "effect-under-declared", `declared ${effect}, but found ${signal}`));
    return result({ effect, ...(verification === undefined ? {} : { verification }), "additive-checked": checked, failures: [...failures, ...under] });
  },
  callSite: ({ path, status, companion, verified, added, guarded, "new-modules": modules, "new-names": newNames }) => {
    if (companion || status !== "M") return failed([], "call-site");
    const folder = folderOf(path);
    const first = added.find(({ number, text }) => {
      if (guarded.some((line) => line.equals(number))) return false;
      const target = callTarget(text);
      const module = target?.startsWith(".") === true && modules.includes(joined(folder, target));
      return module || (!verified && names(text, newNames));
    });
    return failed(first === undefined ? [] : [failure("verify", "effect-additive", `line ${first.number.toString()} adds a call site for new code outside a flag check`)], "call-site");
  },
  reversibleCheck: ({ surface, effect, destructive, "irreversible-path": marked, declared }) => {
    const flagged = (surface === "schema" && destructive.length > 0) || (surface === "contract" && (effect === "remove" || effect === "modify")) || marked;
    const failures = flagged && declared.includes("yes") ? [failure("verify", "reversible", "Reversible: yes on a change a detector marks irreversible")] : [];
    return parseOrFail(ReversibleResultSchema, { reversible: !(flagged || declared.includes("no")), failures }, `${OPERATION}reversible-check`);
  },
  homogeneity: ({ units, "dilution-share": limit, "dilution-min-lines": minimum }) => {
    const changed = units.filter(({ companion }) => !companion);
    const moved = changed.filter(({ surface, "moved-unchanged": unchanged }) => unchanged && !RUNTIME.includes(surface)).map(({ path }) => path);
    const effects = EFFECTS.filter((effect) => changed.some((unit) => unit.effect === effect && !moved.includes(unit.path)));
    const bands = BANDS.filter((band) => changed.some((unit) => unit.band === band));
    const top = bands.at(-1);
    const total = lineSum(changed);
    const topLines = lineSum(changed.filter(({ band }) => band === top));
    const share = total === 0 ? 1 : topLines / total;
    const contracts = changed.filter(({ surface, effect }) => surface === "contract" && (effect === "modify" || effect === "remove"));
    const failed = [
      ...(effects.length > 1 ? ["H1"] : []),
      ...(share < whole(limit) && total - topLines > whole(minimum) ? ["H2"] : []),
      ...(changed.some(({ surface }) => surface === "schema") && changed.some(({ surface }) => surface !== "schema") ? ["H3"] : []),
      ...(contracts.some((contract) => changed.some(({ path, references }) => path !== contract.path && references.includes(contract.path))) ? ["H4"] : []),
    ];
    const shared = bands.length > 1 ? { "top-band-share": decimal(Math.round(share * 1000) / 1000) } : {};
    return parseOrFail(MixResultSchema, { failed, effects, ...shared }, `${OPERATION}homogeneity`);
  },
  droppedNames: ({ lines }) => parseOrFail(ValuesSchema, lines.flatMap((line) => [...line.matchAll(DROPPED)].map(([, name]) => name)), `${OPERATION}dropped-names`),
  atomicity: ({ split, suite, body, "open-prs": open, effects, "schema-lines": schemaLines, "dropped-used": droppedUsed, contracts, flips }) => {
    const depends = [...body.matchAll(DEPENDS)].map(([, number]) => Number(number));
    const contractPhase = effects.length > 0 && effects.every((effect) => effect === "remove");
    const destructive = schemaLines.some((line) => DESTRUCTIVE.some((pattern) => pattern.test(line)));
    const failed = [
      ...(suite === "passed" ? [] : ["builds-alone"]),
      ...(depends.some((number) => open === undefined || open.some((pr) => whole(pr) === number)) ? ["no-hidden-dependencies"] : []),
      ...(destructive && (!contractPhase || droppedUsed) ? ["safe-deploy-order"] : []),
      ...(contracts.some(({ effect, consumed }) => effect === "remove" && consumed) ? ["safe-consumers"] : []),
      ...(flips.some(({ "on-main": onMain, "added-here": addedHere }) => !onMain || addedHere) ? ["flag-flips-last"] : []),
    ];
    return parseOrFail(ValuesSchema, split ? [] : failed, `${OPERATION}atomicity`);
  },
  splitPlan: ({ units, commits, "merge-base": mergeBase, head, flips, bands }) => {
    const parts = partsOf(units, flips);
    const homes = new Map(parts.flatMap((part, index) => part.units.map(({ path }) => [path, index] as const)));
    const placed = commits.map(({ sha, paths }) => ({ sha, touched: new Set(paths.flatMap((path) => homes.get(path) ?? [])) }));
    const manual = placed.filter(({ touched }) => touched.size > 1).map(({ sha }) => sha);
    const strategy = manual.length === 0 ? "cherry-pick" : "file-level";
    const groups = parts.map(({ step, effect, units: members }, index) => {
      const { risk, band } = grouped(members, bands);
      return { step, effect, risk: decimal(risk), band, paths: members.map(({ path }) => path).sort(), commits: placed.filter(({ touched }) => touched.has(index)).map(({ sha }) => sha) };
    });
    const branches = groups.map(({ step }, index) => `split/${String(index + 1)}-${step}`);
    const starts = [mergeBase, ...branches];
    const commands = groups.flatMap(({ paths, commits: shas }, index) => {
      const rebuild = strategy === "cherry-pick" ? [`git cherry-pick ${shas.join(" ")}`] : [`git checkout ${head} -- ${paths.join(" ")}`, "git commit"];
      return [`git switch -c ${String(branches.at(index))} ${String(starts.at(index))}`, ...rebuild];
    });
    return parseOrFail(SplitPlanSchema, { strategy, groups, manual, commands }, `${OPERATION}split-plan`);
  },
  riskComment: ({ verdict, risk, band, overrides, shadow, failures, split, atomicity, unmatched, units }) => {
    const byPath = [...new Set(units.map(({ path }) => path))].sort().flatMap((path) => units.filter((unit) => unit.path === path));
    const top = byPath.sort((left, right) => right.rpn.compare(left.rpn)).slice(0, 10);
    const lines = [
      "<!-- risk-scan -->",
      `**Risk: \`${verdict}\`** · score ${risk.toString()} · band \`${band}\`${overrides.length > 0 ? ` · overrides ${ticked(overrides)}` : ""}`,
      ...(shadow ? ["", "> [!NOTE]", "> Shadow mode: this verdict is reported but not enforced."] : []),
      ...(failures.length > 0 ? ["", "**Failed checks**", "", ...failures.map(failureLine)] : []),
      ...(split === undefined ? [] : splitLines(split)),
      ...(atomicity.length > 0 ? ["", `**Atomicity failed:** ${ticked(atomicity)}`] : []),
      ...(unmatched.length > 0 ? ["", `**Not in the risk map** (scored as \`code\`, tier 3): ${ticked(unmatched)}`] : []),
      ...(top.length > 0 ? ["", "| Path | S | O | D | RPN | Why |", "|---|--:|--:|--:|--:|---|"] : []),
      ...top.map(({ path, s, o, d, rpn, reasons }) => `| \`${path}\` | ${s.toString()} | ${o.toString()} | ${d.toString()} | ${rpn.toString()} | ${reasons.map((reason) => reason.replace(/\|/g, "\\|")).join("; ")} |`),
    ];
    return `${lines.join("\n")}\n`;
  },
  squashTrailers: ({ effects, risk, band }) => [`Effect: ${effects.at(-1) ?? "none"}`, `Risk-Score: ${risk.toString()}`, `Risk-Band: ${band}`].join("\n"),
  hotspotCount: ({ log, until, "lookback-days": days }) => {
    const end = whole(until);
    const start = end - whole(days) * 86400;
    const count = log.split(RECORD).filter((record) => broke(record.trim(), start, end)).length;
    return parseOrFail(CountSchema, decimal(count), `${OPERATION}hotspot-count`);
  },
  contractReferences: ({ text, from, targets }) => {
    const specifiers = text === undefined ? [] : [...text.matchAll(/["']([^"']+)["']/g)].map(([, specifier = ""]) => specifier);
    return parseOrFail(ValuesSchema, targets.filter((target) => imports(specifiers, from, target)), `${OPERATION}contract-references`);
  },
  structureCompare: ({ path, base, head }) => {
    const structured = STRUCTURED.test(path);
    const both = structured && base !== undefined && head !== undefined;
    return parseOrFail(StructureResultSchema, { structured, equal: both && base === head, subset: both && keeps(JSON.parse(base), JSON.parse(head)) }, `${OPERATION}structure-compare`);
  },
  prStatus: ({ verdict, risk, rollout, labels }) => {
    const label = `risk:${verdict}`;
    const stale = labels.filter((name) => name.startsWith("risk:") && name !== label);
    const known = stale.map((name) => name.slice(5)).filter((name) => VERDICTS.includes(name));
    const previous = known.at(0);
    const shadow = rollout === "shadow";
    const failing = ["invalid", "split", "blocked"].includes(verdict);
    const enforced = !shadow && (rollout !== "hygiene" || ["invalid", "split"].includes(verdict));
    const description = `${shadow ? "shadow: " : ""}${verdict}, risk ${risk.toString()}`.slice(0, 140);
    const weaker = VERDICTS.slice(VERDICTS.indexOf(verdict));
    const rose = known.slice(0, 1).some((name) => weaker.includes(name));
    return parseOrFail(
      PrStatusSchema,
      {
        label,
        stale,
        state: enforced && failing ? "failure" : "success",
        description,
        ...(previous === undefined ? {} : { previous }),
        dismiss: (rollout === "bands" || rollout === "auto") && rose,
        automerge: rollout === "auto" && verdict === "auto",
      },
      `${OPERATION}pr-status`,
    );
  },
  lintBody: ({ raw }) => listed(read(raw).body.trim() === "" ? [problem("body-required", "the body must say why the change matters")] : [], "lint-body"),
};
