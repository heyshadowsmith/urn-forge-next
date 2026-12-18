import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.gen.ts";
import { core as hand } from "./pr-summary.core.ts";

/**
 * Texts in their order, such as rules, paths, overrides or reasons
 *
 * @intent Lists the words that the summary shows
 * @see urn:urn-smith-tools:pr-summary:definition:values
 */
export type Values = string[] & v.Brand<"urn:urn-smith-tools:pr-summary:definition:values">;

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

/**
 * The kind of file that a path is, which sets how much its change can hurt
 *
 * @intent Names the nine Surfaces of the risk map, in the order in which they win
 * @see urn:urn-smith-tools:pr-summary:definition:surface
 */
export const SurfaceSchema: v.GenericSchema<unknown, Surface> = rt.define<Surface>("urn:urn-smith-tools:pr-summary:definition:surface", rt.string(), rt.ruleCheck(core.enumRule, core.enumCheck, { choices: ["schema", "contract", "instruction", "config", "deps", "code", "build", "test", "docs"] }));

/**
 * The band of a risk score, from the safest to the most risky
 *
 * @intent Names the four bands that a pull request falls in
 * @see urn:urn-smith-tools:pr-summary:definition:band
 */
export type Band = string & v.Brand<"urn:urn-smith-tools:pr-summary:definition:band">;

/**
 * The band of a risk score, from the safest to the most risky
 *
 * @intent Names the four bands that a pull request falls in
 * @see urn:urn-smith-tools:pr-summary:definition:band
 */
export const BandSchema: v.GenericSchema<unknown, Band> = rt.define<Band>("urn:urn-smith-tools:pr-summary:definition:band", rt.string(), rt.ruleCheck(core.enumRule, core.enumCheck, { choices: ["auto", "review", "elevated", "blocked"] }));

/**
 * What the risk scan decides about a pull request
 *
 * @intent Names the six verdicts, from a broken claim to a safe change
 * @see urn:urn-smith-tools:pr-summary:definition:verdict
 */
export type Verdict = string & v.Brand<"urn:urn-smith-tools:pr-summary:definition:verdict">;

/**
 * What the risk scan decides about a pull request
 *
 * @intent Names the six verdicts, from a broken claim to a safe change
 * @see urn:urn-smith-tools:pr-summary:definition:verdict
 */
export const VerdictSchema: v.GenericSchema<unknown, Verdict> = rt.define<Verdict>("urn:urn-smith-tools:pr-summary:definition:verdict", rt.string(), rt.ruleCheck(core.enumRule, core.enumCheck, { choices: ["invalid", "split", "blocked", "elevated", "review", "auto"] }));

/**
 * One of Severity, Occurrence and Detection, from 1 to 5
 *
 * @intent Holds one factor of the risk score of a file
 * @see urn:urn-smith-tools:pr-summary:definition:score
 */
export type Score = rt.Decimal & v.Brand<"urn:urn-smith-tools:pr-summary:definition:score">;

/**
 * One of Severity, Occurrence and Detection, from 1 to 5
 *
 * @intent Holds one factor of the risk score of a file
 * @see urn:urn-smith-tools:pr-summary:definition:score
 */
export const ScoreSchema: v.GenericSchema<unknown, Score> = rt.define<Score>("urn:urn-smith-tools:pr-summary:definition:score", rt.decimal(), rt.ruleCheck(core.scaleRule, core.scaleCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.minimumRule, core.minimumCheck, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.maximumRule, core.maximumCheck, { bound: rt.Decimal.of("5") }));

/**
 * A count of lines, groups or points of risk
 *
 * @intent Holds a whole number that the summary shows
 * @see urn:urn-smith-tools:pr-summary:definition:count
 */
export type Count = rt.Decimal & v.Brand<"urn:urn-smith-tools:pr-summary:definition:count">;

/**
 * A count of lines, groups or points of risk
 *
 * @intent Holds a whole number that the summary shows
 * @see urn:urn-smith-tools:pr-summary:definition:count
 */
export const CountSchema: v.GenericSchema<unknown, Count> = rt.define<Count>("urn:urn-smith-tools:pr-summary:definition:count", rt.decimal(), rt.ruleCheck(core.scaleRule, core.scaleCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.minimumRule, core.minimumCheck, { bound: rt.Decimal.of("0") }));

/**
 * One scored file of the risk report, with its Surface, scores, reasons and whether its change can be undone
 *
 * @intent Gives the callout what it says about one file
 * @see urn:urn-smith-tools:pr-summary:definition:callout-unit
 */
export type CalloutUnitFields = {
  path: string;
  surface: Surface;
  s: Score;
  o: Score;
  d: Score;
  rpn: Count;
  reversible: boolean;
  reasons: Values;
};

