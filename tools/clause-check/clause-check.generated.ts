import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./clause-check.implementation.ts";

/**
 * The number of a line in a file, from 1
 *
 * @intent Finds a place in a file
 * @see urn:urn-smith-tools:clause-check:definition:line
 */
export type Line = rt.Decimal & v.Brand<"urn:urn-smith-tools:clause-check:definition:line">;

/** The number of a line in a file, from 1, before URN Smith checks it */
export type UncheckedLine = rt.Decimal & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:line">>;

/**
 * The number of a line in a file, from 1
 *
 * @intent Finds a place in a file
 * @see urn:urn-smith-tools:clause-check:definition:line
 */
export const LineSchema: v.GenericSchema<unknown, Line> = rt.define<Line>("urn:urn-smith-tools:clause-check:definition:line", rt.decimal(), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }));

/**
 * Names of clauses
 *
 * @intent Lists the clauses that a place names, or that the contracts have
 * @see urn:urn-smith-tools:clause-check:definition:names
 */
export type Names = ReadonlyArray<string> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:names">>;

/** Names of clauses, before URN Smith checks it */
export type UncheckedNames = ReadonlyArray<string> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:names">>;

/**
 * Names of clauses
 *
 * @intent Lists the clauses that a place names, or that the contracts have
 * @see urn:urn-smith-tools:clause-check:definition:names
 */
export const NamesSchema: v.GenericSchema<unknown, Names> = rt.define<Names>("urn:urn-smith-tools:clause-check:definition:names", rt.list(rt.string()));

/**
 * A place in the code that refuses something or reports a problem, with its code and the clauses it names
 *
 * @intent Gives the check one place that needs a clause
 * @see urn:urn-smith-tools:clause-check:definition:site
 */
export type SiteFields = {
  readonly path: string;
  readonly line: Line;
  readonly code: string;
  readonly names: Names;
};

/**
 * A place in the code that refuses something or reports a problem, with its code and the clauses it names
 *
 * @intent Gives the check one place that needs a clause
 * @see urn:urn-smith-tools:clause-check:definition:site
 */
export type Site = SiteFields & rt.Checked<"urn:urn-smith-tools:clause-check:definition:site">;

/** A place in the code that refuses something or reports a problem, with its code and the clauses it names, before URN Smith checks it */
export type UncheckedSite = {
  path: string;
  line: UncheckedLine;
  code: string;
  names: UncheckedNames;
};

/**
 * A place in the code that refuses something or reports a problem, with its code and the clauses it names
 *
 * @intent Gives the check one place that needs a clause
 * @see urn:urn-smith-tools:clause-check:definition:site
 */
export const SiteSchema: v.GenericSchema<unknown, Site> = rt.define<Site>("urn:urn-smith-tools:clause-check:definition:site", rt.object({ path: rt.string(), line: LineSchema, code: rt.string(), names: NamesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "line", "code", "names"] }));

/**
 * Places in the code that refuse something or report a problem
 *
 * @intent Lists each place that needs a clause
 * @see urn:urn-smith-tools:clause-check:definition:sites
 */
export type Sites = ReadonlyArray<Site> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:sites">>;

/** Places in the code that refuse something or report a problem, before URN Smith checks it */
export type UncheckedSites = ReadonlyArray<UncheckedSite> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:sites">>;

/**
 * Places in the code that refuse something or report a problem
 *
 * @intent Lists each place that needs a clause
 * @see urn:urn-smith-tools:clause-check:definition:sites
 */
export const SitesSchema: v.GenericSchema<unknown, Sites> = rt.define<Sites>("urn:urn-smith-tools:clause-check:definition:sites", rt.list(SiteSchema));

/**
 * A folder, and the names that the contracts in it list for a problem
 *
 * @intent Lets the code of a tool name a problem by the short name that its own contract gives it
 * @see urn:urn-smith-tools:clause-check:definition:short-names
 */
export type ShortNamesFields = {
  readonly folder: string;
  readonly names: Names;
};

/**
 * A folder, and the names that the contracts in it list for a problem
 *
 * @intent Lets the code of a tool name a problem by the short name that its own contract gives it
 * @see urn:urn-smith-tools:clause-check:definition:short-names
 */
export type ShortNames = ShortNamesFields & rt.Checked<"urn:urn-smith-tools:clause-check:definition:short-names">;

/** A folder, and the names that the contracts in it list for a problem, before URN Smith checks it */
export type UncheckedShortNames = {
  folder: string;
  names: UncheckedNames;
};

/**
 * A folder, and the names that the contracts in it list for a problem
 *
 * @intent Lets the code of a tool name a problem by the short name that its own contract gives it
 * @see urn:urn-smith-tools:clause-check:definition:short-names
 */
