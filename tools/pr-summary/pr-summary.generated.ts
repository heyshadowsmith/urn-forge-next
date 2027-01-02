import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./pr-summary.implementation.ts";

/**
 * Texts in their order, such as rules, paths, overrides or reasons
 *
 * @intent Lists the words that the summary shows
 * @see urn:urn-smith-tools:pr-summary:definition:values
 */
export type Values = ReadonlyArray<string> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:values">>;

/** Texts in their order, such as rules, paths, overrides or reasons, before URN Smith checks it */
export type UncheckedValues = ReadonlyArray<string> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:values">>;

/**
 * Texts in their order, such as rules, paths, overrides or reasons
 *
 * @intent Lists the words that the summary shows
 * @see urn:urn-smith-tools:pr-summary:definition:values
 */
export const ValuesSchema: v.GenericSchema<unknown, Values> = rt.define<Values>("urn:urn-smith-tools:pr-summary:definition:values", rt.list(rt.string()));

/**
 * The kind of file that a path is, which sets how much its change can hurt
 *
 * @intent Names the nine Surfaces of the risk map, in the order in which they win
 * @see urn:urn-smith-tools:pr-summary:definition:surface
 */
export type Surface = string & v.Brand<"urn:urn-smith-tools:pr-summary:definition:surface">;

/** The kind of file that a path is, which sets how much its change can hurt, before URN Smith checks it */
export type UncheckedSurface = string & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:surface">>;

/**
 * The kind of file that a path is, which sets how much its change can hurt
 *
 * @intent Names the nine Surfaces of the risk map, in the order in which they win
 * @see urn:urn-smith-tools:pr-summary:definition:surface
 */
export const SurfaceSchema: v.GenericSchema<unknown, Surface> = rt.define<Surface>("urn:urn-smith-tools:pr-summary:definition:surface", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"] }));

/**
 * The band of a risk score, from the safest to the most risky
 *
 * @intent Names the four bands that a pull request falls in
 * @see urn:urn-smith-tools:pr-summary:definition:band
 */
export type Band = string & v.Brand<"urn:urn-smith-tools:pr-summary:definition:band">;

/** The band of a risk score, from the safest to the most risky, before URN Smith checks it */
export type UncheckedBand = string & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:band">>;

/**
 * The band of a risk score, from the safest to the most risky
 *
 * @intent Names the four bands that a pull request falls in
 * @see urn:urn-smith-tools:pr-summary:definition:band
 */
export const BandSchema: v.GenericSchema<unknown, Band> = rt.define<Band>("urn:urn-smith-tools:pr-summary:definition:band", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["auto", "review", "elevated", "blocked"] }));

/**
 * What the risk scan decides about a pull request
 *
 * @intent Names the six verdicts, from a broken claim to a safe change
 * @see urn:urn-smith-tools:pr-summary:definition:verdict
 */
export type Verdict = string & v.Brand<"urn:urn-smith-tools:pr-summary:definition:verdict">;

/** What the risk scan decides about a pull request, before URN Smith checks it */
export type UncheckedVerdict = string & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:verdict">>;

/**
 * What the risk scan decides about a pull request
 *
 * @intent Names the six verdicts, from a broken claim to a safe change
 * @see urn:urn-smith-tools:pr-summary:definition:verdict
 */
export const VerdictSchema: v.GenericSchema<unknown, Verdict> = rt.define<Verdict>("urn:urn-smith-tools:pr-summary:definition:verdict", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["invalid", "split", "blocked", "elevated", "review", "auto"] }));

/**
 * One of Severity, Occurrence and Detection, from 1 to 5
 *
 * @intent Holds one factor of the risk score of a file
 * @see urn:urn-smith-tools:pr-summary:definition:score
 */
export type Score = rt.Decimal & v.Brand<"urn:urn-smith-tools:pr-summary:definition:score">;

/** One of Severity, Occurrence and Detection, from 1 to 5, before URN Smith checks it */
export type UncheckedScore = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:score">>;

/**
 * One of Severity, Occurrence and Detection, from 1 to 5
 *
 * @intent Holds one factor of the risk score of a file
 * @see urn:urn-smith-tools:pr-summary:definition:score
 */
export const ScoreSchema: v.GenericSchema<unknown, Score> = rt.define<Score>("urn:urn-smith-tools:pr-summary:definition:score", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.atMostBoundRule, core.atMostBoundCheck$, { bound: rt.Decimal.of("5") }));