/**
 * One scored file of the risk report, with its Surface, scores, reasons and whether its change can be undone
 *
 * @intent Gives the callout what it says about one file
 * @see urn:urn-smith-tools:pr-summary:definition:callout-unit
 */
export type CalloutUnit = CalloutUnitFields & v.Brand<"urn:urn-smith-tools:pr-summary:definition:callout-unit">;

/**
 * One scored file of the risk report, with its Surface, scores, reasons and whether its change can be undone
 *
 * @intent Gives the callout what it says about one file
 * @see urn:urn-smith-tools:pr-summary:definition:callout-unit
 */
export const CalloutUnitSchema: v.GenericSchema<unknown, CalloutUnit> = rt.define<CalloutUnit>("urn:urn-smith-tools:pr-summary:definition:callout-unit", rt.object({ path: rt.string(), surface: SurfaceSchema, s: ScoreSchema, o: ScoreSchema, d: ScoreSchema, rpn: CountSchema, reversible: rt.boolean(), reasons: ValuesSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["path", "surface", "s", "o", "d", "rpn", "reversible", "reasons"] }));

/**
 * The scored files of the risk report
 *
 * @intent Lists each file that the callout can name
 * @see urn:urn-smith-tools:pr-summary:definition:callout-units
 */
export type CalloutUnits = CalloutUnit[] & v.Brand<"urn:urn-smith-tools:pr-summary:definition:callout-units">;

/**
 * The scored files of the risk report
 *
 * @intent Lists each file that the callout can name
 * @see urn:urn-smith-tools:pr-summary:definition:callout-units
 */
export const CalloutUnitsSchema: v.GenericSchema<unknown, CalloutUnits> = rt.define<CalloutUnits>("urn:urn-smith-tools:pr-summary:definition:callout-units", rt.list(CalloutUnitSchema));

/**
 * The verdict, risk and band of a pull request, its overrides, failed rules, split, atomicity and scored files, and whether it runs in shadow mode or lacks a Rollback
 *
 * @intent Gives the callout what the risk scan found
 * @see urn:urn-smith-tools:pr-summary:definition:risk-facts
 */
export type RiskFactsFields = {
  verdict: Verdict;
  risk: Count;
  band: Band;
  overrides: Values;
  "rollback-missing": boolean;
  shadow: boolean;
  "failed-rules": Values;
  homogeneity: Values;
  "split-groups"?: Count;
  atomicity: Values;
  units: CalloutUnits;
};

/**
 * The verdict, risk and band of a pull request, its overrides, failed rules, split, atomicity and scored files, and whether it runs in shadow mode or lacks a Rollback
 *
 * @intent Gives the callout what the risk scan found
 * @see urn:urn-smith-tools:pr-summary:definition:risk-facts
 */
export type RiskFacts = RiskFactsFields & v.Brand<"urn:urn-smith-tools:pr-summary:definition:risk-facts">;

/**
 * The verdict, risk and band of a pull request, its overrides, failed rules, split, atomicity and scored files, and whether it runs in shadow mode or lacks a Rollback
 *
 * @intent Gives the callout what the risk scan found
 * @see urn:urn-smith-tools:pr-summary:definition:risk-facts
 */
export const RiskFactsSchema: v.GenericSchema<unknown, RiskFacts> = rt.define<RiskFacts>("urn:urn-smith-tools:pr-summary:definition:risk-facts", rt.object({ verdict: VerdictSchema, risk: CountSchema, band: BandSchema, overrides: ValuesSchema, "rollback-missing": rt.boolean(), shadow: rt.boolean(), "failed-rules": ValuesSchema, homogeneity: ValuesSchema, "split-groups": CountSchema, atomicity: ValuesSchema, units: CalloutUnitsSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["verdict", "risk", "band", "overrides", "rollback-missing", "shadow", "failed-rules", "homogeneity", "atomicity", "units"] }));

/**
 * A changed path and the link to its diff in the pull request
 *
 * @intent Lets the summary link a file to its diff
 * @see urn:urn-smith-tools:pr-summary:definition:file-link
 */
export type FileLinkFields = {
  path: string;
  url: string;
};

/**
 * A changed path and the link to its diff in the pull request
 *
 * @intent Lets the summary link a file to its diff
 * @see urn:urn-smith-tools:pr-summary:definition:file-link
 */
export type FileLink = FileLinkFields & v.Brand<"urn:urn-smith-tools:pr-summary:definition:file-link">;

/**
 * A changed path and the link to its diff in the pull request
 *
 * @intent Lets the summary link a file to its diff
 * @see urn:urn-smith-tools:pr-summary:definition:file-link
 */
