import { mkdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { cachedIn } from "../cached.ts";
import { type Command, nameOf } from "../command.ts";
import { checkContractFiles, type ContractFile, type Problem } from "../contract/check-set.ts";
import { contractStubText } from "../contract/contract-stub.ts";
import { blocksIn, problemLines, problemPlace, ruleLines } from "../contract/problem-lines.ts";
import { earlierCommandPassesRule, generatedFilesCurrentRule, generatedFilesPresentRule, implementationPresentRule, implementationReturnsRule, keptPromiseRule, scenariosPresentRule } from "../contracts/scenario-checking.generated.ts";
import { camel, implementationFileName, partName } from "../emit/typescript/names.ts";
import { type JobCommand, nextCommandOf, type ProjectFact } from "../next-command.ts";
import { operationGaps } from "../scenarios/coverage.ts";
import { type ContractWithFeatures, coverageLines, factsOf, featureProblemLines, waiverProblemLines } from "../scenarios/domains.ts";
import { callsIn, helpersFirst } from "../scenarios/blame.ts";
import { type Outcome, propertyLines, type Run, runOf, scenarioOutcome } from "../scenarios/judge.ts";
import { featuresFolder } from "../scenarios/facts.ts";
import { missingStubs } from "../scenarios/stubs.ts";
import type { Told } from "../scenarios/told.ts";
import { type SideTexts, weakerThan } from "../scenarios/weaker.ts";
import { generateCode, generateImplementationStubs } from "./build.ts";
import { INPUT_BUDGET, timeLimit } from "./clock.ts";
import { contractsIn } from "./contract-files.ts";
import { domainsIn } from "./feature-files.ts";
import { generatedFilesIn } from "./generated-files.ts";
import { type FolderAtBase, folderAtBase } from "./git-base.ts";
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
  const known = new WeakMap<T, V>();
  return (key) => cachedIn(known, key, () => make(key));
};

