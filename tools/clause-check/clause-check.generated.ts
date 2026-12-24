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
export type Names = string[] & v.Brand<"urn:urn-smith-tools:clause-check:definition:names">;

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
  path: string;
  line: Line;
  code: string;
  names: Names;
};

/**
 * A place in the code that refuses something or reports a problem, with its code and the clauses it names
 *
 * @intent Gives the check one place that needs a clause
 * @see urn:urn-smith-tools:clause-check:definition:site
 */
export type Site = SiteFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:site">;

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
export type Sites = Site[] & v.Brand<"urn:urn-smith-tools:clause-check:definition:sites">;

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
  folder: string;
  names: Names;
};

/**
 * A folder, and the names that the contracts in it list for a problem
 *
 * @intent Lets the code of a tool name a problem by the short name that its own contract gives it
 * @see urn:urn-smith-tools:clause-check:definition:short-names
 */
export type ShortNames = ShortNamesFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:short-names">;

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
export type ShortNamesOfFolders = ShortNames[] & v.Brand<"urn:urn-smith-tools:clause-check:definition:short-names-of-folders">;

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
  path: string;
  code: string;
};

/**
 * A place of the list, as the path of its file and its code
 *
 * @intent Holds one place that names no clause of a contract yet
 * @see urn:urn-smith-tools:clause-check:definition:listed-place
 */
export type ListedPlace = ListedPlaceFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:listed-place">;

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
export type ListedPlaces = ListedPlace[] & v.Brand<"urn:urn-smith-tools:clause-check:definition:listed-places">;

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
  sites: Sites;
  clauses: Names;
  "short-names": ShortNamesOfFolders;
  listed: ListedPlaces;
  "listed-before"?: ListedPlaces;
};

/**
 * The places in the code, the URN of each rule and operation of the contracts, the short names of each folder, the list, and the list at the base when the base has one
 *
 * @intent Gives clause-problems all that it compares
 * @see urn:urn-smith-tools:clause-check:definition:clause-facts
 */
export type ClauseFacts = ClauseFactsFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:clause-facts">;

/**
 * The places in the code, the URN of each rule and operation of the contracts, the short names of each folder, the list, and the list at the base when the base has one
 *
 * @intent Gives clause-problems all that it compares
 * @see urn:urn-smith-tools:clause-check:definition:clause-facts
 */
export const ClauseFactsSchema: v.GenericSchema<unknown, ClauseFacts> = rt.define<ClauseFacts>("urn:urn-smith-tools:clause-check:definition:clause-facts", rt.object({ sites: SitesSchema, clauses: NamesSchema, "short-names": ShortNamesOfFoldersSchema, listed: ListedPlacesSchema, "listed-before": ListedPlacesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["sites", "clauses", "short-names", "listed"] }));

/**
 * A number of decisions
 *
 * @intent Counts the decisions of a file or of a list
 * @see urn:urn-smith-tools:clause-check:definition:count
 */
export type Count = rt.Decimal & v.Brand<"urn:urn-smith-tools:clause-check:definition:count">;

/**
 * A number of decisions
 *
 * @intent Counts the decisions of a file or of a list
 * @see urn:urn-smith-tools:clause-check:definition:count
 */
export const CountSchema: v.GenericSchema<unknown, Count> = rt.define<Count>("urn:urn-smith-tools:clause-check:definition:count", rt.decimal(), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("0") }), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }));

/**
 * A text of at least one character
 *
 * @intent Refuses an empty reason
 * @see urn:urn-smith-tools:clause-check:definition:text
 */
export type Text = string & v.Brand<"urn:urn-smith-tools:clause-check:definition:text">;

/**
 * A text of at least one character
 *
 * @intent Refuses an empty reason
 * @see urn:urn-smith-tools:clause-check:definition:text
 */
export const TextSchema: v.GenericSchema<unknown, Text> = rt.define<Text>("urn:urn-smith-tools:clause-check:definition:text", rt.string(), rt.ruleCheck(core.atLeastCharactersRule, core.atLeastCharactersCheck$, { count: rt.Decimal.of("1") }));

/**
 * A place where the code chooses, with its line and its code
 *
 * @intent Shows the author which choice to move
 * @see urn:urn-smith-tools:clause-check:definition:decision
 */