export const ShortNamesSchema: v.GenericSchema<unknown, ShortNames> = rt.define<ShortNames>("urn:urn-smith-tools:clause-check:definition:short-names", rt.object({ folder: rt.string(), names: NamesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folder", "names"] }));

/**
 * Folders with the names that their contracts list for a problem
 *
 * @intent Lists the short names of each tool
 * @see urn:urn-smith-tools:clause-check:definition:short-names-of-folders
 */
export type ShortNamesOfFolders = ReadonlyArray<ShortNames> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:short-names-of-folders">>;

/** Folders with the names that their contracts list for a problem, before URN Smith checks it */
export type UncheckedShortNamesOfFolders = ReadonlyArray<UncheckedShortNames> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:short-names-of-folders">>;

/**
 * Folders with the names that their contracts list for a problem
 *
 * @intent Lists the short names of each tool
 * @see urn:urn-smith-tools:clause-check:definition:short-names-of-folders
 */
export const ShortNamesOfFoldersSchema: v.GenericSchema<unknown, ShortNamesOfFolders> = rt.define<ShortNamesOfFolders>("urn:urn-smith-tools:clause-check:definition:short-names-of-folders", rt.list(ShortNamesSchema));

/**
 * A place of the list, as the path of its file and its code
 *
 * @intent Holds one place that names no clause of a contract yet
 * @see urn:urn-smith-tools:clause-check:definition:listed-place
 */
export type ListedPlaceFields = {
  readonly path: string;
  readonly code: string;
};

/**
 * A place of the list, as the path of its file and its code
 *
 * @intent Holds one place that names no clause of a contract yet
 * @see urn:urn-smith-tools:clause-check:definition:listed-place
 */
export type ListedPlace = ListedPlaceFields & rt.Checked<"urn:urn-smith-tools:clause-check:definition:listed-place">;

/** A place of the list, as the path of its file and its code, before URN Smith checks it */
export type UncheckedListedPlace = {
  path: string;
  code: string;
};

/**
 * A place of the list, as the path of its file and its code
 *
 * @intent Holds one place that names no clause of a contract yet
 * @see urn:urn-smith-tools:clause-check:definition:listed-place
 */
export const ListedPlaceSchema: v.GenericSchema<unknown, ListedPlace> = rt.define<ListedPlace>("urn:urn-smith-tools:clause-check:definition:listed-place", rt.object({ path: rt.string(), code: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "code"] }));

/**
 * The list of the places that name no clause of a contract yet
 *
 * @intent Lets the check guard new code before the old code is clean
 * @see urn:urn-smith-tools:clause-check:definition:listed-places
 */
export type ListedPlaces = ReadonlyArray<ListedPlace> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:listed-places">>;

/** The list of the places that name no clause of a contract yet, before URN Smith checks it */
export type UncheckedListedPlaces = ReadonlyArray<UncheckedListedPlace> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:listed-places">>;

/**
 * The list of the places that name no clause of a contract yet
 *
 * @intent Lets the check guard new code before the old code is clean
 * @see urn:urn-smith-tools:clause-check:definition:listed-places
 */
export const ListedPlacesSchema: v.GenericSchema<unknown, ListedPlaces> = rt.define<ListedPlaces>("urn:urn-smith-tools:clause-check:definition:listed-places", rt.list(ListedPlaceSchema));

/**
 * The places in the code, the URN of each rule and operation of the contracts, the short names of each folder, the list, and the list at the base when the base has one
 *
 * @intent Gives clause-problems all that it compares
 * @see urn:urn-smith-tools:clause-check:definition:clause-facts
 */
export type ClauseFactsFields = {
  readonly sites: Sites;
  readonly clauses: Names;
  readonly "short-names": ShortNamesOfFolders;
  readonly listed: ListedPlaces;
  readonly "listed-before"?: ListedPlaces;
};

/**
 * The places in the code, the URN of each rule and operation of the contracts, the short names of each folder, the list, and the list at the base when the base has one
 *
 * @intent Gives clause-problems all that it compares
 * @see urn:urn-smith-tools:clause-check:definition:clause-facts
 */
export type ClauseFacts = ClauseFactsFields & rt.Checked<"urn:urn-smith-tools:clause-check:definition:clause-facts">;

/** The places in the code, the URN of each rule and operation of the contracts, the short names of each folder, the list, and the list at the base when the base has one, before URN Smith checks it */
export type UncheckedClauseFacts = {
  sites: UncheckedSites;
  clauses: UncheckedNames;
  "short-names": UncheckedShortNamesOfFolders;
  listed: UncheckedListedPlaces;
  "listed-before"?: UncheckedListedPlaces;
};

/**
 * The places in the code, the URN of each rule and operation of the contracts, the short names of each folder, the list, and the list at the base when the base has one
 *
 * @intent Gives clause-problems all that it compares
 * @see urn:urn-smith-tools:clause-check:definition:clause-facts
 */
export const ClauseFactsSchema: v.GenericSchema<unknown, ClauseFacts> = rt.define<ClauseFacts>("urn:urn-smith-tools:clause-check:definition:clause-facts", rt.object({ sites: SitesSchema, clauses: NamesSchema, "short-names": ShortNamesOfFoldersSchema, listed: ListedPlacesSchema, "listed-before": ListedPlacesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["sites", "clauses", "short-names", "listed"] }));

/**
 * The name of a rule of the clause check
 *
 * @intent Names each problem that the clause check reports
 * @see urn:urn-smith-tools:clause-check:definition:rule
 */
export type Rule = string & v.Brand<"urn:urn-smith-tools:clause-check:definition:rule">;

/** The name of a rule of the clause check, before URN Smith checks it */
export type UncheckedRule = string & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:rule">>;

/**
 * The name of a rule of the clause check
 *
 * @intent Names each problem that the clause check reports
 * @see urn:urn-smith-tools:clause-check:definition:rule
 */
export const RuleSchema: v.GenericSchema<unknown, Rule> = rt.define<Rule>("urn:urn-smith-tools:clause-check:definition:rule", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["clause-named", "clause-exists", "list-current", "list-only-shrinks"] }));

