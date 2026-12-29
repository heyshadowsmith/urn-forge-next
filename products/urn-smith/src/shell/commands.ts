import { mkdirSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import type { Command } from "../command.ts";
import { checkContractFiles, type ContractFile, type Problem } from "../contract/check-set.ts";
import { contractStubText } from "../contract/contract-stub.ts";
import { problemLines, problemPlace } from "../contract/problem-lines.ts";
import type { Rule } from "../contracts/runtime.ts";
import { earlierCommandPassesRule, generatedFilesCurrentRule, generatedFilesPresentRule, implementationPresentRule, implementationReturnsRule, scenariosPresentRule } from "../contracts/scenario-checking.generated.ts";
import { camel, partName } from "../emit/typescript/names.ts";
import type { DomainModel } from "../model/model.ts";
import { type JobCommand, nextCommandOf, type ProjectFact } from "../next-command.ts";
import { operationGaps } from "../scenarios/coverage.ts";
import { type ContractWithFeatures, coverageLines, factsOf, featureProblemLines, waiverProblemLines } from "../scenarios/domains.ts";
import { callsIn, helpersFirst } from "../scenarios/blame.ts";
import { type Engine, type Outcome, propertyLines, type Run, runOf, scenarioOutcome } from "../scenarios/judge.ts";
import { problem } from "../scenarios/read.ts";
import { missingStubs } from "../scenarios/stubs.ts";
import type { Told } from "../scenarios/told.ts";
import { generateCode, generateImplementationStubs } from "./build.ts";
import { INPUT_BUDGET, timeLimit } from "./clock.ts";
import { contractsIn } from "./contract-files.ts";
import { domainsIn } from "./feature-files.ts";
import { type GeneratedFiles, generatedFilesIn } from "./generated-files.ts";
import { readWaivers, textAt } from "./implementation-files.ts";
import { challengeOf, generatedLoadProblem, implementationLoadProblem, implementationPathOf, implementationRead, type ImplementationRead, needsImplementation, purityProblems, standInEngine, typeProblems, usedBy, waiversPathOf } from "./run.ts";
import { engineFor } from "./sandbox.ts";
import { stubsKeptIn, stubsMissingIn, writeStubs } from "./stubs.ts";
import { writeOnce } from "./write.ts";

export interface Found {
  written: string[];
  errors: string[];
  warnings: string[];
  notes: string[];
  unchanged: string[];
  tried: number;
}

const NOTHING: Found = { written: [], errors: [], warnings: [], notes: [], unchanged: [], tried: 0 };

const failed = (errors: string[]): Found => ({ ...NOTHING, errors });

const joined = (parts: Found[]): Found => ({
  written: parts.flatMap(({ written }) => written),
  errors: parts.flatMap(({ errors }) => errors),
  warnings: parts.flatMap(({ warnings }) => warnings),
  notes: parts.flatMap(({ notes }) => notes),
  unchanged: parts.flatMap(({ unchanged }) => unchanged),
  tried: parts.reduce((sum, { tried }) => sum + tried, 0),
});

const kept = <T extends object, V>(make: (key: T) => V): ((key: T) => V) => {
  const known = new WeakMap<T, { value: V }>();
  return (key) => {
    const found = known.get(key) ?? { value: make(key) };
    known.set(key, found);
    return found.value;
  };
};

interface ContractSet {
  paths: string[];
  files: ContractFile[];
  unread: Pick<Found, "errors" | "warnings">;
  problems: Record<string, Problem[]>;
  domains: ContractWithFeatures[];
  graded: Set<string>;
}

const gradedIn = (domains: ContractWithFeatures[]): Set<string> => {
  const { operations, rules } = missingStubs(Object.fromEntries(domains.map(({ contract, model }) => [contract, model])), "", new Map());
  return new Set([...operations, ...rules].map(({ file }) => file));
};

const readSet = (paths: string[]): ContractSet => {
  const { files, ...unread } = contractsIn(paths);
  const problems = checkContractFiles(files);
  const domains = domainsIn(files);
  return { paths, files, unread, problems, domains, graded: gradedIn(domains) };
};

const errorsIn = (problems: Problem[]): Problem[] => problems.filter(({ severity }) => severity === "error");

const nameOf = (kind: string): string => kind.replace("-", " ");

const NO_FACTS: Record<ProjectFact, boolean> = {
  "contract-broken": false,
  "generated-files-old": false,
  "implementation-missing": false,
  "scenarios-missing": false,
  "waivers-wrong": false,
  "scenarios-invalid": false,
  "scenario-fails": false,
  "part-not-covered": false,
};

const stopsAt = (kind: JobCommand, fact: ProjectFact, lines: (before: string) => string[]): string[] => {
  const before = nextCommandOf({ ...NO_FACTS, command: kind, [fact]: true });
  return before === undefined ? [] : lines(nameOf(before));
};

const earlier = (place: string, set: ContractSet, kind: JobCommand, fact: ProjectFact, goal: string, found: string[] = []): string[] =>
  stopsAt(kind, fact, (before) =>
    problemLines(place, {
      ...problem(0, earlierCommandPassesRule),
      message: `Must pass ${before} before ${goal}`,
      ...(found.length === 0 ? {} : { found: found.join(", ") }),
      fix: `Run urn-smith ${before} ${set.paths.join(" ")}, and fix what it finds`,
    }),
  );

const generateFix = (set: ContractSet, before: string, folder: string): string => `Run urn-smith ${before} --out ${folder} ${set.paths.join(" ")}`;

const folderOf = ({ contract }: ContractWithFeatures): string => dirname(contract);

const generatedIn = (domain: ContractWithFeatures, folder: string): GeneratedFiles => generatedFilesIn(folder, usedBy(domain).toReversed(), [...domain.byUrn.values(), domain.model]);

const generatedLines = (set: ContractSet, kind: JobCommand, folder: string, rule: Rule, wrong: string[], told: Told = {}): string[] =>
  wrong.slice(0, 1).flatMap((path) => stopsAt(kind, "generated-files-old", (before) => problemLines(path, { ...problem(0, rule), ...told, fix: generateFix(set, before, folder) })));

const TIME_ZONES_NEEDED: Told = { message: "Must hold the data of every time zone, because the contract or its implementation now uses time zones", found: "only UTC" };

const outdated = (set: ContractSet, kind: JobCommand, domain: ContractWithFeatures, folder: string): string[] => {
  const { missing, old, lacksTimeZones } = generatedIn(domain, folder);
  if (missing.length > 0) return generatedLines(set, kind, folder, generatedFilesPresentRule, missing);
  return generatedLines(set, kind, folder, generatedFilesCurrentRule, old, lacksTimeZones ? TIME_ZONES_NEEDED : old.length < 2 ? {} : { found: `${String(old.length)} old files: ${old.map((path) => basename(path)).join(", ")}` });
};

const unimplemented = (set: ContractSet, kind: JobCommand, models: DomainModel[], folder: string): string[] =>
  models
    .filter((model) => needsImplementation(model) && textAt(implementationPathOf(folder, model)) === undefined)
    .flatMap((model) => stopsAt(kind, "implementation-missing", (before) => problemLines(implementationPathOf(folder, model), { ...problem(0, implementationPresentRule), message: "Must have an implementation", fix: generateFix(set, before, folder) })));

const ungraded = (set: ContractSet, kind: JobCommand, domain: ContractWithFeatures): string[] =>
  !set.graded.has(domain.contract) || domain.features.length > 0
    ? []
    : stopsAt(kind, "scenarios-missing", (before) => problemLines(join(folderOf(domain), `${domain.model.contract.domain}.features`), { ...problem(0, scenariosPresentRule), fix: generateFix(set, before, folderOf(domain)) }));

const firstOf = (...guards: (() => string[])[]): string[] => {
  for (const guard of guards) {
    const lines = guard();
    if (lines.length > 0) return lines;
  }
  return [];
};

const unloaded = (domain: ContractWithFeatures): string[] => {
  const [folder, used] = [folderOf(domain), usedBy(domain)];
  return firstOf(
    () => generatedLoadProblem(folder, used),
    () => implementationLoadProblem(folder, used),
  );
};

const unwrittenLines = (domain: ContractWithFeatures, { unwritten }: Run): string[] => {
  const pathOf = (urn: string): string => join(folderOf(domain), `${partName(urn).domain}.implementation.ts`);
  return [...new Set([...unwritten].map(pathOf))].flatMap((path) => {
    const urns = [...unwritten].filter((urn) => pathOf(urn) === path);
    return problemLines(path, { ...problem(0, implementationPresentRule), found: `not written: ${urns.join(", ")}`, fix: `Write ${urns.map((urn) => camel(partName(urn).name)).join(", ")} in the implementation` });
  });
};

interface Judging {
  valid: (domain: ContractWithFeatures) => Promise<Outcome>;
  engine: (domain: ContractWithFeatures) => Engine;
  ran: (domain: ContractWithFeatures) => Promise<Outcome & { run: Run }>;
  implementation: (domain: ContractWithFeatures) => ImplementationRead;
  unloaded: (domain: ContractWithFeatures) => string[];
}

const judgingOf = (): Judging => {
  const valid = kept((domain: ContractWithFeatures) => scenarioOutcome(runOf(standInEngine(folderOf(domain), usedBy(domain)), domain), domain, { callImplementation: false }));
  const engine = kept((domain: ContractWithFeatures) => engineFor(folderOf(domain)));
  const ran = kept(async (domain: ContractWithFeatures) => {
    const run = runOf(engine(domain), domain);
    const { refused } = await valid(domain);
    return { ...(await scenarioOutcome(run, domain, { callImplementation: true, skipped: refused })), run };
  });
  return { valid, engine, ran, implementation: kept(implementationRead), unloaded: kept(unloaded) };
};

const fileOf = (place: string): string => basename(place.replace(/:\d+$/u, ""));

const invalidFiles = (domain: ContractWithFeatures, { refused }: Outcome): string[] =>
  domain.features.filter(({ path, read }) => read.problems.length > 0 || [...refused].some((place) => place.startsWith(`${path}:`))).map(({ path }) => fileOf(path));

const stopsAtScenarios = (set: ContractSet, kind: JobCommand, domain: ContractWithFeatures, goal: string, files: string[]): string[] => (files.length === 0 ? [] : earlier(domain.contract, set, kind, "scenarios-invalid", goal, files));

const inRun = (set: ContractSet, kind: JobCommand, domain: ContractWithFeatures, judging: Judging): string[] =>
  firstOf(
    () => outdated(set, kind, domain, folderOf(domain)),
    () => unimplemented(set, kind, usedBy(domain), folderOf(domain)),
    () => judging.unloaded(domain),
  );

type Job = (set: ContractSet, domain: ContractWithFeatures, judging: Judging) => Promise<Found> | Found;

const scenariosJob: Job = async (set, domain, { valid }) => {
  const folder = folderOf(domain);
  const unread = [...ungraded(set, "check-scenarios", domain), ...featureProblemLines([domain])];
  if (domain.features.length === 0) return failed(unread);
  const stopped = firstOf(
    () => outdated(set, "check-scenarios", domain, folder),
    () => generatedLoadProblem(folder, usedBy(domain)),
  );
  return failed([...unread, ...(stopped.length > 0 ? stopped : (await valid(domain)).lines)]);
};

const coverageJob: Job = (set, domain) => {
  const missing = ungraded(set, "check-coverage", domain);
  if (missing.length > 0) return failed(missing);
  const unread = domain.features.filter(({ read }) => read.problems.length > 0).map(({ path }) => fileOf(path));
  return failed([...stopsAtScenarios(set, "check-coverage", domain, "check coverage can count each scenario", unread), ...coverageLines([domain])]);
};

const codeJob =
  (kind: JobCommand, judge: (domain: ContractWithFeatures, implementation: ImplementationRead) => string[]): Job =>
  (set, domain, { implementation }) => {
    const folder = folderOf(domain);
    const stopped = firstOf(
      () => outdated(set, kind, domain, folder),
      () => unimplemented(set, kind, [domain.model], folder),
    );
    return failed(stopped.length > 0 ? stopped : judge(domain, implementation(domain)));
  };

const waiversJob: Job = (_set, domain) => failed(waiverProblemLines(waiversPathOf(domain), readWaivers(waiversPathOf(domain)).malformed));

const testScenariosJob: Job = async (set, domain, judging) => {
  const { valid, ran } = judging;
  const stopped = inRun(set, "test-scenarios", domain, judging);
  if (stopped.length > 0) return failed(stopped);
  const missing = ungraded(set, "test-scenarios", domain);
  if (missing.length > 0) return failed(missing);
  const files = invalidFiles(domain, await valid(domain));
  const { reports, run } = await ran(domain);
  const { path, sources } = judging.implementation(domain);
  const lines = helpersFirst(reports, callsIn(sources.get(resolve(path)) ?? ""));
  return failed([...stopsAtScenarios(set, "test-scenarios", domain, "test scenarios can run each scenario", files), ...lines, ...unwrittenLines(domain, run)]);
};

const inputsJob =
  (budget: number): Job =>
  async (set, domain, judging) => {
    const stopped = inRun(set, "test-inputs", domain, judging);
    if (stopped.length > 0) return failed(stopped);
    const run = runOf(judging.engine(domain), domain);
    const { lines, warnings } = await propertyLines(run, domain, () => timeLimit(budget));
    return { ...NOTHING, errors: [...lines, ...unwrittenLines(domain, run)], warnings };
  };

const challengeJob =
  (base: string): Job =>
  async (set, domain, judging) => {
    const { valid, ran, implementation } = judging;
    const stopped = inRun(set, "challenge-scenarios", domain, judging);
    if (stopped.length > 0) return failed(stopped);
    const missing = ungraded(set, "challenge-scenarios", domain);
    if (missing.length > 0) return failed(missing);
    const waiversPath = waiversPathOf(domain);
    const { waivers, malformed } = readWaivers(waiversPath);
    if (malformed.length > 0) return failed(earlier(domain.contract, set, "challenge-scenarios", "waivers-wrong", "challenge scenarios can change the code", [basename(waiversPath)]));
    const judged = await valid(domain);
    const { troubled, refused } = await ran(domain);
    const files = invalidFiles(domain, judged);
    const own = Object.values(domain.model.operations);
    const namesIn = (urns: Iterable<string>): string[] => {
      const found = new Set(urns);
      return own.filter(({ urn }) => found.has(urn)).map(({ urn }) => partName(urn).name);
    };
    const failing = namesIn([...troubled].filter((urn) => !judged.troubled.has(urn)));
    const uncovered = namesIn(operationGaps(factsOf(domain), domain.features).map(({ operation }) => operation)).filter((name) => !files.includes(`${name}.feature`));
    const goal = "challenge scenarios can change each operation";
    const left = [
      ...stopsAtScenarios(set, "challenge-scenarios", domain, goal, files),
      ...(failing.length === 0 ? [] : earlier(domain.contract, set, "challenge-scenarios", "scenario-fails", goal, failing)),
      ...(uncovered.length === 0 ? [] : earlier(domain.contract, set, "challenge-scenarios", "part-not-covered", goal, uncovered)),
    ];
    const { errors, notes, changed, tried } = await challengeOf(domain, { leftOut: new Set([...judged.troubled, ...troubled]), skipped: [...judged.refused, ...refused] }, implementation(domain), waivers, base);
    const unchanged = changed || !needsImplementation(domain.model) ? [] : [`${implementation(domain).path} has no change since ${base}, so challenge scenarios changed no code in it`];
    return { ...NOTHING, errors: [...left, ...errors], notes, unchanged, tried };
  };

const contractFound = ({ unread, problems }: ContractSet): Found => {
  const shown = (severity: string): string[] => Object.entries(problems).flatMap(([name, found]) => found.filter((each) => each.severity === severity).flatMap((each) => problemLines(problemPlace(name, each), each)));
  return { ...NOTHING, errors: [...unread.errors, ...shown("error")], warnings: [...unread.warnings, ...shown("warning")] };
};

const stoppedAtContract = (set: ContractSet, kind: JobCommand): string[] => [
  ...set.unread.errors,
  ...Object.entries(set.problems).flatMap(([contract, problems]) => (errorsIn(problems).length === 0 ? [] : earlier(contract, set, kind, "contract-broken", `${nameOf(kind)} can run`))),
];

const KEPT = "because a file that exists is never changed";

const keptStubs = (paths: string[]): string[] => {
  const [first] = paths;
  if (first === undefined) return [];
  return [`kept ${paths.length === 1 ? first : `${String(paths.length)} files in ${dirname(first)}`}, ${KEPT}. To get a new stub, move the old file away first`];
};

const scenarioStubs = async (set: ContractSet, out: string, budget: number): Promise<Found> => {
  const models = Object.fromEntries(set.domains.map(({ contract, model }) => [contract, model]));
  const missing = stubsMissingIn(models, out);
  const old = set.domains.flatMap(({ contract, model }) => keptStubs(stubsKeptIn({ [contract]: model }, out)));
  const parts: Found[] = [];
  for (const domain of set.domains) {
    const own = { ...missing, operations: missing.operations.filter(({ file }) => file === domain.contract), rules: missing.rules.filter(({ file }) => file === domain.contract) };
    if (own.operations.length + own.rules.length === 0) continue;
    const used = usedBy(domain);
    const stopped = firstOf(
      () => outdated(set, "generate-scenario-stubs", domain, out),
      () => unimplemented(set, "generate-scenario-stubs", used, out),
      () => generatedLoadProblem(out, used),
      () => implementationLoadProblem(out, used),
    );
    parts.push(stopped.length > 0 ? failed(stopped) : { ...NOTHING, ...(await writeStubs(own, used, out, implementationPathOf(out, domain.model), budget)) });
  }
  return joined([...parts, { ...NOTHING, notes: old }]);
};

const blocksIn = (lines: string[]): string[][] => {
  const starts = lines.flatMap((line, index) => (line.startsWith("  ") ? [] : [index]));
  return starts.map((start, index) => lines.slice(start, starts[index + 1]));
};

const FOLDER_RULES = [generatedFilesPresentRule, generatedFilesCurrentRule].map(({ urn }) => `breaks ${urn}`);

const withoutRepeats = (parts: Found[]): Found => {
  const all = joined(parts);
  const keyOf = (block: string[]): string => (FOLDER_RULES.some((rule) => block[0]!.endsWith(rule)) ? block[0]! : block.join("\n"));
  return { ...all, errors: [...new Map(blocksIn(all.errors).toReversed().map((block) => [keyOf(block), block])).values()].toReversed().flat() };
};

const eachDomain = async (set: ContractSet, judging: Judging, kind: JudgeKind, limits: Limits): Promise<Found> => {
  const job = jobOf(kind, limits);
  if (kind !== "test-inputs") return withoutRepeats(await Promise.all(set.domains.map(async (domain) => job(set, domain, judging))));
  const parts: Found[] = [];
  for (const domain of set.domains) parts.push(await job(set, domain, judging));
  return withoutRepeats(parts);
};

type JudgeKind = "check-scenarios" | "check-coverage" | "check-types" | "check-purity" | "check-waivers" | "test-scenarios" | "test-inputs" | "challenge-scenarios";

const JUDGES: readonly JudgeKind[] = ["check-scenarios", "check-coverage", "check-types", "check-purity", "check-waivers", "test-scenarios", "test-inputs", "challenge-scenarios"];

export interface Limits {
  base?: string;
  budget?: number;
}

const jobOf = (kind: JudgeKind, { base = "HEAD", budget = INPUT_BUDGET }: Limits): Job => {
  switch (kind) {
    case "check-scenarios":
      return scenariosJob;
    case "check-coverage":
      return coverageJob;
    case "check-types":
      return codeJob(kind, typeProblems);
    case "check-purity":
      return codeJob(kind, (_domain, implementation) => purityProblems(implementation));
    case "check-waivers":
      return waiversJob;
    case "test-scenarios":
      return testScenariosJob;
    case "test-inputs":
      return inputsJob(budget);
    case "challenge-scenarios":
      return challengeJob(base);
  }
};

export type Print = (line: string) => void;

const placeOf = (line: string): string => line.replace(/ (?:error|warning): breaks \S+$/u, "");

const grouped = (lines: string[]): string[] => {
  const groups = Map.groupBy(blocksIn(lines), ([first = "", ...rest]) => {
    const isCrash = first.endsWith(implementationReturnsRule.urn);
    return [first.slice(placeOf(first).length), ...(isCrash ? rest.filter((line) => !line.startsWith("  input: ")) : rest)].join("\n");
  });
  return [...groups.values()].flatMap(([block = [], ...others]) => [...block, ...others.map(([first = ""]) => `  also: ${placeOf(first)}`)]);
};

const shown = (found: Found, print: Print): Found => {
  for (const path of found.written) print(`wrote ${path}`);
  for (const line of [...grouped(found.errors), ...grouped(found.warnings), ...found.notes, ...found.unchanged]) print(line);
  return found;
};

const generated = async (set: ContractSet, command: Extract<Command, { out: string }>, budget: number): Promise<Found> => {
  const { kind, out } = command;
  mkdirSync(out, { recursive: true });
  if (kind === "generate-scenario-stubs") return withoutRepeats([await scenarioStubs(set, out, budget)]);
  if (kind === "generate-code") return { ...NOTHING, written: generateCode(set.files, out) };
  const { written, kept: old } = generateImplementationStubs(set.files, out);
  return { ...NOTHING, written, notes: old.map((path) => `kept ${path}, ${KEPT}. check types names each operation that it does not have`) };
};

const counted = (count: number, name: string): string => `${String(count)} ${name}${count === 1 ? "" : "s"}`;

const allUnchanged = ({ domains }: ContractSet, { unchanged }: Found): boolean => unchanged.length > 0 && unchanged.length === domains.filter(({ model }) => needsImplementation(model)).length;

const passedLine = (set: ContractSet, found: Found, base: string): string => {
  const { domains } = set;
  const operations = domains.flatMap(({ model }) => Object.keys(model.operations)).length;
  const scenarios = domains.flatMap(({ features }) => features.flatMap(({ read }) => read.feature?.scenarios ?? [])).length;
  const reason = allUnchanged(set, found) ? `, because the code is the same as in ${base}. To try all of it, add --base with an older commit` : "";
  return `passed: ${[counted(domains.length, "contract"), counted(operations, "operation"), counted(scenarios, "scenario"), counted(found.tried, "change")].join(", ")}${reason}`;
};

const verified = async (set: ContractSet, { strict, base }: Extract<Command, { kind: "verify" }>, print: Print): Promise<Found> => {
  const judging = judgingOf();
  const steps: [string, () => Promise<Found> | Found][] = [["check contract", () => contractFound(set)], ...JUDGES.map((kind): [string, () => Promise<Found>] => [nameOf(kind), () => eachDomain(set, judging, kind, { base })])];
  let all = NOTHING;
  for (const [name, run] of steps) {
    const found = await run();
    const passes = found.errors.length === 0 && (!strict || found.warnings.length === 0);
    all = joined([all, found]);
    shown(passes && allUnchanged(set, found) ? { ...found, unchanged: [] } : found, print);
    if (passes) continue;
    print(`stopped at urn-smith ${name}`);
    return found;
  }
  print(passedLine(set, all, base));
  return NOTHING;
};

const contractStub = ({ out, namespace, domain }: Extract<Command, { kind: "generate-contract-stub" }>): Found => {
  const path = join(out, `${domain}.contract.yaml`);
  const problems = checkContractFiles([{ name: path, text: contractStubText(namespace, domain, "A text") }])[path]!;
  const problem = problems.find((each) => each.path.startsWith("/contract/")) ?? problems[0];
  if (problem !== undefined) return failed(problemLines(`urn:${namespace}:${domain}`, problem));
  mkdirSync(out, { recursive: true });
  if (writeOnce(path, contractStubText(namespace, domain))) return { ...NOTHING, written: [path] };
  return { ...NOTHING, notes: [`kept ${path}, ${KEPT}. To read the types and the rules, write a stub into another folder`] };
};

export const runCommand = async (command: Command, print: Print, budget = INPUT_BUDGET): Promise<Found> => {
  if (command.kind === "generate-contract-stub") return shown(contractStub(command), print);
  const set = readSet(command.paths);
  if (command.kind === "verify") return verified(set, command, print);
  if (command.kind === "check-contract") return shown(contractFound(set), print);
  const stopped = stoppedAtContract(set, command.kind);
  if (stopped.length > 0) return shown(failed(stopped), print);
  if ("out" in command) return shown(await generated(set, command, budget), print);
  return shown(await eachDomain(set, judgingOf(), command.kind, { budget, ...("base" in command ? { base: command.base } : {}) }), print);
};

export const judgeDomains = async (domains: ContractWithFeatures[], limits: Limits = {}, kinds: readonly JudgeKind[] = JUDGES): Promise<Found> => {
  const set: ContractSet = { paths: domains.map(({ contract }) => contract), files: [], unread: { errors: [], warnings: [] }, problems: {}, domains, graded: gradedIn(domains) };
  const judging = judgingOf();
  const parts: Found[] = [];
  for (const kind of kinds) parts.push(await eachDomain(set, judging, kind, limits));
  return joined(parts);
};