export type DecisionFields = {
  line: Line;
  code: string;
};

/**
 * A place where the code chooses, with its line and its code
 *
 * @intent Shows the author which choice to move
 * @see urn:urn-smith-tools:clause-check:definition:decision
 */
export type Decision = DecisionFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:decision">;

/**
 * A place where the code chooses, with its line and its code
 *
 * @intent Shows the author which choice to move
 * @see urn:urn-smith-tools:clause-check:definition:decision
 */
export const DecisionSchema: v.GenericSchema<unknown, Decision> = rt.define<Decision>("urn:urn-smith-tools:clause-check:definition:decision", rt.object({ line: LineSchema, code: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line", "code"] }));

/**
 * The decisions of a file, in their order
 *
 * @intent Lists each choice that a file makes
 * @see urn:urn-smith-tools:clause-check:definition:decisions
 */
export type Decisions = Decision[] & v.Brand<"urn:urn-smith-tools:clause-check:definition:decisions">;

/**
 * The decisions of a file, in their order
 *
 * @intent Lists each choice that a file makes
 * @see urn:urn-smith-tools:clause-check:definition:decisions
 */
export const DecisionsSchema: v.GenericSchema<unknown, Decisions> = rt.define<Decisions>("urn:urn-smith-tools:clause-check:definition:decisions", rt.list(DecisionSchema));

/**
 * A file that the mutation gate does not grade, its decisions, and the code of its decisions at the base when the file is there
 *
 * @intent Gives decision-problems one file that must hold no new decision
 * @see urn:urn-smith-tools:clause-check:definition:script
 */
export type ScriptFields = {
  path: string;
  decisions: Decisions;
  before?: Names;
};

/**
 * A file that the mutation gate does not grade, its decisions, and the code of its decisions at the base when the file is there
 *
 * @intent Gives decision-problems one file that must hold no new decision
 * @see urn:urn-smith-tools:clause-check:definition:script
 */
export type Script = ScriptFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:script">;

/**
 * A file that the mutation gate does not grade, its decisions, and the code of its decisions at the base when the file is there
 *
 * @intent Gives decision-problems one file that must hold no new decision
 * @see urn:urn-smith-tools:clause-check:definition:script
 */
export const ScriptSchema: v.GenericSchema<unknown, Script> = rt.define<Script>("urn:urn-smith-tools:clause-check:definition:script", rt.object({ path: rt.string(), decisions: DecisionsSchema, before: NamesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "decisions"] }));

/**
 * The files that the mutation gate does not grade
 *
 * @intent Lists each file that decision-problems checks
 * @see urn:urn-smith-tools:clause-check:definition:scripts
 */
export type Scripts = Script[] & v.Brand<"urn:urn-smith-tools:clause-check:definition:scripts">;

/**
 * The files that the mutation gate does not grade
 *
 * @intent Lists each file that decision-problems checks
 * @see urn:urn-smith-tools:clause-check:definition:scripts
 */
export const ScriptsSchema: v.GenericSchema<unknown, Scripts> = rt.define<Scripts>("urn:urn-smith-tools:clause-check:definition:scripts", rt.list(ScriptSchema));

/**
 * A file and the number of decisions that it can hold
 *
 * @intent Holds one line of the list of decisions
 * @see urn:urn-smith-tools:clause-check:definition:allowance
 */
export type AllowanceFields = {
  path: string;
  count: Count;
};

/**
 * A file and the number of decisions that it can hold
 *
 * @intent Holds one line of the list of decisions
 * @see urn:urn-smith-tools:clause-check:definition:allowance
 */
export type Allowance = AllowanceFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:allowance">;

/**
 * A file and the number of decisions that it can hold
 *
 * @intent Holds one line of the list of decisions
 * @see urn:urn-smith-tools:clause-check:definition:allowance
 */
export const AllowanceSchema: v.GenericSchema<unknown, Allowance> = rt.define<Allowance>("urn:urn-smith-tools:clause-check:definition:allowance", rt.object({ path: rt.string(), count: CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "count"] }));

/**
 * The files that still hold decisions, with the number in each
 *
 * @intent Lets the check guard new code before the old decisions move
 * @see urn:urn-smith-tools:clause-check:definition:allowances
 */
export type Allowances = Allowance[] & v.Brand<"urn:urn-smith-tools:clause-check:definition:allowances">;

/**
 * The files that still hold decisions, with the number in each
 *
 * @intent Lets the check guard new code before the old decisions move
 * @see urn:urn-smith-tools:clause-check:definition:allowances
 */
export const AllowancesSchema: v.GenericSchema<unknown, Allowances> = rt.define<Allowances>("urn:urn-smith-tools:clause-check:definition:allowances", rt.list(AllowanceSchema));

/**
 * A decision that a person let stay in a script, with the reason
 *
 * @intent Holds one exception and why it is there
 * @see urn:urn-smith-tools:clause-check:definition:reviewed-decision
 */
export type ReviewedDecisionFields = {
  path: string;
  code: string;
  reason: Text;
};

/**
 * A decision that a person let stay in a script, with the reason
 *
 * @intent Holds one exception and why it is there
 * @see urn:urn-smith-tools:clause-check:definition:reviewed-decision
 */
export type ReviewedDecision = ReviewedDecisionFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:reviewed-decision">;

/**
 * A decision that a person let stay in a script, with the reason
 *
 * @intent Holds one exception and why it is there
 * @see urn:urn-smith-tools:clause-check:definition:reviewed-decision
 */
export const ReviewedDecisionSchema: v.GenericSchema<unknown, ReviewedDecision> = rt.define<ReviewedDecision>("urn:urn-smith-tools:clause-check:definition:reviewed-decision", rt.object({ path: rt.string(), code: rt.string(), reason: TextSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "code", "reason"] }));