/**
 * A count of lines, groups or points of risk
 *
 * @intent Holds a whole number that the summary shows
 * @see urn:urn-smith-tools:pr-summary:definition:count
 */
export type Count = rt.Decimal & v.Brand<"urn:urn-smith-tools:pr-summary:definition:count">;

/** A count of lines, groups or points of risk, before URN Smith checks it */
export type UncheckedCount = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:count">>;

/**
 * A count of lines, groups or points of risk
 *
 * @intent Holds a whole number that the summary shows
 * @see urn:urn-smith-tools:pr-summary:definition:count
 */
export const CountSchema: v.GenericSchema<unknown, Count> = rt.define<Count>("urn:urn-smith-tools:pr-summary:definition:count", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * One scored file of the risk report, with its Surface, its scores, whether its change can be undone, whether it is a lockfile that is scored with its manifest, and the plain words that the risk scan gives for its chance of a bug and the chance that we miss it
 *
 * @intent Gives the callout what it says about one file
 * @see urn:urn-smith-tools:pr-summary:definition:callout-unit
 */
export type CalloutUnitFields = {
  readonly path: string;
  readonly surface: Surface;
  readonly s: Score;
  readonly o: Score;
  readonly d: Score;
  readonly rpn: Count;
  readonly reversible: boolean;
  readonly lockfile: boolean;
  readonly "chance-of-a-bug": string;
  readonly "chance-we-miss-it": string;
};

/**
 * One scored file of the risk report, with its Surface, its scores, whether its change can be undone, whether it is a lockfile that is scored with its manifest, and the plain words that the risk scan gives for its chance of a bug and the chance that we miss it
 *
 * @intent Gives the callout what it says about one file
 * @see urn:urn-smith-tools:pr-summary:definition:callout-unit
 */
export type CalloutUnit = CalloutUnitFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:callout-unit">;

/** One scored file of the risk report, with its Surface, its scores, whether its change can be undone, whether it is a lockfile that is scored with its manifest, and the plain words that the risk scan gives for its chance of a bug and the chance that we miss it, before URN Smith checks it */
export type UncheckedCalloutUnit = {
  path: string;
  surface: UncheckedSurface;
  s: UncheckedScore;
  o: UncheckedScore;
  d: UncheckedScore;
  rpn: UncheckedCount;
  reversible: boolean;
  lockfile: boolean;
  "chance-of-a-bug": string;
  "chance-we-miss-it": string;
};

/**
 * One scored file of the risk report, with its Surface, its scores, whether its change can be undone, whether it is a lockfile that is scored with its manifest, and the plain words that the risk scan gives for its chance of a bug and the chance that we miss it
 *
 * @intent Gives the callout what it says about one file
 * @see urn:urn-smith-tools:pr-summary:definition:callout-unit
 */
export const CalloutUnitSchema: v.GenericSchema<unknown, CalloutUnit> = rt.define<CalloutUnit>("urn:urn-smith-tools:pr-summary:definition:callout-unit", rt.object({ path: rt.string(), surface: SurfaceSchema, s: ScoreSchema, o: ScoreSchema, d: ScoreSchema, rpn: CountSchema, reversible: rt.boolean(), lockfile: rt.boolean(), "chance-of-a-bug": rt.string(), "chance-we-miss-it": rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "surface", "s", "o", "d", "rpn", "reversible", "lockfile", "chance-of-a-bug", "chance-we-miss-it"] }));

/**
 * The scored files of the risk report
 *
 * @intent Lists each file that the callout can name
 * @see urn:urn-smith-tools:pr-summary:definition:callout-units
 */
export type CalloutUnits = ReadonlyArray<CalloutUnit> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:callout-units">>;

/** The scored files of the risk report, before URN Smith checks it */
export type UncheckedCalloutUnits = ReadonlyArray<UncheckedCalloutUnit> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:callout-units">>;

/**
 * The scored files of the risk report
 *
 * @intent Lists each file that the callout can name
 * @see urn:urn-smith-tools:pr-summary:definition:callout-units
 */
export const CalloutUnitsSchema: v.GenericSchema<unknown, CalloutUnits> = rt.define<CalloutUnits>("urn:urn-smith-tools:pr-summary:definition:callout-units", rt.list(CalloutUnitSchema));

/**
 * The verdict, risk and band of a pull request, its overrides, failed rules, split, atomicity and scored files, and whether it runs in shadow mode
 *
 * @intent Gives the callout what the risk scan found
 * @see urn:urn-smith-tools:pr-summary:definition:risk-facts
 */