interface ContractSet {
  paths: readonly string[];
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

const readSet = (paths: readonly string[]): ContractSet => {
  const { files, ...unread } = contractsIn(paths);
  const problems = checkContractFiles(files);
  const domains = domainsIn(files);
  return { paths, files, unread, problems, domains, graded: gradedIn(domains) };
};

const errorsIn = (problems: Problem[]): Problem[] => problems.filter(({ severity }) => severity === "error");

const stopsAt = (kind: JobCommand, fact: ProjectFact, lines: (before: string) => string[]): string[] => {
  const before = nextCommandOf({ command: kind, [fact]: true });
  return before === undefined ? [] : lines(nameOf({ kind: before }));
};

const generateFix = (set: ContractSet, before: string, folder: string): string => `Run urn-smith ${before} --out ${folder} ${set.paths.join(" ")}`;

const folderOf = ({ contract }: ContractWithFeatures): string => dirname(contract);

interface Work {
  set: ContractSet;
  kind: JobCommand;
  domain: ContractWithFeatures;
}

const earlier = (place: string, { set, kind }: Omit<Work, "domain">, fact: ProjectFact, goal: string, found?: string): string[] =>
  stopsAt(kind, fact, (before) => ruleLines(place, earlierCommandPassesRule, { message: `Must pass ${before} before ${goal}`, found, fix: `Run urn-smith ${before} ${set.paths.join(" ")}` }));

const stillWrong = (work: Work, fact: ProjectFact, goal: string, names: string[]): string[] => (names.length === 0 ? [] : earlier(work.domain.contract, work, fact, goal, names.join(", ")));

const TIME_ZONES_NEEDED: Told = { message: "Must hold the data of every time zone, because the contract or its implementation now uses time zones", found: "only UTC" };

const outdated = ({ set, kind, domain }: Work, folder = folderOf(domain)): string[] => {
  const { missing, old, lacksTimeZones } = generatedFilesIn(folder, usedBy(domain).toReversed(), [...domain.byUrn.values(), domain.model]);
  const isMissing = missing.length > 0;
  const told = lacksTimeZones ? TIME_ZONES_NEEDED : old.length < 2 ? {} : { found: `${String(old.length)} old files: ${old.map((path) => basename(path)).join(", ")}` };
  return (isMissing ? missing : old).slice(0, 1).flatMap((path) =>
    stopsAt(kind, "generated-files-old", (before) => ruleLines(path, isMissing ? generatedFilesPresentRule : generatedFilesCurrentRule, { ...(isMissing ? {} : told), fix: generateFix(set, before, folder) })),
  );
};

const unimplemented = ({ set, kind, domain }: Work, models = usedBy(domain), folder = folderOf(domain)): string[] =>
  models
    .filter((model) => needsImplementation(model) && textAt(implementationPathOf(folder, model)) === undefined)
    .flatMap((model) => stopsAt(kind, "implementation-missing", (before) => ruleLines(implementationPathOf(folder, model), implementationPresentRule, { message: "Must have an implementation", fix: generateFix(set, before, folder) })));

const ungraded = ({ set, kind, domain }: Work): string[] =>
  !set.graded.has(domain.contract) || domain.features.length > 0
    ? []
    : stopsAt(kind, "scenarios-missing", (before) => ruleLines(join(folderOf(domain), `${domain.model.contract.domain}.features`), scenariosPresentRule, { fix: generateFix(set, before, folderOf(domain)) }));

const firstOf = (...guards: (() => string[])[]): string[] => {
  for (const guard of guards) {
    const lines = guard();
    if (lines.length > 0) return lines;
  }
  return [];
};

const unlessStopped = async (guards: (() => string[])[], run: () => Promise<Found> | Found): Promise<Found> => {
  const stopped = firstOf(...guards);
  return stopped.length > 0 ? failed(stopped) : run();
};

const unloaded = (domain: ContractWithFeatures): string[] => {
  const [folder, used] = [folderOf(domain), usedBy(domain)];
  return firstOf(
    () => generatedLoadProblem(folder, used),
    () => implementationLoadProblem(folder, used),
  );
};

const unwrittenLines = (domain: ContractWithFeatures, { unwritten }: Run): string[] => {
  const pathOf = (urn: string): string => join(folderOf(domain), implementationFileName(partName(urn).domain));
  return [...new Set([...unwritten].map(pathOf))].flatMap((path) => {
    const urns = [...unwritten].filter((urn) => pathOf(urn) === path);
    return ruleLines(path, implementationPresentRule, { found: `not written: ${urns.join(", ")}`, fix: `Write ${urns.map((urn) => camel(partName(urn).name)).join(", ")} in the implementation` });
  });
};

const judgingOf = (base: string) => {
  const folders = new Map<string, FolderAtBase>();
  const atBase = (folder: string): FolderAtBase => cachedIn(folders, folder, () => folderAtBase(folder, base));
  const valid = kept((domain: ContractWithFeatures) => scenarioOutcome(runOf(standInEngine(folderOf(domain), usedBy(domain)), domain), domain, { callImplementation: false }));
  const engine = kept((domain: ContractWithFeatures) => engineFor(folderOf(domain)));
  const ran = kept(async (domain: ContractWithFeatures) => {
    const run = runOf(engine(domain), domain, true);
    const { refused } = await valid(domain);
    return { ...(await scenarioOutcome(run, domain, { callImplementation: true, skipped: refused })), run };
  });
  return { atBase, valid, engine, ran, implementation: kept(implementationRead), unloaded: kept(unloaded) };
};

type Judging = ReturnType<typeof judgingOf>;

const fileOf = (place: string): string => basename(place.replace(/:\d+$/u, ""));

const invalidFiles = (domain: ContractWithFeatures, { refused }: Outcome): string[] =>
  domain.features.filter(({ path, read }) => read.problems.length > 0 || [...refused].some((place) => place.startsWith(`${path}:`))).map(({ path }) => fileOf(path));

export interface Limits {
  base?: string;
  budget?: number;
}

type Job = (work: Work, judging: Judging, limits: Required<Limits>) => Promise<Found> | Found;

const inRun = (work: Work, judging: Judging): (() => string[])[] => [() => outdated(work), () => unimplemented(work), () => judging.unloaded(work.domain)];

const textOf = (path: string): string => readFileSync(path, "utf8");

const contractsAmong = ({ texts }: FolderAtBase): string[] => [...texts].flatMap(([name, text]) => (name.endsWith(".contract.yaml") ? [text] : []));

const changesJob: Job = ({ set, domain }, { atBase }, { base }) => {
  const { contract, features } = domain;
  const { found, texts } = atBase(folderOf(domain));
  if (!found) return failed(ruleLines(contract, keptPromiseRule, { message: "Must have a base that Git can find", found: base }));
  const then = texts.get(basename(contract));
  if (then === undefined) return NOTHING;
  const folders = [...new Set(set.domains.map(folderOf))];
  const before: SideTexts = {
    contract: then,
    others: folders.flatMap((folder) => contractsAmong(atBase(folder))),
    features: [...texts].flatMap(([name, text]) => (name.startsWith(`${basename(featuresFolder(contract))}/`) ? [text] : [])),
  };
  const after: SideTexts = { contract: textOf(contract), others: set.domains.map((each) => textOf(each.contract)), features: features.map(({ path }) => textOf(path)) };
  const { raised, changes, ...version } = weakerThan(before, after);
  const placeAt = ({ path, line }: (typeof changes)[number]): string => (line === undefined ? contract : problemPlace(contract, { path, line }));
  if (raised) return { ...NOTHING, notes: changes.map((change) => `${placeAt(change)} allowed, because the version went from ${version.before} to ${version.after}: ${change.found}`) };
  return failed(changes.flatMap((change) => ruleLines(placeAt(change), keptPromiseRule, { message: `${change.message}, or have a version higher than ${version.before}`, found: change.found })));
};

const scenariosJob: Job = async (work, { valid }) => {
  const { domain } = work;
  const unread = [...ungraded(work), ...featureProblemLines([domain])];
  if (domain.features.length === 0) return failed(unread);
  const found = await unlessStopped([() => outdated(work), () => generatedLoadProblem(folderOf(domain), usedBy(domain))], async () => failed((await valid(domain)).lines));
  return failed([...unread, ...found.errors]);
};

const coverageJob: Job = (work) =>
  unlessStopped([() => ungraded(work)], () => {
    const unread = work.domain.features.filter(({ read }) => read.problems.length > 0).map(({ path }) => fileOf(path));
    return failed([...stillWrong(work, "scenarios-invalid", "check coverage can count each scenario", unread), ...coverageLines([work.domain])]);
  });

const codeJob =
  (judge: (implementation: ImplementationRead, domain: ContractWithFeatures) => string[]): Job =>
  (work, { implementation }) =>
    unlessStopped([() => outdated(work), () => unimplemented(work, [work.domain.model])], () => failed(judge(implementation(work.domain), work.domain)));

const waiversJob: Job = ({ domain }) => failed(waiverProblemLines(waiversPathOf(domain), readWaivers(waiversPathOf(domain)).malformed));

const testScenariosJob: Job = (work, judging) =>
  unlessStopped([...inRun(work, judging), () => ungraded(work)], async () => {
    const { domain } = work;
    const files = invalidFiles(domain, await judging.valid(domain));
    const { reports, run } = await judging.ran(domain);
    const { path, sources } = judging.implementation(domain);
    return failed([...stillWrong(work, "scenarios-invalid", "test scenarios can run each scenario", files), ...helpersFirst(reports, callsIn(sources.get(resolve(path)) ?? "")), ...unwrittenLines(domain, run)]);
  });

const inputsJob: Job = (work, judging, { budget }) =>
  unlessStopped(inRun(work, judging), async () => {
    const run = runOf(judging.engine(work.domain), work.domain, true);
    const { lines, warnings } = await propertyLines(run, work.domain, () => timeLimit(budget));
    return { ...NOTHING, errors: [...lines, ...unwrittenLines(work.domain, run)], warnings };
  });

const challengeJob: Job = (work, judging, { base }) => {
  const { domain } = work;
  const waiversPath = waiversPathOf(domain);
  const { waivers, malformed } = readWaivers(waiversPath);
  const waiversWrong = (): string[] => stillWrong(work, "waivers-wrong", "challenge scenarios can change the code", malformed.length > 0 ? [basename(waiversPath)] : []);
  return unlessStopped([...inRun(work, judging), () => ungraded(work), waiversWrong], async () => {
    const judged = await judging.valid(domain);
    const { troubled, refused } = await judging.ran(domain);
    const files = invalidFiles(domain, judged);
    const namesIn = (urns: string[]): string[] => Object.values(domain.model.operations).flatMap(({ urn }) => (urns.includes(urn) ? [partName(urn).name] : []));
    const failing = namesIn([...troubled].filter((urn) => !judged.troubled.has(urn)));
    const uncovered = namesIn(operationGaps(factsOf(domain), domain.features).map(({ operation }) => operation)).filter((name) => !files.includes(`${name}.feature`));
    const goal = "challenge scenarios can change each operation";
    const left = [...stillWrong(work, "scenarios-invalid", goal, files), ...stillWrong(work, "scenario-fails", goal, failing), ...stillWrong(work, "part-not-covered", goal, uncovered)];
    const implementation = judging.implementation(domain);
    const { errors, notes, changed, tried } = await challengeOf(domain, { leftOut: new Set([...judged.troubled, ...troubled]), skipped: [...judged.refused, ...refused] }, implementation, waivers, base);
    const unchanged = changed || !needsImplementation(domain.model) ? [] : [`${implementation.path} has no change since ${base}, so challenge scenarios changed no code in it`];
    return { ...NOTHING, errors: [...left, ...errors], notes, unchanged, tried };
  });
};

const JOBS = {
  "check-changes": changesJob,
  "check-scenarios": scenariosJob,
  "check-coverage": coverageJob,
  "check-types": codeJob(typeProblems),
  "check-purity": codeJob(purityProblems),
  "check-waivers": waiversJob,
  "test-scenarios": testScenariosJob,
  "test-inputs": inputsJob,
  "challenge-scenarios": challengeJob,
} satisfies Partial<Record<JobCommand, Job>>;

type JudgeKind = keyof typeof JOBS;

const JUDGES = Object.keys(JOBS) as JudgeKind[];

const contractFound = ({ unread, problems }: ContractSet): Found => {
  const shown = (severity: string): string[] => Object.entries(problems).flatMap(([name, found]) => found.filter((each) => each.severity === severity).flatMap((each) => problemLines(problemPlace(name, each), each)));
  return { ...NOTHING, errors: [...unread.errors, ...shown("error")], warnings: [...unread.warnings, ...shown("warning")] };
};

const stoppedAtContract = (set: ContractSet, kind: JobCommand): string[] => [
  ...set.unread.errors,
  ...Object.entries(set.problems).flatMap(([contract, problems]) => (errorsIn(problems).length === 0 ? [] : earlier(contract, { set, kind }, "contract-broken", `${nameOf({ kind })} can run`))),
];

const KEPT = "because a file that exists is never changed";

const keptStubs = (paths: readonly string[]): string[] => {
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
    const work: Work = { set, kind: "generate-scenario-stubs", domain };
    const guards = [() => outdated(work, out), () => unimplemented(work, used, out), () => generatedLoadProblem(out, used), () => implementationLoadProblem(out, used)];
    parts.push(await unlessStopped(guards, () => ({ ...NOTHING, ...writeStubs(own, used, out, implementationPathOf(out, domain.model), budget) })));
  }
  return joined([...parts, { ...NOTHING, notes: old }]);
};