/**
 * The decisions that a person let stay in a script
 *
 * @intent Lists each exception
 * @see urn:urn-smith-tools:clause-check:definition:reviewed-decisions
 */
export type ReviewedDecisions = ReviewedDecision[] & v.Brand<"urn:urn-smith-tools:clause-check:definition:reviewed-decisions">;

/**
 * The decisions that a person let stay in a script
 *
 * @intent Lists each exception
 * @see urn:urn-smith-tools:clause-check:definition:reviewed-decisions
 */
export const ReviewedDecisionsSchema: v.GenericSchema<unknown, ReviewedDecisions> = rt.define<ReviewedDecisions>("urn:urn-smith-tools:clause-check:definition:reviewed-decisions", rt.list(ReviewedDecisionSchema));

/**
 * The files that the mutation gate does not grade, the list of decisions, the reviewed decisions, and the sum of the list at the base when the base has one
 *
 * @intent Gives decision-problems all that it compares
 * @see urn:urn-smith-tools:clause-check:definition:decision-facts
 */
export type DecisionFactsFields = {
  scripts: Scripts;
  allowed: Allowances;
  reviewed: ReviewedDecisions;
  "sum-before"?: Count;
};

/**
 * The files that the mutation gate does not grade, the list of decisions, the reviewed decisions, and the sum of the list at the base when the base has one
 *
 * @intent Gives decision-problems all that it compares
 * @see urn:urn-smith-tools:clause-check:definition:decision-facts
 */
export type DecisionFacts = DecisionFactsFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:decision-facts">;

/**
 * The files that the mutation gate does not grade, the list of decisions, the reviewed decisions, and the sum of the list at the base when the base has one
 *
 * @intent Gives decision-problems all that it compares
 * @see urn:urn-smith-tools:clause-check:definition:decision-facts
 */
export const DecisionFactsSchema: v.GenericSchema<unknown, DecisionFacts> = rt.define<DecisionFacts>("urn:urn-smith-tools:clause-check:definition:decision-facts", rt.object({ scripts: ScriptsSchema, allowed: AllowancesSchema, reviewed: ReviewedDecisionsSchema, "sum-before": CountSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["scripts", "allowed", "reviewed"] }));

/**
 * The name of a rule of the clause check
 *
 * @intent Names each problem that the clause check reports
 * @see urn:urn-smith-tools:clause-check:definition:rule
 */
export type Rule = string & v.Brand<"urn:urn-smith-tools:clause-check:definition:rule">;

/**
 * The name of a rule of the clause check
 *
 * @intent Names each problem that the clause check reports
 * @see urn:urn-smith-tools:clause-check:definition:rule
 */