export type RiskFactsFields = {
  readonly verdict: Verdict;
  readonly risk: Count;
  readonly band: Band;
  readonly overrides: Values;
  readonly shadow: boolean;
  readonly "failed-rules": Values;
  readonly homogeneity: Values;
  readonly "split-groups"?: Count;
  readonly atomicity: Values;
  readonly units: CalloutUnits;
};

/**
 * The verdict, risk and band of a pull request, its overrides, failed rules, split, atomicity and scored files, and whether it runs in shadow mode
 *
 * @intent Gives the callout what the risk scan found
 * @see urn:urn-smith-tools:pr-summary:definition:risk-facts
 */
export type RiskFacts = RiskFactsFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:risk-facts">;

/** The verdict, risk and band of a pull request, its overrides, failed rules, split, atomicity and scored files, and whether it runs in shadow mode, before URN Smith checks it */
export type UncheckedRiskFacts = {
  verdict: UncheckedVerdict;
  risk: UncheckedCount;
  band: UncheckedBand;
  overrides: UncheckedValues;
  shadow: boolean;
  "failed-rules": UncheckedValues;
  homogeneity: UncheckedValues;
  "split-groups"?: UncheckedCount;
  atomicity: UncheckedValues;
  units: UncheckedCalloutUnits;
};

/**
 * The verdict, risk and band of a pull request, its overrides, failed rules, split, atomicity and scored files, and whether it runs in shadow mode
 *
 * @intent Gives the callout what the risk scan found
 * @see urn:urn-smith-tools:pr-summary:definition:risk-facts
 */
export const RiskFactsSchema: v.GenericSchema<unknown, RiskFacts> = rt.define<RiskFacts>("urn:urn-smith-tools:pr-summary:definition:risk-facts", rt.object({ verdict: VerdictSchema, risk: CountSchema, band: BandSchema, overrides: ValuesSchema, shadow: rt.boolean(), "failed-rules": ValuesSchema, homogeneity: ValuesSchema, "split-groups": CountSchema, atomicity: ValuesSchema, units: CalloutUnitsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["verdict", "risk", "band", "overrides", "shadow", "failed-rules", "homogeneity", "atomicity", "units"] }));

/**
 * A changed path and the link to its diff in the pull request
 *
 * @intent Lets the summary link a file to its diff
 * @see urn:urn-smith-tools:pr-summary:definition:file-link
 */
export type FileLinkFields = {
  readonly path: string;
  readonly url: string;
};

/**
 * A changed path and the link to its diff in the pull request
 *
 * @intent Lets the summary link a file to its diff
 * @see urn:urn-smith-tools:pr-summary:definition:file-link
 */
export type FileLink = FileLinkFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:file-link">;

/** A changed path and the link to its diff in the pull request, before URN Smith checks it */
export type UncheckedFileLink = {
  path: string;
  url: string;
};

/**
 * A changed path and the link to its diff in the pull request
 *
 * @intent Lets the summary link a file to its diff
 * @see urn:urn-smith-tools:pr-summary:definition:file-link
 */
export const FileLinkSchema: v.GenericSchema<unknown, FileLink> = rt.define<FileLink>("urn:urn-smith-tools:pr-summary:definition:file-link", rt.object({ path: rt.string(), url: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "url"] }));

/**
 * The links to the diff of each changed path
 *
 * @intent Gives the summary a link for each file it names
 * @see urn:urn-smith-tools:pr-summary:definition:file-links
 */
export type FileLinks = ReadonlyArray<FileLink> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:file-links">>;

/** The links to the diff of each changed path, before URN Smith checks it */
export type UncheckedFileLinks = ReadonlyArray<UncheckedFileLink> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:file-links">>;

/**
 * The links to the diff of each changed path
 *
 * @intent Gives the summary a link for each file it names
 * @see urn:urn-smith-tools:pr-summary:definition:file-links
 */
export const FileLinksSchema: v.GenericSchema<unknown, FileLinks> = rt.define<FileLinks>("urn:urn-smith-tools:pr-summary:definition:file-links", rt.list(FileLinkSchema));

/**
 * The lowest and highest risk of a band
 *
 * @intent Holds the edges of one band
 * @see urn:urn-smith-tools:pr-summary:definition:band-range
 */
export type BandRangeFields = {
  readonly low: Count;
  readonly high: Count;
};