const FOLDER_RULES = [generatedFilesPresentRule, generatedFilesCurrentRule].map(({ urn }) => `breaks ${urn}`);

const withoutRepeats = (parts: Found[]): Found => {
  const all = joined(parts);
  const keyOf = (block: string[]): string => (FOLDER_RULES.some((rule) => block[0]!.endsWith(rule)) ? block[0]! : block.join("\n"));
  return { ...all, errors: [...new Map(blocksIn(all.errors).toReversed().map((block) => [keyOf(block), block])).values()].toReversed().flat() };
};

const eachDomain = async (set: ContractSet, judging: Judging, kind: JudgeKind, { base = "HEAD", budget = INPUT_BUDGET }: Limits): Promise<Found> => {
  const run = async (domain: ContractWithFeatures): Promise<Found> => JOBS[kind]({ set, kind, domain }, judging, { base, budget });
  if (kind !== "test-inputs") return withoutRepeats(await Promise.all(set.domains.map(run)));
  const parts: Found[] = [];
  for (const domain of set.domains) parts.push(await run(domain));
  return withoutRepeats(parts);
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
  const judging = judgingOf(base);
  const steps: [string, () => Promise<Found> | Found][] = [["check contract", () => contractFound(set)], ...JUDGES.map((kind): [string, () => Promise<Found>] => [nameOf({ kind }), () => eachDomain(set, judging, kind, { base })])];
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
  const base = "base" in command ? command.base : "HEAD";
  return shown(await eachDomain(set, judgingOf(base), command.kind, { base, budget }), print);
};

export const judgeDomains = async (domains: ContractWithFeatures[], limits: Limits = {}, kinds: readonly JudgeKind[] = JUDGES): Promise<Found> => {
  const set: ContractSet = { paths: domains.map(({ contract }) => contract), files: [], unread: { errors: [], warnings: [] }, problems: {}, domains, graded: gradedIn(domains) };
  const judging = judgingOf(limits.base ?? "HEAD");
  const parts: Found[] = [];
  for (const kind of kinds) parts.push(await eachDomain(set, judging, kind, limits));
  return joined(parts);
};