export const RuleSchema: v.GenericSchema<unknown, Rule> = rt.define<Rule>("urn:urn-smith-tools:clause-check:definition:rule", rt.string(), rt.ruleCheck(core.oneOfChoicesRule, core.oneOfChoicesCheck$, { choices: ["clause-named", "clause-exists", "list-current", "list-only-shrinks", "decision-in-contract", "decisions-current", "decisions-only-shrink", "review-current"] }));

/**
 * A rule that a place breaks, the path and the line of the place, and a message with the one change that fixes it
 *
 * @intent Tells the author which place to change, and how
 * @see urn:urn-smith-tools:clause-check:definition:problem
 */
export type ProblemFields = {
  rule: Rule;
  path: string;
  line?: Line;
  message: string;
};

/**
 * A rule that a place breaks, the path and the line of the place, and a message with the one change that fixes it
 *
 * @intent Tells the author which place to change, and how
 * @see urn:urn-smith-tools:clause-check:definition:problem
 */
export type Problem = ProblemFields & v.Brand<"urn:urn-smith-tools:clause-check:definition:problem">;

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
export type Problems = Problem[] & v.Brand<"urn:urn-smith-tools:clause-check:definition:problems">;

/**
 * The problems that the clause check found
 *
 * @intent Lists each place that the author must change
 * @see urn:urn-smith-tools:clause-check:definition:problems
 */
export const ProblemsSchema: v.GenericSchema<unknown, Problems> = rt.define<Problems>("urn:urn-smith-tools:clause-check:definition:problems", rt.list(ProblemSchema));

export interface ClauseCheckImplementation {
  /**
   * For each place that the list does not have, a clause-exists problem for each name that is not the URN of a clause or a short name of the folder of the place, and a clause-named problem when it names no clause. A list-current problem for each place of the list that names a clause now or is gone, and a list-only-shrinks problem for each place of the list whose code the list at the base does not have as many times
   *
   * @intent Stops a rule that lives only in code, and lets the list only get shorter
   * @see urn:urn-smith-tools:clause-check:operation:clause-problems
   */
  clauseProblems(input: ClauseFactsFields): Problems;
  /**
   * A decision-in-contract problem for each file with more decisions than its line of the list allows, a decisions-current problem for each line of the list that allows more than the file has, a decisions-only-shrink problem when the list allows more than at the base, and a review-current problem for each reviewed decision that is gone. A reviewed decision does not count
   *
   * @intent Keeps new logic in the operations of a contract, where scenarios and the mutation gate test it
   * @see urn:urn-smith-tools:clause-check:operation:decision-problems
   */
  decisionProblems(input: DecisionFactsFields): Problems;
}

/**
 * For each place that the list does not have, a clause-exists problem for each name that is not the URN of a clause or a short name of the folder of the place, and a clause-named problem when it names no clause. A list-current problem for each place of the list that names a clause now or is gone, and a list-only-shrinks problem for each place of the list whose code the list at the base does not have as many times
 *
 * @intent Stops a rule that lives only in code, and lets the list only get shorter
 * @see urn:urn-smith-tools:clause-check:operation:clause-problems
 */
export function clauseProblems(input: ClauseFactsFields): Problems {
  input = rt.frozen(rt.parseOrFail(ClauseFactsSchema, input, "urn:urn-smith-tools:clause-check:operation:clause-problems"));
  return rt.parseOrFail(ProblemsSchema, implementation.clauseProblems(input), "urn:urn-smith-tools:clause-check:operation:clause-problems");
}

/**
 * A decision-in-contract problem for each file with more decisions than its line of the list allows, a decisions-current problem for each line of the list that allows more than the file has, a decisions-only-shrink problem when the list allows more than at the base, and a review-current problem for each reviewed decision that is gone. A reviewed decision does not count
 *
 * @intent Keeps new logic in the operations of a contract, where scenarios and the mutation gate test it
 * @see urn:urn-smith-tools:clause-check:operation:decision-problems
 */
export function decisionProblems(input: DecisionFactsFields): Problems {
  input = rt.frozen(rt.parseOrFail(DecisionFactsSchema, input, "urn:urn-smith-tools:clause-check:operation:decision-problems"));
  return rt.parseOrFail(ProblemsSchema, implementation.decisionProblems(input), "urn:urn-smith-tools:clause-check:operation:decision-problems");
}