/**
 * The lowest and highest risk of a band
 *
 * @intent Holds the edges of one band
 * @see urn:urn-smith-tools:pr-summary:definition:band-range
 */
export type BandRange = BandRangeFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:band-range">;

/** The lowest and highest risk of a band, before URN Smith checks it */
export type UncheckedBandRange = {
  low: UncheckedCount;
  high: UncheckedCount;
};

/**
 * The lowest and highest risk of a band
 *
 * @intent Holds the edges of one band
 * @see urn:urn-smith-tools:pr-summary:definition:band-range
 */
export const BandRangeSchema: v.GenericSchema<unknown, BandRange> = rt.define<BandRange>("urn:urn-smith-tools:pr-summary:definition:band-range", rt.object({ low: CountSchema, high: CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["low", "high"] }));

/**
 * The range of each band of the risk map
 *
 * @intent Gives the callout the legend of the bands
 * @see urn:urn-smith-tools:pr-summary:definition:band-ranges
 */
export type BandRangesFields = {
  readonly auto: BandRange;
  readonly review: BandRange;
  readonly elevated: BandRange;
  readonly blocked: BandRange;
};

/**
 * The range of each band of the risk map
 *
 * @intent Gives the callout the legend of the bands
 * @see urn:urn-smith-tools:pr-summary:definition:band-ranges
 */
export type BandRanges = BandRangesFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:band-ranges">;

/** The range of each band of the risk map, before URN Smith checks it */
export type UncheckedBandRanges = {
  auto: UncheckedBandRange;
  review: UncheckedBandRange;
  elevated: UncheckedBandRange;
  blocked: UncheckedBandRange;
};

/**
 * The range of each band of the risk map
 *
 * @intent Gives the callout the legend of the bands
 * @see urn:urn-smith-tools:pr-summary:definition:band-ranges
 */
export const BandRangesSchema: v.GenericSchema<unknown, BandRanges> = rt.define<BandRanges>("urn:urn-smith-tools:pr-summary:definition:band-ranges", rt.object({ auto: BandRangeSchema, review: BandRangeSchema, elevated: BandRangeSchema, blocked: BandRangeSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["auto", "review", "elevated", "blocked"] }));

/**
 * The risk report of a pull request when the scan ran, its repository, the links to its files and the bands of the risk map
 *
 * @intent Gives risk-callout what it writes
 * @see urn:urn-smith-tools:pr-summary:definition:callout-facts
 */
export type CalloutFactsFields = {
  readonly risk?: RiskFacts;
  readonly repo: string;
  readonly links: FileLinks;
  readonly bands?: BandRanges;
};

/**
 * The risk report of a pull request when the scan ran, its repository, the links to its files and the bands of the risk map
 *
 * @intent Gives risk-callout what it writes
 * @see urn:urn-smith-tools:pr-summary:definition:callout-facts
 */
export type CalloutFacts = CalloutFactsFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:callout-facts">;

/** The risk report of a pull request when the scan ran, its repository, the links to its files and the bands of the risk map, before URN Smith checks it */
export type UncheckedCalloutFacts = {
  risk?: UncheckedRiskFacts;
  repo: string;
  links: UncheckedFileLinks;
  bands?: UncheckedBandRanges;
};

/**
 * The risk report of a pull request when the scan ran, its repository, the links to its files and the bands of the risk map
 *
 * @intent Gives risk-callout what it writes
 * @see urn:urn-smith-tools:pr-summary:definition:callout-facts
 */
export const CalloutFactsSchema: v.GenericSchema<unknown, CalloutFacts> = rt.define<CalloutFacts>("urn:urn-smith-tools:pr-summary:definition:callout-facts", rt.object({ risk: RiskFactsSchema, repo: rt.string(), links: FileLinksSchema, bands: BandRangesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["repo", "links"] }));

/**
 * One file that a commit changes, its added and deleted lines, its Surface, and whether it is a lockfile
 *
 * @intent Gives the summary the size and kind of one changed file
 * @see urn:urn-smith-tools:pr-summary:definition:file-change
 */
export type FileChangeFields = {
  readonly path: string;
  readonly added: Count;
  readonly deleted: Count;
  readonly surface: Surface;
  readonly lockfile: boolean;
};

/**
 * One file that a commit changes, its added and deleted lines, its Surface, and whether it is a lockfile
 *
 * @intent Gives the summary the size and kind of one changed file
 * @see urn:urn-smith-tools:pr-summary:definition:file-change
 */
export type FileChange = FileChangeFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:file-change">;