export const FileLinkSchema: v.GenericSchema<unknown, FileLink> = rt.define<FileLink>("urn:urn-smith-tools:pr-summary:definition:file-link", rt.object({ path: rt.string(), url: rt.string() }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["path", "url"] }));

/**
 * The links to the diff of each changed path
 *
 * @intent Gives the summary a link for each file it names
 * @see urn:urn-smith-tools:pr-summary:definition:file-links
 */
export type FileLinks = FileLink[] & v.Brand<"urn:urn-smith-tools:pr-summary:definition:file-links">;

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
  low: Count;
  high: Count;
};

/**
 * The lowest and highest risk of a band
 *
 * @intent Holds the edges of one band
 * @see urn:urn-smith-tools:pr-summary:definition:band-range
 */
export type BandRange = BandRangeFields & v.Brand<"urn:urn-smith-tools:pr-summary:definition:band-range">;

/**
 * The lowest and highest risk of a band
 *
 * @intent Holds the edges of one band
 * @see urn:urn-smith-tools:pr-summary:definition:band-range
 */
export const BandRangeSchema: v.GenericSchema<unknown, BandRange> = rt.define<BandRange>("urn:urn-smith-tools:pr-summary:definition:band-range", rt.object({ low: CountSchema, high: CountSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["low", "high"] }));

/**
 * The range of each band of the risk map
 *
 * @intent Gives the callout the legend of the bands
 * @see urn:urn-smith-tools:pr-summary:definition:band-ranges
 */
export type BandRangesFields = {
  auto: BandRange;
  review: BandRange;
  elevated: BandRange;
  blocked: BandRange;
};

/**
 * The range of each band of the risk map
 *
 * @intent Gives the callout the legend of the bands
 * @see urn:urn-smith-tools:pr-summary:definition:band-ranges
 */
export type BandRanges = BandRangesFields & v.Brand<"urn:urn-smith-tools:pr-summary:definition:band-ranges">;

/**
 * The range of each band of the risk map
 *
 * @intent Gives the callout the legend of the bands
 * @see urn:urn-smith-tools:pr-summary:definition:band-ranges
 */
export const BandRangesSchema: v.GenericSchema<unknown, BandRanges> = rt.define<BandRanges>("urn:urn-smith-tools:pr-summary:definition:band-ranges", rt.object({ auto: BandRangeSchema, review: BandRangeSchema, elevated: BandRangeSchema, blocked: BandRangeSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["auto", "review", "elevated", "blocked"] }));

/**
 * The risk report of a pull request when the scan ran, its repository, the links to its files and the bands of the risk map
 *
 * @intent Gives risk-callout what it writes
 * @see urn:urn-smith-tools:pr-summary:definition:callout-facts
 */
export type CalloutFactsFields = {
  risk?: RiskFacts;
  repo: string;
  links: FileLinks;
  bands?: BandRanges;
};

/**
 * The risk report of a pull request when the scan ran, its repository, the links to its files and the bands of the risk map
 *
 * @intent Gives risk-callout what it writes
 * @see urn:urn-smith-tools:pr-summary:definition:callout-facts
 */
export type CalloutFacts = CalloutFactsFields & v.Brand<"urn:urn-smith-tools:pr-summary:definition:callout-facts">;

/**
 * The risk report of a pull request when the scan ran, its repository, the links to its files and the bands of the risk map
 *
 * @intent Gives risk-callout what it writes
 * @see urn:urn-smith-tools:pr-summary:definition:callout-facts
 */
export const CalloutFactsSchema: v.GenericSchema<unknown, CalloutFacts> = rt.define<CalloutFacts>("urn:urn-smith-tools:pr-summary:definition:callout-facts", rt.object({ risk: RiskFactsSchema, repo: rt.string(), links: FileLinksSchema, bands: BandRangesSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["repo", "links"] }));

export interface PrSummaryCore {
  /**
   * The callout at the top of a pull request description, with the headline of its verdict, where to look, what is missing, and the fold of its riskiest files
   *
   * @intent Tells a reviewer in plain words how closely to read the pull request
   * @see urn:urn-smith-tools:pr-summary:operation:risk-callout
   */
  riskCallout(input: CalloutFactsFields): string;
}

/**
 * The callout at the top of a pull request description, with the headline of its verdict, where to look, what is missing, and the fold of its riskiest files
 *
 * @intent Tells a reviewer in plain words how closely to read the pull request
 * @see urn:urn-smith-tools:pr-summary:operation:risk-callout
 */
export function riskCallout(input: CalloutFactsFields): string {
  return hand.riskCallout(input);
}