/**
 * A rule that a place breaks, the path and the line of the place, and a message with the one change that fixes it
 *
 * @intent Tells the author which place to change, and how
 * @see urn:urn-smith-tools:clause-check:definition:problem
 */
export type ProblemFields = {
  readonly rule: Rule;
  readonly path: string;
  readonly line?: Line;
  readonly message: string;
};

/**
 * A rule that a place breaks, the path and the line of the place, and a message with the one change that fixes it
 *
 * @intent Tells the author which place to change, and how
 * @see urn:urn-smith-tools:clause-check:definition:problem
 */
export type Problem = ProblemFields & rt.Checked<"urn:urn-smith-tools:clause-check:definition:problem">;

/** A rule that a place breaks, the path and the line of the place, and a message with the one change that fixes it, before URN Smith checks it */
export type UncheckedProblem = {
  rule: UncheckedRule;
  path: string;
  line?: UncheckedLine;
  message: string;
};

/**
 * A rule that a place breaks, the path and the line of the place, and a message with the one change that fixes it
 *
 * @intent Tells the author which place to change, and how
 * @see urn:urn-smith-tools:clause-check:definition:problem
 */
export const ProblemSchema: v.GenericSchema<unknown, Problem> = rt.define<Problem>("urn:urn-smith-tools:clause-check:definition:problem", rt.object({ rule: RuleSchema, path: rt.string(), line: LineSchema, message: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["rule", "path", "message"] }));

/**
 * The problems that the clause check found
 *
 * @intent Lists each place that the author must change
 * @see urn:urn-smith-tools:clause-check:definition:problems
 */
export type Problems = ReadonlyArray<Problem> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:problems">>;

/** The problems that the clause check found, before URN Smith checks it */
export type UncheckedProblems = ReadonlyArray<UncheckedProblem> & Partial<v.Brand<"urn:urn-smith-tools:clause-check:definition:problems">>;

/**
 * The problems that the clause check found
 *
 * @intent Lists each place that the author must change
 * @see urn:urn-smith-tools:clause-check:definition:problems
 */
export const ProblemsSchema: v.GenericSchema<unknown, Problems> = rt.define<Problems>("urn:urn-smith-tools:clause-check:definition:problems", rt.list(ProblemSchema));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface ClauseCheckImplementation {
  /**
   * For each place that the list does not have, a clause-exists problem for each name that is not the URN of a clause or a short name of the folder of the place, and a clause-named problem when it names no clause. A list-current problem for each place of the list that names a clause now or is gone, and a list-only-shrinks problem for each place of the list whose code the list at the base does not have as many times
   *
   * @intent Stops a rule that lives only in code, and lets the list only get shorter
   * @see urn:urn-smith-tools:clause-check:operation:clause-problems
   */
  clauseProblems(input: ClauseFactsFields): UncheckedProblems;
}

/**
 * For each place that the list does not have, a clause-exists problem for each name that is not the URN of a clause or a short name of the folder of the place, and a clause-named problem when it names no clause. A list-current problem for each place of the list that names a clause now or is gone, and a list-only-shrinks problem for each place of the list whose code the list at the base does not have as many times
 *
 * @intent Stops a rule that lives only in code, and lets the list only get shorter
 * @see urn:urn-smith-tools:clause-check:operation:clause-problems
 */
export function clauseProblems(input: ClauseFactsFields): Problems {
  input = rt.received(ClauseFactsSchema, input, "urn:urn-smith-tools:clause-check:operation:clause-problems");
  return rt.returned(ProblemsSchema, implementation.clauseProblems(input), "urn:urn-smith-tools:clause-check:operation:clause-problems");
}