/** One file that a commit changes, its added and deleted lines, its Surface, and whether it is a lockfile, before URN Smith checks it */
export type UncheckedFileChange = {
  path: string;
  added: UncheckedCount;
  deleted: UncheckedCount;
  surface: UncheckedSurface;
  lockfile: boolean;
};

/**
 * One file that a commit changes, its added and deleted lines, its Surface, and whether it is a lockfile
 *
 * @intent Gives the summary the size and kind of one changed file
 * @see urn:urn-smith-tools:pr-summary:definition:file-change
 */
export const FileChangeSchema: v.GenericSchema<unknown, FileChange> = rt.define<FileChange>("urn:urn-smith-tools:pr-summary:definition:file-change", rt.object({ path: rt.string(), added: CountSchema, deleted: CountSchema, surface: SurfaceSchema, lockfile: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "added", "deleted", "surface", "lockfile"] }));

/**
 * The files that one commit changes
 *
 * @intent Lists each file of a commit
 * @see urn:urn-smith-tools:pr-summary:definition:file-changes
 */
export type FileChanges = ReadonlyArray<FileChange> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:file-changes">>;

/** The files that one commit changes, before URN Smith checks it */
export type UncheckedFileChanges = ReadonlyArray<UncheckedFileChange> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:file-changes">>;

/**
 * The files that one commit changes
 *
 * @intent Lists each file of a commit
 * @see urn:urn-smith-tools:pr-summary:definition:file-changes
 */
export const FileChangesSchema: v.GenericSchema<unknown, FileChanges> = rt.define<FileChanges>("urn:urn-smith-tools:pr-summary:definition:file-changes", rt.list(FileChangeSchema));

/**
 * One commit of a pull request, its subject, its type, the reason in its body, and the files it changes
 *
 * @intent Gives the summary one item of its list
 * @see urn:urn-smith-tools:pr-summary:definition:summary-commit
 */
export type SummaryCommitFields = {
  readonly subject: string;
  readonly type: string;
  readonly reason: string;
  readonly files: FileChanges;
};

/**
 * One commit of a pull request, its subject, its type, the reason in its body, and the files it changes
 *
 * @intent Gives the summary one item of its list
 * @see urn:urn-smith-tools:pr-summary:definition:summary-commit
 */
export type SummaryCommit = SummaryCommitFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:summary-commit">;

/** One commit of a pull request, its subject, its type, the reason in its body, and the files it changes, before URN Smith checks it */
export type UncheckedSummaryCommit = {
  subject: string;
  type: string;
  reason: string;
  files: UncheckedFileChanges;
};

/**
 * One commit of a pull request, its subject, its type, the reason in its body, and the files it changes
 *
 * @intent Gives the summary one item of its list
 * @see urn:urn-smith-tools:pr-summary:definition:summary-commit
 */
export const SummaryCommitSchema: v.GenericSchema<unknown, SummaryCommit> = rt.define<SummaryCommit>("urn:urn-smith-tools:pr-summary:definition:summary-commit", rt.object({ subject: rt.string(), type: rt.string(), reason: rt.string(), files: FileChangesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["subject", "type", "reason", "files"] }));

/**
 * The commits of a pull request, oldest first
 *
 * @intent Lists each commit that the summary shows
 * @see urn:urn-smith-tools:pr-summary:definition:summary-commits
 */
export type SummaryCommits = ReadonlyArray<SummaryCommit> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:summary-commits">>;

/** The commits of a pull request, oldest first, before URN Smith checks it */
export type UncheckedSummaryCommits = ReadonlyArray<UncheckedSummaryCommit> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:summary-commits">>;

/**
 * The commits of a pull request, oldest first
 *
 * @intent Lists each commit that the summary shows
 * @see urn:urn-smith-tools:pr-summary:definition:summary-commits
 */
export const SummaryCommitsSchema: v.GenericSchema<unknown, SummaryCommits> = rt.define<SummaryCommits>("urn:urn-smith-tools:pr-summary:definition:summary-commits", rt.list(SummaryCommitSchema));

/**
 * The heading of the section for each Surface
 *
 * @intent Names each section of the summary
 * @see urn:urn-smith-tools:pr-summary:definition:surface-names
 */
export type SurfaceNamesFields = {
  readonly schema: string;
  readonly contract: string;
  readonly instruction: string;
  readonly config: string;
  readonly deps: string;
  readonly code: string;
  readonly build: string;
  readonly test: string;
  readonly docs: string;
};

/**
 * The heading of the section for each Surface
 *
 * @intent Names each section of the summary
 * @see urn:urn-smith-tools:pr-summary:definition:surface-names
 */
export type SurfaceNames = SurfaceNamesFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:surface-names">;

/** The heading of the section for each Surface, before URN Smith checks it */
export type UncheckedSurfaceNames = {
  schema: string;
  contract: string;
  instruction: string;
  config: string;
  deps: string;
  code: string;
  build: string;
  test: string;
  docs: string;
};

/**
 * The heading of the section for each Surface
 *
 * @intent Names each section of the summary
 * @see urn:urn-smith-tools:pr-summary:definition:surface-names
 */
export const SurfaceNamesSchema: v.GenericSchema<unknown, SurfaceNames> = rt.define<SurfaceNames>("urn:urn-smith-tools:pr-summary:definition:surface-names", rt.object({ schema: rt.string(), contract: rt.string(), instruction: rt.string(), config: rt.string(), deps: rt.string(), code: rt.string(), build: rt.string(), test: rt.string(), docs: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"] }));

/**
 * The risk callout, the commits, the section names and the links to the files of a pull request
 *
 * @intent Gives pr-summary what it writes
 * @see urn:urn-smith-tools:pr-summary:definition:summary-facts
 */
export type SummaryFactsFields = {
  readonly callout: string;
  readonly commits: SummaryCommits;
  readonly names: SurfaceNames;
  readonly links: FileLinks;
};

/**
 * The risk callout, the commits, the section names and the links to the files of a pull request
 *
 * @intent Gives pr-summary what it writes
 * @see urn:urn-smith-tools:pr-summary:definition:summary-facts
 */
export type SummaryFacts = SummaryFactsFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:summary-facts">;

/** The risk callout, the commits, the section names and the links to the files of a pull request, before URN Smith checks it */
export type UncheckedSummaryFacts = {
  callout: string;
  commits: UncheckedSummaryCommits;
  names: UncheckedSurfaceNames;
  links: UncheckedFileLinks;
};

/**
 * The risk callout, the commits, the section names and the links to the files of a pull request
 *
 * @intent Gives pr-summary what it writes
 * @see urn:urn-smith-tools:pr-summary:definition:summary-facts
 */
export const SummaryFactsSchema: v.GenericSchema<unknown, SummaryFacts> = rt.define<SummaryFacts>("urn:urn-smith-tools:pr-summary:definition:summary-facts", rt.object({ callout: rt.string(), commits: SummaryCommitsSchema, names: SurfaceNamesSchema, links: FileLinksSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["callout", "commits", "names", "links"] }));

/**
 * The Markdown block of a pull request description, and the labels of its commit types and of a missing reason
 *
 * @intent Holds what the summary writes on a pull request
 * @see urn:urn-smith-tools:pr-summary:definition:summary
 */
export type SummaryFields = {
  readonly markdown: string;
  readonly labels: Values;
};

/**
 * The Markdown block of a pull request description, and the labels of its commit types and of a missing reason
 *
 * @intent Holds what the summary writes on a pull request
 * @see urn:urn-smith-tools:pr-summary:definition:summary
 */
export type Summary = SummaryFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:summary">;

/** The Markdown block of a pull request description, and the labels of its commit types and of a missing reason, before URN Smith checks it */
export type UncheckedSummary = {
  markdown: string;
  labels: UncheckedValues;
};

/**
 * The Markdown block of a pull request description, and the labels of its commit types and of a missing reason
 *
 * @intent Holds what the summary writes on a pull request
 * @see urn:urn-smith-tools:pr-summary:definition:summary
 */
export const SummarySchema: v.GenericSchema<unknown, Summary> = rt.define<Summary>("urn:urn-smith-tools:pr-summary:definition:summary", rt.object({ markdown: rt.string(), labels: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["markdown", "labels"] }));

/**
 * The labels that a pull request has and the labels that its summary wants
 *
 * @intent Gives label-plan what it compares
 * @see urn:urn-smith-tools:pr-summary:definition:label-facts
 */
export type LabelFactsFields = {
  readonly current: Values;
  readonly wanted: Values;
};

/**
 * The labels that a pull request has and the labels that its summary wants
 *
 * @intent Gives label-plan what it compares
 * @see urn:urn-smith-tools:pr-summary:definition:label-facts
 */
export type LabelFacts = LabelFactsFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:label-facts">;

/** The labels that a pull request has and the labels that its summary wants, before URN Smith checks it */
export type UncheckedLabelFacts = {
  current: UncheckedValues;
  wanted: UncheckedValues;
};

/**
 * The labels that a pull request has and the labels that its summary wants
 *
 * @intent Gives label-plan what it compares
 * @see urn:urn-smith-tools:pr-summary:definition:label-facts
 */
export const LabelFactsSchema: v.GenericSchema<unknown, LabelFacts> = rt.define<LabelFacts>("urn:urn-smith-tools:pr-summary:definition:label-facts", rt.object({ current: ValuesSchema, wanted: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["current", "wanted"] }));

/**
 * The labels to take off a pull request and the labels to put on it
 *
 * @intent Tells the shell which labels to change
 * @see urn:urn-smith-tools:pr-summary:definition:label-plan
 */
export type LabelPlanFields = {
  readonly remove: Values;
  readonly add: Values;
};

/**
 * The labels to take off a pull request and the labels to put on it
 *
 * @intent Tells the shell which labels to change
 * @see urn:urn-smith-tools:pr-summary:definition:label-plan
 */
export type LabelPlan = LabelPlanFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:label-plan">;

/** The labels to take off a pull request and the labels to put on it, before URN Smith checks it */
export type UncheckedLabelPlan = {
  remove: UncheckedValues;
  add: UncheckedValues;
};

/**
 * The labels to take off a pull request and the labels to put on it
 *
 * @intent Tells the shell which labels to change
 * @see urn:urn-smith-tools:pr-summary:definition:label-plan
 */
export const LabelPlanSchema: v.GenericSchema<unknown, LabelPlan> = rt.define<LabelPlan>("urn:urn-smith-tools:pr-summary:definition:label-plan", rt.object({ remove: ValuesSchema, add: ValuesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["remove", "add"] }));

/**
 * The output of git show with numstat for one commit
 *
 * @intent Holds the text that parse-numstat reads
 * @see urn:urn-smith-tools:pr-summary:definition:numstat-text
 */
export type NumstatTextFields = {
  readonly text: string;
};

/**
 * The output of git show with numstat for one commit
 *
 * @intent Holds the text that parse-numstat reads
 * @see urn:urn-smith-tools:pr-summary:definition:numstat-text
 */
export type NumstatText = NumstatTextFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:numstat-text">;

/** The output of git show with numstat for one commit, before URN Smith checks it */
export type UncheckedNumstatText = {
  text: string;
};

/**
 * The output of git show with numstat for one commit
 *
 * @intent Holds the text that parse-numstat reads
 * @see urn:urn-smith-tools:pr-summary:definition:numstat-text
 */
export const NumstatTextSchema: v.GenericSchema<unknown, NumstatText> = rt.define<NumstatText>("urn:urn-smith-tools:pr-summary:definition:numstat-text", rt.object({ text: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["text"] }));

/**
 * One line of numstat output, with its path and its added and deleted lines
 *
 * @intent Holds the size of one changed file
 * @see urn:urn-smith-tools:pr-summary:definition:numstat-entry
 */
export type NumstatEntryFields = {
  readonly path: string;
  readonly added: Count;
  readonly deleted: Count;
};

/**
 * One line of numstat output, with its path and its added and deleted lines
 *
 * @intent Holds the size of one changed file
 * @see urn:urn-smith-tools:pr-summary:definition:numstat-entry
 */
export type NumstatEntry = NumstatEntryFields & rt.Checked<"urn:urn-smith-tools:pr-summary:definition:numstat-entry">;

/** One line of numstat output, with its path and its added and deleted lines, before URN Smith checks it */
export type UncheckedNumstatEntry = {
  path: string;
  added: UncheckedCount;
  deleted: UncheckedCount;
};

/**
 * One line of numstat output, with its path and its added and deleted lines
 *
 * @intent Holds the size of one changed file
 * @see urn:urn-smith-tools:pr-summary:definition:numstat-entry
 */
export const NumstatEntrySchema: v.GenericSchema<unknown, NumstatEntry> = rt.define<NumstatEntry>("urn:urn-smith-tools:pr-summary:definition:numstat-entry", rt.object({ path: rt.string(), added: CountSchema, deleted: CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "added", "deleted"] }));

/**
 * The lines of numstat output, in their order
 *
 * @intent Lists the size of each file of a commit
 * @see urn:urn-smith-tools:pr-summary:definition:numstat-entries
 */
export type NumstatEntries = ReadonlyArray<NumstatEntry> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:numstat-entries">>;

/** The lines of numstat output, in their order, before URN Smith checks it */
export type UncheckedNumstatEntries = ReadonlyArray<UncheckedNumstatEntry> & Partial<v.Brand<"urn:urn-smith-tools:pr-summary:definition:numstat-entries">>;

/**
 * The lines of numstat output, in their order
 *
 * @intent Lists the size of each file of a commit
 * @see urn:urn-smith-tools:pr-summary:definition:numstat-entries
 */
export const NumstatEntriesSchema: v.GenericSchema<unknown, NumstatEntries> = rt.define<NumstatEntries>("urn:urn-smith-tools:pr-summary:definition:numstat-entries", rt.list(NumstatEntrySchema));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface PrSummaryImplementation {
  /**
   * The callout at the top of a pull request description, with the headline of its verdict, where to look, what is missing, and the fold of its riskiest files
   *
   * @intent Tells a reviewer in plain words how closely to read the pull request
   * @see urn:urn-smith-tools:pr-summary:operation:risk-callout
   */
  riskCallout(input: CalloutFactsFields): string;
  /**
   * The summary block of a pull request, with the risk callout, a pie of its lines by Surface and one section for each Surface of its commits, and its labels
   *
   * @intent Lets a reviewer read the commits of a pull request by what they change
   * @see urn:urn-smith-tools:pr-summary:operation:pr-summary
   */
  prSummary(input: SummaryFactsFields): UncheckedSummary;
  /**
   * The managed labels to take off a pull request and the labels to put on it
   *
   * @intent Changes only the labels that the summary owns
   * @see urn:urn-smith-tools:pr-summary:operation:label-plan
   */
  labelPlan(input: LabelFactsFields): UncheckedLabelPlan;
  /**
   * The path and the added and deleted lines of each file in numstat output, with 0 for a binary file
   *
   * @intent Reads the size of each file of a commit
   * @see urn:urn-smith-tools:pr-summary:operation:parse-numstat
   */
  parseNumstat(input: NumstatTextFields): UncheckedNumstatEntries;
}

/**
 * The callout at the top of a pull request description, with the headline of its verdict, where to look, what is missing, and the fold of its riskiest files
 *
 * @intent Tells a reviewer in plain words how closely to read the pull request
 * @see urn:urn-smith-tools:pr-summary:operation:risk-callout
 */
export function riskCallout(input: CalloutFactsFields): string {
  input = rt.received(CalloutFactsSchema, input, "urn:urn-smith-tools:pr-summary:operation:risk-callout");
  return rt.returned(rt.string(), implementation.riskCallout(input), "urn:urn-smith-tools:pr-summary:operation:risk-callout");
}

/**
 * The summary block of a pull request, with the risk callout, a pie of its lines by Surface and one section for each Surface of its commits, and its labels
 *
 * @intent Lets a reviewer read the commits of a pull request by what they change
 * @see urn:urn-smith-tools:pr-summary:operation:pr-summary
 */
export function prSummary(input: SummaryFactsFields): Summary {
  input = rt.received(SummaryFactsSchema, input, "urn:urn-smith-tools:pr-summary:operation:pr-summary");
  return rt.returned(SummarySchema, implementation.prSummary(input), "urn:urn-smith-tools:pr-summary:operation:pr-summary");
}

/**
 * The managed labels to take off a pull request and the labels to put on it
 *
 * @intent Changes only the labels that the summary owns
 * @see urn:urn-smith-tools:pr-summary:operation:label-plan
 */
export function labelPlan(input: LabelFactsFields): LabelPlan {
  input = rt.received(LabelFactsSchema, input, "urn:urn-smith-tools:pr-summary:operation:label-plan");
  return rt.returned(LabelPlanSchema, implementation.labelPlan(input), "urn:urn-smith-tools:pr-summary:operation:label-plan");
}

/**
 * The path and the added and deleted lines of each file in numstat output, with 0 for a binary file
 *
 * @intent Reads the size of each file of a commit
 * @see urn:urn-smith-tools:pr-summary:operation:parse-numstat
 */
export function parseNumstat(input: NumstatTextFields): NumstatEntries {
  input = rt.received(NumstatTextSchema, input, "urn:urn-smith-tools:pr-summary:operation:parse-numstat");
  return rt.returned(NumstatEntriesSchema, implementation.parseNumstat(input), "urn:urn-smith-tools:pr-summary:operation:parse-numstat");
}
