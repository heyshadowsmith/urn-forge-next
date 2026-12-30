import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.generated.ts";
import { implementation } from "./scenario-checking.implementation.ts";

/**
 * The implementation gives an output that passes the rules of the output
 *
 * @intent Refuses an implementation that breaks the promise of its contract
 * @see urn:urn-smith:scenario-checking:rule:output-keeps-rules
 */
export const outputKeepsRulesRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:output-keeps-rules",
  severity: "error",
  message: ["Must give an output that passes the rules of the output"],
  fix: ["Change the implementation so that the output passes its rules"],
};

/**
 * The folder of a contract holds the files that generate code writes for it
 *
 * @intent Refuses to judge scenarios and code against files that are not there
 * @see urn:urn-smith:scenario-checking:rule:generated-files-present
 */
export const generatedFilesPresentRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:generated-files-present",
  severity: "error",
  message: ["Must have the files that generate code writes beside the contract"],
  fix: ["Run urn-smith generate code with --out set to the folder of the contract"],
};

/**
 * Each file that generate code wrote for a contract is the file that it writes from the contract now, with the time zones when the code uses them
 *
 * @intent Finds a contract that changed after its files, before an old file makes a correct scenario look wrong
 * @see urn:urn-smith:scenario-checking:rule:generated-files-current
 */
export const generatedFilesCurrentRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:generated-files-current",
  severity: "error",
  message: ["Must be the file that generate code writes from the contract now"],
  fix: ["Run urn-smith generate code with --out set to the folder of the contract"],
};

/**
 * Each file that generate code writes for a contract loads
 *
 * @intent Refuses to skip the scenarios in silence when their files are broken
 * @see urn:urn-smith:scenario-checking:rule:generated-files-load
 */
export const generatedFilesLoadRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:generated-files-load",
  severity: "error",
  message: ["Must load, so that the scenarios can run"],
  fix: ["Correct the cause below, then run urn-smith generate code again"],
};

/**
 * The folder of a contract that needs scenarios holds a features folder with at least one feature file
 *
 * @intent Refuses to pass a contract that no scenario grades
 * @see urn:urn-smith:scenario-checking:rule:scenarios-present
 */
export const scenariosPresentRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:scenarios-present",
  severity: "error",
  message: ["Must have a features folder with scenarios beside the contract"],
  fix: ["Run urn-smith generate scenario-stubs with --out set to the folder of the contract"],
};

/**
 * What a command reads passes the commands that come before it, such as check scenarios before test scenarios
 *
 * @intent Names the command to run first, in place of a repeated problem or a part that the command skips in silence
 * @see urn:urn-smith:scenario-checking:rule:earlier-command-passes
 */
export const earlierCommandPassesRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:earlier-command-passes",
  severity: "error",
  message: ["Must pass the earlier commands"],
  fix: ["Run the earlier command, and fix what it finds"],
};

/**
 * The folder of a contract holds its implementation, and the implementation writes each operation that a command runs
 *
 * @intent Refuses to grade an implementation that is not there or not written yet
 * @see urn:urn-smith:scenario-checking:rule:implementation-present
 */
export const implementationPresentRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:implementation-present",
  severity: "error",
  message: ["Must have an implementation that writes each operation"],
  fix: ["Write each operation that is not written yet, or run urn-smith generate implementation-stub to write the stub of the implementation"],
};

/**
 * The implementation gives an output for each scenario and does not throw
 *
 * @intent Shows the scenario at which the implementation stops
 * @see urn:urn-smith:scenario-checking:rule:implementation-returns
 */
export const implementationReturnsRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:implementation-returns",
  severity: "error",
  message: ["Must give an output, not throw"],
  fix: ["Write the operation in the implementation, or fix the error that it throws"],
};

/**
 * The implementation gives the same output for the same input, also when it is called again
 *
 * @intent Refuses an implementation that keeps a value from one call to the next
 * @see urn:urn-smith:scenario-checking:rule:same-output
 */
export const sameOutputRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:same-output",
  severity: "error",
  message: ["Must give the same output each time for the same input"],
  fix: ["Keep no value between calls, and put a value that the next call needs in the output"],
};

/**
 * The implementation changes a state only as a lifecycle of the contract lists, and a scenario expects only such a change
 *
 * @intent Refuses an implementation or a scenario that changes a state in a way that the contract does not allow
 * @see urn:urn-smith:scenario-checking:rule:listed-transition
 */
export const listedTransitionRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:listed-transition",
  severity: "error",
  message: ["Must make only a transition that the lifecycle lists"],
  fix: ["Change the implementation so that it refuses the state or gives one that the lifecycle lists"],
};

/**
 * Each number in a doc string of a feature file is a plain decimal, so that a command reads it exactly
 *
 * @intent Refuses a number that a command would read as a binary float, which can lose digits
 * @see urn:urn-smith:scenario-checking:rule:plain-number
 */
export const plainNumberRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:plain-number",
  severity: "error",
  message: ["Must write each number as digits, such as 1000"],
  fix: ["Write the number as digits with an optional minus and fraction"],
};

/**
 * The implementation gives an output that passes its rules for each generated input
 *
 * @intent Finds a wrong implementation that the scenarios miss
 * @see urn:urn-smith:scenario-checking:rule:generated-inputs-pass
 */
export const generatedInputsPassRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:generated-inputs-pass",
  severity: "error",
  message: ["Must give an output that passes its rules, and not throw, for each generated input"],
  fix: ["When the input below makes no sense, add a rule to the contract that refuses it. Otherwise add a scenario for it and fix the implementation"],
};

/**
 * The implementation runs on enough different inputs, unless the input type has only a few
 *
 * @intent Shows an operation that the generated inputs hardly test, because its rules refuse most of them
 * @see urn:urn-smith:scenario-checking:rule:enough-generated-inputs
 */
export const enoughGeneratedInputsRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:enough-generated-inputs",
  severity: "warning",
  message: ["Must run on at least 20 different inputs"],
  fix: ["Add scenarios with different inputs, because the generator changes them into more inputs"],
};

/**
 * The generator makes the inputs of each operation within its time budget, and the operation answers them within another
 *
 * @intent Shows an operation whose inputs or answers take too long, in place of a command that stalls
 * @see urn:urn-smith:scenario-checking:rule:inputs-in-time
 */
export const inputsInTimeRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:inputs-in-time",
  severity: "error",
  message: ["Must have an input type whose values can be made within the time budget"],
  fix: ["Make the counts or the pattern of the input type smaller"],
};

/**
 * The implementation and each relative module that it imports use only the pure subset of its language
 *
 * @intent Refuses an implementation that can read the clock, randomness, files or the network, reach Function, or keep state between calls
 * @see urn:urn-smith:scenario-checking:rule:pure-implementation
 */
export const pureImplementationRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:pure-implementation",
  severity: "error",
  message: ["Must use only the pure subset: no other import, no impure global, no inexact Math, no computed text key, no at(index), no constructor, no state"],
  fix: ["Import only the generated files and runtime, read a computed key with valueOf and an item with list[index], take the clock or randomness as input, and keep no value between calls"],
};

/**
 * The implementation and each relative module that it imports fit the types that generate code writes from the contract
 *
 * @intent Finds a wrong type at its line, before any scenario runs
 * @see urn:urn-smith:scenario-checking:rule:implementation-fits-types
 */
export const implementationFitsTypesRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:implementation-fits-types",
  severity: "error",
  message: ["Must fit the types that generate code writes from the contract"],
  fix: ["Change this line so that the value has the type that it needs"],
};

/**
 * The implementation and each relative module that it imports force no type, with no cast, no any, no comment that hides a type problem and no function that promises a type
 *
 * @intent Keeps each type mistake in sight, because a forced type hides it
 * @see urn:urn-smith:scenario-checking:rule:unforced-types
 */
export const unforcedTypesRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:unforced-types",
  severity: "error",
  message: ["Must not force a type, because then nothing finds a value that does not fit"],
  fix: ["Write the plain value without the cast, and run check types again. When the value has another type, it gives the call that checks the value"],
};

/**
 * The doc string of each step is a value of the type that its step needs, and keeps the rules of that type and of the operation
 *
 * @intent Refuses a scenario whose input or expected value the contract does not allow
 * @see urn:urn-smith:scenario-checking:rule:step-value-fits-type
 */
export const stepValueFitsTypeRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:step-value-fits-type",
  severity: "error",
  message: ["Must be a value of the type that the step needs"],
  fix: ["Change the doc string to a value of that type, or name the output that the operation gives for the input"],
};

/**
 * The implementation gives the output and the value that each scenario expects
 *
 * @intent Grades the implementation on each case of its operation
 * @see urn:urn-smith:scenario-checking:rule:passing-scenario
 */
export const passingScenarioRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:passing-scenario",
  severity: "error",
  message: ["Must give the output and the value that the scenario expects"],
  fix: ["Change the implementation so that it gives what the scenario expects"],
};

/**
 * Each feature file has a scenario, and each scenario has one When step and one Then step that fits it. Each step has the doc string that its kind needs
 *
 * @intent Refuses a scenario that cannot run or that expects what its When step cannot give
 * @see urn:urn-smith:scenario-checking:rule:scenario-shape
 */
export const scenarioShapeRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:scenario-shape",
  severity: "error",
  message: ["Must give a run its input, a check its value and an output its value if it has one, and follow a check only with a refused value"],
  fix: ["Add the colon and the doc string, or remove both for an output with no value, or change the Then step to one that fits the When step"],
};

/**
 * Each small change to a changed part of the implementation makes a scenario fail, or has a waiver. A change that gives the same answer for every value is left out, and so is one that shows only with two equal items in one order of a sort. A part is an operation or a helper, and it is changed when it is different from its copy at the base commit
 *
 * @intent Refuses scenarios that pass on a wrong implementation
 * @see urn:urn-smith:scenario-checking:rule:killed-mutant
 */
export const killedMutantRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:killed-mutant",
  severity: "error",
  message: ["Must make a scenario fail when this line of the implementation changes"],
  fix: ["Add a scenario that the changed line gives a wrong answer to"],
};

/**
 * Each entry of a waivers file names one change and gives a reason
 *
 * @intent Refuses a waiver that a reviewer cannot judge
 * @see urn:urn-smith:scenario-checking:rule:well-formed-waiver
 */
export const wellFormedWaiverRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:well-formed-waiver",
  severity: "error",
  message: ["Must be a list in which each waiver has a function, from, to, occurrence and reason, with file as the only other key"],
  fix: ["Write each of these keys once with a value that is not empty, and write a whole number from 1 as the occurrence"],
};

/**
 * Each waiver names a change to the implementation that no scenario catches
 *
 * @intent Refuses a waiver that outlives its reason
 * @see urn:urn-smith:scenario-checking:rule:needed-waiver
 */
export const neededWaiverRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:needed-waiver",
  severity: "error",
  message: ["Must name one change to the implementation that no scenario catches and no other waiver names"],
  fix: ["Remove the waiver when a scenario catches the change, or correct its function, file, from, to or occurrence"],
};

/**
 * Each operation that a guard names has a filled scenario that gives true and one that gives false
 *
 * @intent Makes each condition show an input on both sides of its answer
 * @see urn:urn-smith:scenario-checking:rule:covered-condition
 */
export const coveredConditionRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:covered-condition",
  severity: "error",
  message: ["Must have a filled scenario that expects true and one that expects false"],
  fix: ["Add a scenario for the missing answer to the feature file of the operation"],
};

/**
 * Each output, with or without a value, of each operation has a filled scenario. A condition, the check of a rule or an output of a transition needs none, because covered-condition, covered-rule or covered-transition asks for its scenarios
 *
 * @intent Makes each output show an input that gives it, and its value if it has one, in a scenario
 * @see urn:urn-smith:scenario-checking:rule:covered-output
 */
export const coveredOutputRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:covered-output",
  severity: "error",
  message: ["Must have a filled scenario that expects the output"],
  fix: ["Add a scenario that expects the output to the feature file of the operation"],
};

/**
 * Each operation in the transitions of a lifecycle has a filled scenario for each of its from states, which expects the output that gives the subject
 *
 * @intent Makes each change of state that a lifecycle lists show an input that makes it, so that an implementation that refuses it fails
 * @see urn:urn-smith:scenario-checking:rule:covered-transition
 */
export const coveredTransitionRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:covered-transition",
  severity: "error",
  message: ["Must have a filled scenario for each state that the operation leads from"],
  fix: ["Add a scenario that starts in the missing state to the feature file of the operation"],
};

/**
 * Each state in a to list of a lifecycle, and each initial state that an operation can start a value in, has a filled scenario that gives it
 *
 * @intent Names a state that a contract lists and that no scenario gives, because often no operation gives it
 * @see urn:urn-smith:scenario-checking:rule:covered-state
 */
export const coveredStateRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:covered-state",
  severity: "error",
  message: ["Must have a filled scenario that gives each listed state"],
  fix: ["Add a scenario that gives the state, or remove the state from this list when no operation gives it"],
};

/**
 * Each least and each most number that a definition of the contract allows, and that the input of an operation can have, is in the input of a filled scenario
 *
 * @intent Makes a change to a limit of the contract fail until the implementation has the new limit
 * @see urn:urn-smith:scenario-checking:rule:covered-bound
 */
export const coveredBoundRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:covered-bound",
  severity: "error",
  message: ["Must have a filled scenario whose input has the number at each limit of the contract"],
  fix: ["Add a scenario of an operation that takes this number, with the number at this limit"],
};

/**
 * Each rule of the contract has a filled scenario that it refuses, or one in which its check gives false
 *
 * @intent Makes each rule show a value or an input that breaks it
 * @see urn:urn-smith:scenario-checking:rule:covered-rule
 */
export const coveredRuleRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:covered-rule",
  severity: "error",
  message: ["Must have a filled scenario that the rule refuses"],
  fix: ["Add a scenario with a value or an input that the rule refuses, or one in which its check gives false"],
};

/**
 * The doc string of each When step is not empty
 *
 * @intent Makes the agent fill each input hole that the generator left
 * @see urn:urn-smith:scenario-checking:rule:filled-input
 */
export const filledInputRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:filled-input",
  severity: "error",
  message: ["Must have an input or a value, not an empty doc string"],
  fix: ["Write the input or the value as YAML in the doc string"],
};

/**
 * The doc string of each output step is not empty
 *
 * @intent Makes the agent fill each expected value hole that generate scenario-stubs left
 * @see urn:urn-smith:scenario-checking:rule:filled-scenario
 */
export const filledScenarioRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:filled-scenario",
  severity: "error",
  message: ["Must have an expected value, not an empty doc string"],
  fix: ["Write the value that the contract says the operation gives, as YAML in the doc string"],
};

/**
 * The first line is a Feature line, and each step is one of the eight steps and names a part of the domain or of a contract it uses. The steps are: When I run "<operation URN>" with: | When I check a "<definition URN>" with: | Then the output is "<output>": | Then the output is "<output>" | Then the input is refused by "<rule URN>" | Then the value is refused by "<rule URN>" | Then the run fails | Then the run fails with the reason "<reason>"
 *
 * @intent Refuses a step that no command can run
 * @see urn:urn-smith:scenario-checking:rule:known-step
 */
export const knownStepRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:known-step",
  severity: "error",
  message: ["Must be one of the eight steps and name a known part by its URN"],
  fix: ["Write the step as one of the eight steps, with the full URN of a known part"],
};

/**
 * One line of text that is not blank
 *
 * @intent Holds the name of a feature, the title of a scenario, the name of an output or the reason of a refusal
 * @see urn:urn-smith:scenario-checking:definition:text
 */
export type Text = string & v.Brand<"urn:urn-smith:scenario-checking:definition:text">;

/** One line of text that is not blank, before URN Smith checks it */
export type UncheckedText = string & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:text">>;

/**
 * One line of text that is not blank
 *
 * @intent Holds the name of a feature, the title of a scenario, the name of an output or the reason of a refusal
 * @see urn:urn-smith:scenario-checking:definition:text
 */
export const TextSchema: v.GenericSchema<unknown, Text> = rt.define<Text>("urn:urn-smith:scenario-checking:definition:text", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "[^\\n\\r]*[^ \\t\\n\\r][^\\n\\r]*" }));

/**
 * The URN of an operation, a definition or a rule, such as urn:acme:grading:operation:double
 *
 * @intent Names each part that a step uses by its full URN
 * @see urn:urn-smith:scenario-checking:definition:part-urn
 */
export type PartUrn = string & v.Brand<"urn:urn-smith:scenario-checking:definition:part-urn">;

/** The URN of an operation, a definition or a rule, such as urn:acme:grading:operation:double, before URN Smith checks it */
export type UncheckedPartUrn = string & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:part-urn">>;

/**
 * The URN of an operation, a definition or a rule, such as urn:acme:grading:operation:double
 *
 * @intent Names each part that a step uses by its full URN
 * @see urn:urn-smith:scenario-checking:definition:part-urn
 */
export const PartUrnSchema: v.GenericSchema<unknown, PartUrn> = rt.define<PartUrn>("urn:urn-smith:scenario-checking:definition:part-urn", rt.string(), rt.ruleCheck(core.matchesPatternRule, core.matchesPatternCheck$, { pattern: "urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

/**
 * The number of a line of a feature file, from 1
 *
 * @intent Gives each problem of a step or a scenario its place
 * @see urn:urn-smith:scenario-checking:definition:line-number
 */
export type LineNumber = rt.Decimal & v.Brand<"urn:urn-smith:scenario-checking:definition:line-number">;

/** The number of a line of a feature file, from 1, before URN Smith checks it */
export type UncheckedLineNumber = rt.Decimal & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:line-number">>;

/**
 * The number of a line of a feature file, from 1
 *
 * @intent Gives each problem of a step or a scenario its place
 * @see urn:urn-smith:scenario-checking:definition:line-number
 */
export const LineNumberSchema: v.GenericSchema<unknown, LineNumber> = rt.define<LineNumber>("urn:urn-smith:scenario-checking:definition:line-number", rt.decimal(), rt.ruleCheck(core.atMostFractionDigitsRule, core.atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.atLeastBoundRule, core.atLeastBoundCheck$, { bound: rt.Decimal.of("1") }));

/**
 * The YAML text between the two lines of three quotes after a step, which is empty when it is a hole
 *
 * @intent Holds the input, the value or the expected output of a step
 * @see urn:urn-smith:scenario-checking:definition:doc-string
 */
export type DocString = string & v.Brand<"urn:urn-smith:scenario-checking:definition:doc-string">;

/** The YAML text between the two lines of three quotes after a step, which is empty when it is a hole, before URN Smith checks it */
export type UncheckedDocString = string & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:doc-string">>;

/**
 * The YAML text between the two lines of three quotes after a step, which is empty when it is a hole
 *
 * @intent Holds the input, the value or the expected output of a step
 * @see urn:urn-smith:scenario-checking:definition:doc-string
 */
export const DocStringSchema: v.GenericSchema<unknown, DocString> = rt.define<DocString>("urn:urn-smith:scenario-checking:definition:doc-string", rt.string());

/**
 * A When step that runs an operation: its line, the operation and the input
 *
 * @intent Gives an operation one input to run on
 * @see urn:urn-smith:scenario-checking:definition:run-step
 */
export type RunStepFields = {
  line: LineNumber;
  operation: PartUrn;
  input?: DocString;
};

/**
 * A When step that runs an operation: its line, the operation and the input
 *
 * @intent Gives an operation one input to run on
 * @see urn:urn-smith:scenario-checking:definition:run-step
 */
export type RunStep = RunStepFields & v.Brand<"urn:urn-smith:scenario-checking:definition:run-step">;

/** A When step that runs an operation: its line, the operation and the input, before URN Smith checks it */
export type UncheckedRunStep = {
  line: UncheckedLineNumber;
  operation: UncheckedPartUrn;
  input?: UncheckedDocString;
};

/**
 * A When step that runs an operation: its line, the operation and the input
 *
 * @intent Gives an operation one input to run on
 * @see urn:urn-smith:scenario-checking:definition:run-step
 */
export const RunStepSchema: v.GenericSchema<unknown, RunStep> = rt.define<RunStep>("urn:urn-smith:scenario-checking:definition:run-step", rt.object({ line: LineNumberSchema, operation: PartUrnSchema, input: DocStringSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line", "operation"] }));

/**
 * A When step that checks a value: its line, the definition and the value
 *
 * @intent Gives a definition one value to check
 * @see urn:urn-smith:scenario-checking:definition:check-step
 */
export type CheckStepFields = {
  line: LineNumber;
  definition: PartUrn;
  value?: DocString;
};

/**
 * A When step that checks a value: its line, the definition and the value
 *
 * @intent Gives a definition one value to check
 * @see urn:urn-smith:scenario-checking:definition:check-step
 */
export type CheckStep = CheckStepFields & v.Brand<"urn:urn-smith:scenario-checking:definition:check-step">;

/** A When step that checks a value: its line, the definition and the value, before URN Smith checks it */
export type UncheckedCheckStep = {
  line: UncheckedLineNumber;
  definition: UncheckedPartUrn;
  value?: UncheckedDocString;
};

/**
 * A When step that checks a value: its line, the definition and the value
 *
 * @intent Gives a definition one value to check
 * @see urn:urn-smith:scenario-checking:definition:check-step
 */
export const CheckStepSchema: v.GenericSchema<unknown, CheckStep> = rt.define<CheckStep>("urn:urn-smith:scenario-checking:definition:check-step", rt.object({ line: LineNumberSchema, definition: PartUrnSchema, value: DocStringSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line", "definition"] }));

/**
 * The When step of a scenario, which runs an operation or checks a value
 *
 * @intent Says what a scenario does
 * @see urn:urn-smith:scenario-checking:definition:when-step
 */
export type WhenStep = (({ kind: "run" } & RunStep) | ({ kind: "check" } & CheckStep)) & v.Brand<"urn:urn-smith:scenario-checking:definition:when-step">;

/** The When step of a scenario, which runs an operation or checks a value, before URN Smith checks it */
export type UncheckedWhenStep = (({ kind: "run" } & UncheckedRunStep) | ({ kind: "check" } & UncheckedCheckStep));

/**
 * The When step of a scenario, which runs an operation or checks a value
 *
 * @intent Says what a scenario does
 * @see urn:urn-smith:scenario-checking:definition:when-step
 */
export const WhenStepSchema: v.GenericSchema<unknown, WhenStep> = rt.define<WhenStep>("urn:urn-smith:scenario-checking:definition:when-step", rt.unionByTag("kind", { run: RunStepSchema, check: CheckStepSchema }));

/**
 * A Then step that expects an output with a value: its line, the name of the output and its value
 *
 * @intent Says which output an operation gives, and its value
 * @see urn:urn-smith:scenario-checking:definition:output-step
 */
export type OutputStepFields = {
  line: LineNumber;
  output: Text;
  expected?: DocString;
};

/**
 * A Then step that expects an output with a value: its line, the name of the output and its value
 *
 * @intent Says which output an operation gives, and its value
 * @see urn:urn-smith:scenario-checking:definition:output-step
 */
export type OutputStep = OutputStepFields & v.Brand<"urn:urn-smith:scenario-checking:definition:output-step">;

/** A Then step that expects an output with a value: its line, the name of the output and its value, before URN Smith checks it */
export type UncheckedOutputStep = {
  line: UncheckedLineNumber;
  output: UncheckedText;
  expected?: UncheckedDocString;
};

/**
 * A Then step that expects an output with a value: its line, the name of the output and its value
 *
 * @intent Says which output an operation gives, and its value
 * @see urn:urn-smith:scenario-checking:definition:output-step
 */
export const OutputStepSchema: v.GenericSchema<unknown, OutputStep> = rt.define<OutputStep>("urn:urn-smith:scenario-checking:definition:output-step", rt.object({ line: LineNumberSchema, output: TextSchema, expected: DocStringSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line", "output"] }));

/**
 * A Then step that expects an output with no value: its line and the name of the output
 *
 * @intent Says which output an operation gives when the output holds no value
 * @see urn:urn-smith:scenario-checking:definition:no-value-step
 */
export type NoValueStepFields = {
  line: LineNumber;
  output: Text;
};

/**
 * A Then step that expects an output with no value: its line and the name of the output
 *
 * @intent Says which output an operation gives when the output holds no value
 * @see urn:urn-smith:scenario-checking:definition:no-value-step
 */
export type NoValueStep = NoValueStepFields & v.Brand<"urn:urn-smith:scenario-checking:definition:no-value-step">;

/** A Then step that expects an output with no value: its line and the name of the output, before URN Smith checks it */
export type UncheckedNoValueStep = {
  line: UncheckedLineNumber;
  output: UncheckedText;
};

/**
 * A Then step that expects an output with no value: its line and the name of the output
 *
 * @intent Says which output an operation gives when the output holds no value
 * @see urn:urn-smith:scenario-checking:definition:no-value-step
 */
export const NoValueStepSchema: v.GenericSchema<unknown, NoValueStep> = rt.define<NoValueStep>("urn:urn-smith:scenario-checking:definition:no-value-step", rt.object({ line: LineNumberSchema, output: TextSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line", "output"] }));

/**
 * A Then step that expects a refusal: its line and the rule that refuses
 *
 * @intent Says which rule refuses the input or the value
 * @see urn:urn-smith:scenario-checking:definition:refused-step
 */
export type RefusedStepFields = {
  line: LineNumber;
  rule: PartUrn;
};

/**
 * A Then step that expects a refusal: its line and the rule that refuses
 *
 * @intent Says which rule refuses the input or the value
 * @see urn:urn-smith:scenario-checking:definition:refused-step
 */
export type RefusedStep = RefusedStepFields & v.Brand<"urn:urn-smith:scenario-checking:definition:refused-step">;

/** A Then step that expects a refusal: its line and the rule that refuses, before URN Smith checks it */
export type UncheckedRefusedStep = {
  line: UncheckedLineNumber;
  rule: UncheckedPartUrn;
};

/**
 * A Then step that expects a refusal: its line and the rule that refuses
 *
 * @intent Says which rule refuses the input or the value
 * @see urn:urn-smith:scenario-checking:definition:refused-step
 */
export const RefusedStepSchema: v.GenericSchema<unknown, RefusedStep> = rt.define<RefusedStep>("urn:urn-smith:scenario-checking:definition:refused-step", rt.object({ line: LineNumberSchema, rule: PartUrnSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line", "rule"] }));

/**
 * A Then step that expects the run to fail: its line, and the reason when the step names one
 *
 * @intent Says that the operation fails for the input, as its description says it does
 * @see urn:urn-smith:scenario-checking:definition:fails-step
 */
export type FailsStepFields = {
  line: LineNumber;
  reason?: Text;
};

/**
 * A Then step that expects the run to fail: its line, and the reason when the step names one
 *
 * @intent Says that the operation fails for the input, as its description says it does
 * @see urn:urn-smith:scenario-checking:definition:fails-step
 */
export type FailsStep = FailsStepFields & v.Brand<"urn:urn-smith:scenario-checking:definition:fails-step">;

/** A Then step that expects the run to fail: its line, and the reason when the step names one, before URN Smith checks it */
export type UncheckedFailsStep = {
  line: UncheckedLineNumber;
  reason?: UncheckedText;
};

/**
 * A Then step that expects the run to fail: its line, and the reason when the step names one
 *
 * @intent Says that the operation fails for the input, as its description says it does
 * @see urn:urn-smith:scenario-checking:definition:fails-step
 */
export const FailsStepSchema: v.GenericSchema<unknown, FailsStep> = rt.define<FailsStep>("urn:urn-smith:scenario-checking:definition:fails-step", rt.object({ line: LineNumberSchema, reason: TextSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line"] }));

/**
 * The Then step of a scenario, which expects an output with or without a value, a refused input, a refused value or a failed run
 *
 * @intent Says what a scenario expects
 * @see urn:urn-smith:scenario-checking:definition:then-step
 */
export type ThenStep = (({ kind: "output" } & OutputStep) | ({ kind: "no-value-output" } & NoValueStep) | ({ kind: "input-refused" } & RefusedStep) | ({ kind: "value-refused" } & RefusedStep) | ({ kind: "fails" } & FailsStep)) & v.Brand<"urn:urn-smith:scenario-checking:definition:then-step">;

/** The Then step of a scenario, which expects an output with or without a value, a refused input, a refused value or a failed run, before URN Smith checks it */
export type UncheckedThenStep = (({ kind: "output" } & UncheckedOutputStep) | ({ kind: "no-value-output" } & UncheckedNoValueStep) | ({ kind: "input-refused" } & UncheckedRefusedStep) | ({ kind: "value-refused" } & UncheckedRefusedStep) | ({ kind: "fails" } & UncheckedFailsStep));

/**
 * The Then step of a scenario, which expects an output with or without a value, a refused input, a refused value or a failed run
 *
 * @intent Says what a scenario expects
 * @see urn:urn-smith:scenario-checking:definition:then-step
 */
export const ThenStepSchema: v.GenericSchema<unknown, ThenStep> = rt.define<ThenStep>("urn:urn-smith:scenario-checking:definition:then-step", rt.unionByTag("kind", { output: OutputStepSchema, "no-value-output": NoValueStepSchema, "input-refused": RefusedStepSchema, "value-refused": RefusedStepSchema, fails: FailsStepSchema }));

/**
 * A scenario: its title, its line, its When step and its Then step
 *
 * @intent Gives an operation or a definition one case that can fail on a wrong implementation
 * @see urn:urn-smith:scenario-checking:definition:scenario
 */
export type ScenarioFields = {
  title: Text;
  line: LineNumber;
  when: WhenStep;
  then: ThenStep;
};

/**
 * A scenario: its title, its line, its When step and its Then step
 *
 * @intent Gives an operation or a definition one case that can fail on a wrong implementation
 * @see urn:urn-smith:scenario-checking:definition:scenario
 */
export type Scenario = ScenarioFields & v.Brand<"urn:urn-smith:scenario-checking:definition:scenario">;

/** A scenario: its title, its line, its When step and its Then step, before URN Smith checks it */
export type UncheckedScenario = {
  title: UncheckedText;
  line: UncheckedLineNumber;
  when: UncheckedWhenStep;
  then: UncheckedThenStep;
};

/**
 * A scenario: its title, its line, its When step and its Then step
 *
 * @intent Gives an operation or a definition one case that can fail on a wrong implementation
 * @see urn:urn-smith:scenario-checking:definition:scenario
 */
export const ScenarioSchema: v.GenericSchema<unknown, Scenario> = rt.define<Scenario>("urn:urn-smith:scenario-checking:definition:scenario", rt.object({ title: TextSchema, line: LineNumberSchema, when: WhenStepSchema, then: ThenStepSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["title", "line", "when", "then"] }), rt.ruleCheck(scenarioShapeRule, scenarioShapeCheck$, {}), rt.ruleCheck(filledInputRule, filledInputCheck$, {}), rt.ruleCheck(filledScenarioRule, filledScenarioCheck$, {}));

/**
 * The scenarios of a feature file, in the order of the file
 *
 * @intent Holds each case of one operation
 * @see urn:urn-smith:scenario-checking:definition:scenarios
 */
export type Scenarios = Scenario[] & v.Brand<"urn:urn-smith:scenario-checking:definition:scenarios">;

/** The scenarios of a feature file, in the order of the file, before URN Smith checks it */
export type UncheckedScenarios = UncheckedScenario[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:scenarios">>;

/**
 * The scenarios of a feature file, in the order of the file
 *
 * @intent Holds each case of one operation
 * @see urn:urn-smith:scenario-checking:definition:scenarios
 */
export const ScenariosSchema: v.GenericSchema<unknown, Scenarios> = rt.define<Scenarios>("urn:urn-smith:scenario-checking:definition:scenarios", rt.list(ScenarioSchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("1") }));

/**
 * A feature file: the name of its operation and its scenarios
 *
 * @intent Holds the cases of one operation in one file
 * @see urn:urn-smith:scenario-checking:definition:feature
 */
export type FeatureFields = {
  name: Text;
  scenarios: Scenarios;
};

/**
 * A feature file: the name of its operation and its scenarios
 *
 * @intent Holds the cases of one operation in one file
 * @see urn:urn-smith:scenario-checking:definition:feature
 */
export type Feature = FeatureFields & v.Brand<"urn:urn-smith:scenario-checking:definition:feature">;

/** A feature file: the name of its operation and its scenarios, before URN Smith checks it */
export type UncheckedFeature = {
  name: UncheckedText;
  scenarios: UncheckedScenarios;
};

/**
 * A feature file: the name of its operation and its scenarios
 *
 * @intent Holds the cases of one operation in one file
 * @see urn:urn-smith:scenario-checking:definition:feature
 */
export const FeatureSchema: v.GenericSchema<unknown, Feature> = rt.define<Feature>("urn:urn-smith:scenario-checking:definition:feature", rt.object({ name: TextSchema, scenarios: ScenariosSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name", "scenarios"] }));

/**
 * A scenario to check
 *
 * @intent Types the input of the checks of the rules that a scenario shows
 * @see urn:urn-smith:scenario-checking:definition:scenario-check-input
 */
export type ScenarioCheckInputFields = {
  value: Scenario;
};

/**
 * A scenario to check
 *
 * @intent Types the input of the checks of the rules that a scenario shows
 * @see urn:urn-smith:scenario-checking:definition:scenario-check-input
 */
export type ScenarioCheckInput = ScenarioCheckInputFields & v.Brand<"urn:urn-smith:scenario-checking:definition:scenario-check-input">;

/** A scenario to check, before URN Smith checks it */
export type UncheckedScenarioCheckInput = {
  value: UncheckedScenario;
};

/**
 * A scenario to check
 *
 * @intent Types the input of the checks of the rules that a scenario shows
 * @see urn:urn-smith:scenario-checking:definition:scenario-check-input
 */
export const ScenarioCheckInputSchema: v.GenericSchema<unknown, ScenarioCheckInput> = rt.define<ScenarioCheckInput>("urn:urn-smith:scenario-checking:definition:scenario-check-input", rt.object({ value: ScenarioSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * A list of texts, in order
 *
 * @intent Holds names, URNs or the lines of an example
 * @see urn:urn-smith:scenario-checking:definition:texts
 */
export type Texts = string[] & v.Brand<"urn:urn-smith:scenario-checking:definition:texts">;

/** A list of texts, in order, before URN Smith checks it */
export type UncheckedTexts = string[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:texts">>;

/**
 * A list of texts, in order
 *
 * @intent Holds names, URNs or the lines of an example
 * @see urn:urn-smith:scenario-checking:definition:texts
 */
export const TextsSchema: v.GenericSchema<unknown, Texts> = rt.define<Texts>("urn:urn-smith:scenario-checking:definition:texts", rt.list(rt.string()));

/**
 * The name of an output, and whether the output has a value
 *
 * @intent Tells the checks of a Then step which form the step must have
 * @see urn:urn-smith:scenario-checking:definition:output-fact
 */
export type OutputFactFields = {
  name: string;
  valued: boolean;
};

/**
 * The name of an output, and whether the output has a value
 *
 * @intent Tells the checks of a Then step which form the step must have
 * @see urn:urn-smith:scenario-checking:definition:output-fact
 */
export type OutputFact = OutputFactFields & v.Brand<"urn:urn-smith:scenario-checking:definition:output-fact">;

/** The name of an output, and whether the output has a value, before URN Smith checks it */
export type UncheckedOutputFact = {
  name: string;
  valued: boolean;
};

/**
 * The name of an output, and whether the output has a value
 *
 * @intent Tells the checks of a Then step which form the step must have
 * @see urn:urn-smith:scenario-checking:definition:output-fact
 */
export const OutputFactSchema: v.GenericSchema<unknown, OutputFact> = rt.define<OutputFact>("urn:urn-smith:scenario-checking:definition:output-fact", rt.object({ name: rt.string(), valued: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name", "valued"] }));

/**
 * The outputs of an operation, in the order of its contract
 *
 * @intent Tells which outputs need a scenario
 * @see urn:urn-smith:scenario-checking:definition:output-facts
 */
export type OutputFacts = OutputFact[] & v.Brand<"urn:urn-smith:scenario-checking:definition:output-facts">;

/** The outputs of an operation, in the order of its contract, before URN Smith checks it */
export type UncheckedOutputFacts = UncheckedOutputFact[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:output-facts">>;

/**
 * The outputs of an operation, in the order of its contract
 *
 * @intent Tells which outputs need a scenario
 * @see urn:urn-smith:scenario-checking:definition:output-facts
 */
export const OutputFactsSchema: v.GenericSchema<unknown, OutputFacts> = rt.define<OutputFacts>("urn:urn-smith:scenario-checking:definition:output-facts", rt.list(OutputFactSchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("1") }));

/**
 * One entry of an operation in the transitions of a lifecycle, which has the states that it can start from and the states that it can lead to
 *
 * @intent Tells which changes of state a scenario can expect
 * @see urn:urn-smith:scenario-checking:definition:transition-fact
 */
export type TransitionFactFields = {
  from: Texts;
  to: Texts;
};

/**
 * One entry of an operation in the transitions of a lifecycle, which has the states that it can start from and the states that it can lead to
 *
 * @intent Tells which changes of state a scenario can expect
 * @see urn:urn-smith:scenario-checking:definition:transition-fact
 */
export type TransitionFact = TransitionFactFields & v.Brand<"urn:urn-smith:scenario-checking:definition:transition-fact">;

/** One entry of an operation in the transitions of a lifecycle, which has the states that it can start from and the states that it can lead to, before URN Smith checks it */
export type UncheckedTransitionFact = {
  from: UncheckedTexts;
  to: UncheckedTexts;
};

/**
 * One entry of an operation in the transitions of a lifecycle, which has the states that it can start from and the states that it can lead to
 *
 * @intent Tells which changes of state a scenario can expect
 * @see urn:urn-smith:scenario-checking:definition:transition-fact
 */
export const TransitionFactSchema: v.GenericSchema<unknown, TransitionFact> = rt.define<TransitionFact>("urn:urn-smith:scenario-checking:definition:transition-fact", rt.object({ from: TextsSchema, to: TextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["from", "to"] }));

/**
 * The entries of an operation in the transitions of a lifecycle, in order
 *
 * @intent Holds each change of state of the operation that the lifecycle lists
 * @see urn:urn-smith:scenario-checking:definition:transition-facts
 */
export type TransitionFacts = TransitionFact[] & v.Brand<"urn:urn-smith:scenario-checking:definition:transition-facts">;

/** The entries of an operation in the transitions of a lifecycle, in order, before URN Smith checks it */
export type UncheckedTransitionFacts = UncheckedTransitionFact[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:transition-facts">>;

/**
 * The entries of an operation in the transitions of a lifecycle, in order
 *
 * @intent Holds each change of state of the operation that the lifecycle lists
 * @see urn:urn-smith:scenario-checking:definition:transition-facts
 */
export const TransitionFactsSchema: v.GenericSchema<unknown, TransitionFacts> = rt.define<TransitionFacts>("urn:urn-smith:scenario-checking:definition:transition-facts", rt.list(TransitionFactSchema));

/**
 * An output that gives the subject of a lifecycle. It has the URN of the lifecycle, the name of the output, the state property and its states, and the transitions of the operation. It has the property of the input that holds the subject when the input is not the subject, and the initial states when the operation makes a new value. For such an operation, it also tells when the value can start in another operation that takes many of them
 *
 * @intent Tells the checks which state a scenario starts from, and which state it can expect
 * @see urn:urn-smith:scenario-checking:definition:state-fact
 */
export type StateFactFields = {
  lifecycle: string;
  output: string;
  property: string;
  states: Texts;
  holder?: string;
  initial?: Texts;
  elsewhere?: boolean;
  transitions: TransitionFacts;
};

/**
 * An output that gives the subject of a lifecycle. It has the URN of the lifecycle, the name of the output, the state property and its states, and the transitions of the operation. It has the property of the input that holds the subject when the input is not the subject, and the initial states when the operation makes a new value. For such an operation, it also tells when the value can start in another operation that takes many of them
 *
 * @intent Tells the checks which state a scenario starts from, and which state it can expect
 * @see urn:urn-smith:scenario-checking:definition:state-fact
 */
export type StateFact = StateFactFields & v.Brand<"urn:urn-smith:scenario-checking:definition:state-fact">;

/** An output that gives the subject of a lifecycle. It has the URN of the lifecycle, the name of the output, the state property and its states, and the transitions of the operation. It has the property of the input that holds the subject when the input is not the subject, and the initial states when the operation makes a new value. For such an operation, it also tells when the value can start in another operation that takes many of them, before URN Smith checks it */
export type UncheckedStateFact = {
  lifecycle: string;
  output: string;
  property: string;
  states: UncheckedTexts;
  holder?: string;
  initial?: UncheckedTexts;
  elsewhere?: boolean;
  transitions: UncheckedTransitionFacts;
};

/**
 * An output that gives the subject of a lifecycle. It has the URN of the lifecycle, the name of the output, the state property and its states, and the transitions of the operation. It has the property of the input that holds the subject when the input is not the subject, and the initial states when the operation makes a new value. For such an operation, it also tells when the value can start in another operation that takes many of them
 *
 * @intent Tells the checks which state a scenario starts from, and which state it can expect
 * @see urn:urn-smith:scenario-checking:definition:state-fact
 */
export const StateFactSchema: v.GenericSchema<unknown, StateFact> = rt.define<StateFact>("urn:urn-smith:scenario-checking:definition:state-fact", rt.object({ lifecycle: rt.string(), output: rt.string(), property: rt.string(), states: TextsSchema, holder: rt.string(), initial: TextsSchema, elsewhere: rt.boolean(), transitions: TransitionFactsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["lifecycle", "output", "property", "states", "transitions"] }));

/**
 * The outputs of an operation that give the subject of a lifecycle, one for each lifecycle and output
 *
 * @intent Holds each state that an operation can change
 * @see urn:urn-smith:scenario-checking:definition:state-facts
 */
export type StateFacts = StateFact[] & v.Brand<"urn:urn-smith:scenario-checking:definition:state-facts">;

/** The outputs of an operation that give the subject of a lifecycle, one for each lifecycle and output, before URN Smith checks it */
export type UncheckedStateFacts = UncheckedStateFact[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:state-facts">>;

/**
 * The outputs of an operation that give the subject of a lifecycle, one for each lifecycle and output
 *
 * @intent Holds each state that an operation can change
 * @see urn:urn-smith:scenario-checking:definition:state-facts
 */
export const StateFactsSchema: v.GenericSchema<unknown, StateFacts> = rt.define<StateFacts>("urn:urn-smith:scenario-checking:definition:state-facts", rt.list(StateFactSchema));

/**
 * The URN of an operation, the lines of an example of its input, its outputs, and the states that it can change when it has any
 *
 * @intent Tells the checks what a step can name and what an example shows
 * @see urn:urn-smith:scenario-checking:definition:operation-fact
 */
export type OperationFactFields = {
  urn: string;
  input: Texts;
  outputs: OutputFacts;
  states?: StateFacts;
};

/**
 * The URN of an operation, the lines of an example of its input, its outputs, and the states that it can change when it has any
 *
 * @intent Tells the checks what a step can name and what an example shows
 * @see urn:urn-smith:scenario-checking:definition:operation-fact
 */
export type OperationFact = OperationFactFields & v.Brand<"urn:urn-smith:scenario-checking:definition:operation-fact">;

/** The URN of an operation, the lines of an example of its input, its outputs, and the states that it can change when it has any, before URN Smith checks it */
export type UncheckedOperationFact = {
  urn: string;
  input: UncheckedTexts;
  outputs: UncheckedOutputFacts;
  states?: UncheckedStateFacts;
};

/**
 * The URN of an operation, the lines of an example of its input, its outputs, and the states that it can change when it has any
 *
 * @intent Tells the checks what a step can name and what an example shows
 * @see urn:urn-smith:scenario-checking:definition:operation-fact
 */
export const OperationFactSchema: v.GenericSchema<unknown, OperationFact> = rt.define<OperationFact>("urn:urn-smith:scenario-checking:definition:operation-fact", rt.object({ urn: rt.string(), input: TextsSchema, outputs: OutputFactsSchema, states: StateFactsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["urn", "input", "outputs"] }));

/**
 * The operations of one or more contracts, in order
 *
 * @intent Holds each operation that a step can run
 * @see urn:urn-smith:scenario-checking:definition:operation-facts
 */
export type OperationFacts = OperationFact[] & v.Brand<"urn:urn-smith:scenario-checking:definition:operation-facts">;

/** The operations of one or more contracts, in order, before URN Smith checks it */
export type UncheckedOperationFacts = UncheckedOperationFact[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:operation-facts">>;

/**
 * The operations of one or more contracts, in order
 *
 * @intent Holds each operation that a step can run
 * @see urn:urn-smith:scenario-checking:definition:operation-facts
 */
export const OperationFactsSchema: v.GenericSchema<unknown, OperationFacts> = rt.define<OperationFacts>("urn:urn-smith:scenario-checking:definition:operation-facts", rt.list(OperationFactSchema));

/**
 * The URN of a rule, the URN of its check or none, and the first definition that uses the rule
 *
 * @intent Tells which rules need a scenario, and which value to check in the example
 * @see urn:urn-smith:scenario-checking:definition:rule-fact
 */
export type RuleFactFields = {
  urn: string;
  check: string;
  definition?: string;
};

/**
 * The URN of a rule, the URN of its check or none, and the first definition that uses the rule
 *
 * @intent Tells which rules need a scenario, and which value to check in the example
 * @see urn:urn-smith:scenario-checking:definition:rule-fact
 */
export type RuleFact = RuleFactFields & v.Brand<"urn:urn-smith:scenario-checking:definition:rule-fact">;

/** The URN of a rule, the URN of its check or none, and the first definition that uses the rule, before URN Smith checks it */
export type UncheckedRuleFact = {
  urn: string;
  check: string;
  definition?: string;
};

/**
 * The URN of a rule, the URN of its check or none, and the first definition that uses the rule
 *
 * @intent Tells which rules need a scenario, and which value to check in the example
 * @see urn:urn-smith:scenario-checking:definition:rule-fact
 */
export const RuleFactSchema: v.GenericSchema<unknown, RuleFact> = rt.define<RuleFact>("urn:urn-smith:scenario-checking:definition:rule-fact", rt.object({ urn: rt.string(), check: rt.string(), definition: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["urn", "check"] }));

/**
 * The rules of a contract, in order
 *
 * @intent Holds each rule that needs a scenario
 * @see urn:urn-smith:scenario-checking:definition:rule-facts
 */
export type RuleFacts = RuleFact[] & v.Brand<"urn:urn-smith:scenario-checking:definition:rule-facts">;

/** The rules of a contract, in order, before URN Smith checks it */
export type UncheckedRuleFacts = UncheckedRuleFact[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:rule-facts">>;

/**
 * The rules of a contract, in order
 *
 * @intent Holds each rule that needs a scenario
 * @see urn:urn-smith:scenario-checking:definition:rule-facts
 */
export const RuleFactsSchema: v.GenericSchema<unknown, RuleFacts> = rt.define<RuleFacts>("urn:urn-smith:scenario-checking:definition:rule-facts", rt.list(RuleFactSchema));

/**
 * The URN of an operation, and the path in its input to a number, in which an asterisk stands for each item of a list or each value of a map
 *
 * @intent Tells where a scenario can have the number
 * @see urn:urn-smith:scenario-checking:definition:bound-place
 */
export type BoundPlaceFields = {
  operation: string;
  path: Texts;
};

/**
 * The URN of an operation, and the path in its input to a number, in which an asterisk stands for each item of a list or each value of a map
 *
 * @intent Tells where a scenario can have the number
 * @see urn:urn-smith:scenario-checking:definition:bound-place
 */
export type BoundPlace = BoundPlaceFields & v.Brand<"urn:urn-smith:scenario-checking:definition:bound-place">;

/** The URN of an operation, and the path in its input to a number, in which an asterisk stands for each item of a list or each value of a map, before URN Smith checks it */
export type UncheckedBoundPlace = {
  operation: string;
  path: UncheckedTexts;
};

/**
 * The URN of an operation, and the path in its input to a number, in which an asterisk stands for each item of a list or each value of a map
 *
 * @intent Tells where a scenario can have the number
 * @see urn:urn-smith:scenario-checking:definition:bound-place
 */
export const BoundPlaceSchema: v.GenericSchema<unknown, BoundPlace> = rt.define<BoundPlace>("urn:urn-smith:scenario-checking:definition:bound-place", rt.object({ operation: rt.string(), path: TextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["operation", "path"] }));

/**
 * Each place of an input that can have one number
 *
 * @intent Holds each place where a scenario can reach a limit
 * @see urn:urn-smith:scenario-checking:definition:bound-places
 */
export type BoundPlaces = BoundPlace[] & v.Brand<"urn:urn-smith:scenario-checking:definition:bound-places">;

/** Each place of an input that can have one number, before URN Smith checks it */
export type UncheckedBoundPlaces = UncheckedBoundPlace[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:bound-places">>;

/**
 * Each place of an input that can have one number
 *
 * @intent Holds each place where a scenario can reach a limit
 * @see urn:urn-smith:scenario-checking:definition:bound-places
 */
export const BoundPlacesSchema: v.GenericSchema<unknown, BoundPlaces> = rt.define<BoundPlaces>("urn:urn-smith:scenario-checking:definition:bound-places", rt.list(BoundPlaceSchema));

/**
 * The URN of a definition, the URN of its rule at-least-bound or at-most-bound, the bound as text, and the places of the inputs that can have the number
 *
 * @intent Tells which limits of the contract need a scenario
 * @see urn:urn-smith:scenario-checking:definition:bound-fact
 */
export type BoundFactFields = {
  definition: string;
  rule: string;
  bound: string;
  places: BoundPlaces;
};

/**
 * The URN of a definition, the URN of its rule at-least-bound or at-most-bound, the bound as text, and the places of the inputs that can have the number
 *
 * @intent Tells which limits of the contract need a scenario
 * @see urn:urn-smith:scenario-checking:definition:bound-fact
 */
export type BoundFact = BoundFactFields & v.Brand<"urn:urn-smith:scenario-checking:definition:bound-fact">;

/** The URN of a definition, the URN of its rule at-least-bound or at-most-bound, the bound as text, and the places of the inputs that can have the number, before URN Smith checks it */
export type UncheckedBoundFact = {
  definition: string;
  rule: string;
  bound: string;
  places: UncheckedBoundPlaces;
};

/**
 * The URN of a definition, the URN of its rule at-least-bound or at-most-bound, the bound as text, and the places of the inputs that can have the number
 *
 * @intent Tells which limits of the contract need a scenario
 * @see urn:urn-smith:scenario-checking:definition:bound-fact
 */
export const BoundFactSchema: v.GenericSchema<unknown, BoundFact> = rt.define<BoundFact>("urn:urn-smith:scenario-checking:definition:bound-fact", rt.object({ definition: rt.string(), rule: rt.string(), bound: rt.string(), places: BoundPlacesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["definition", "rule", "bound", "places"] }));

/**
 * The number limits of the definitions of a contract, in order
 *
 * @intent Holds each limit that a scenario must reach
 * @see urn:urn-smith:scenario-checking:definition:bound-facts
 */
export type BoundFacts = BoundFact[] & v.Brand<"urn:urn-smith:scenario-checking:definition:bound-facts">;

/** The number limits of the definitions of a contract, in order, before URN Smith checks it */
export type UncheckedBoundFacts = UncheckedBoundFact[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:bound-facts">>;

/**
 * The number limits of the definitions of a contract, in order
 *
 * @intent Holds each limit that a scenario must reach
 * @see urn:urn-smith:scenario-checking:definition:bound-facts
 */
export const BoundFactsSchema: v.GenericSchema<unknown, BoundFacts> = rt.define<BoundFacts>("urn:urn-smith:scenario-checking:definition:bound-facts", rt.list(BoundFactSchema));

/**
 * What the checks of the features need from the contracts of a domain. It has the path of the contract, its operations, the operations of the contracts it uses, each definition and each rule that a step can name, the rules of the contract, and the operations that a guard or a rule names. It has the number limits of its definitions when an input can have one
 *
 * @intent Lets the checks run without a read of the contract
 * @see urn:urn-smith:scenario-checking:definition:domain-facts
 */
export type DomainFactsFields = {
  contract: string;
  operations: OperationFacts;
  used: OperationFacts;
  definitions: Texts;
  rules: RuleFacts;
  refusals: Texts;
  conditions: Texts;
  checks: Texts;
  bounds?: BoundFacts;
};

/**
 * What the checks of the features need from the contracts of a domain. It has the path of the contract, its operations, the operations of the contracts it uses, each definition and each rule that a step can name, the rules of the contract, and the operations that a guard or a rule names. It has the number limits of its definitions when an input can have one
 *
 * @intent Lets the checks run without a read of the contract
 * @see urn:urn-smith:scenario-checking:definition:domain-facts
 */
export type DomainFacts = DomainFactsFields & v.Brand<"urn:urn-smith:scenario-checking:definition:domain-facts">;

/** What the checks of the features need from the contracts of a domain. It has the path of the contract, its operations, the operations of the contracts it uses, each definition and each rule that a step can name, the rules of the contract, and the operations that a guard or a rule names. It has the number limits of its definitions when an input can have one, before URN Smith checks it */
export type UncheckedDomainFacts = {
  contract: string;
  operations: UncheckedOperationFacts;
  used: UncheckedOperationFacts;
  definitions: UncheckedTexts;
  rules: UncheckedRuleFacts;
  refusals: UncheckedTexts;
  conditions: UncheckedTexts;
  checks: UncheckedTexts;
  bounds?: UncheckedBoundFacts;
};

/**
 * What the checks of the features need from the contracts of a domain. It has the path of the contract, its operations, the operations of the contracts it uses, each definition and each rule that a step can name, the rules of the contract, and the operations that a guard or a rule names. It has the number limits of its definitions when an input can have one
 *
 * @intent Lets the checks run without a read of the contract
 * @see urn:urn-smith:scenario-checking:definition:domain-facts
 */
export const DomainFactsSchema: v.GenericSchema<unknown, DomainFacts> = rt.define<DomainFacts>("urn:urn-smith:scenario-checking:definition:domain-facts", rt.object({ contract: rt.string(), operations: OperationFactsSchema, used: OperationFactsSchema, definitions: TextsSchema, rules: RuleFactsSchema, refusals: TextsSchema, conditions: TextsSchema, checks: TextsSchema, bounds: BoundFactsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["contract", "operations", "used", "definitions", "rules", "refusals", "conditions", "checks"] }));

/**
 * The lines of each feature file of a domain, by its path
 *
 * @intent Holds the scenarios as the author writes them
 * @see urn:urn-smith:scenario-checking:definition:feature-texts
 */
export type FeatureTexts = { [key: string]: Texts } & v.Brand<"urn:urn-smith:scenario-checking:definition:feature-texts">;

/** The lines of each feature file of a domain, by its path, before URN Smith checks it */
export type UncheckedFeatureTexts = { [key: string]: UncheckedTexts };

/**
 * The lines of each feature file of a domain, by its path
 *
 * @intent Holds the scenarios as the author writes them
 * @see urn:urn-smith:scenario-checking:definition:feature-texts
 */
export const FeatureTextsSchema: v.GenericSchema<unknown, FeatureTexts> = rt.define<FeatureTexts>("urn:urn-smith:scenario-checking:definition:feature-texts", rt.map(rt.string(), TextsSchema));

/**
 * The facts of a domain and its feature files
 *
 * @intent Gives the checks of the features all that they read
 * @see urn:urn-smith:scenario-checking:definition:domain-features
 */
export type DomainFeaturesFields = {
  facts: DomainFacts;
  texts: FeatureTexts;
};

/**
 * The facts of a domain and its feature files
 *
 * @intent Gives the checks of the features all that they read
 * @see urn:urn-smith:scenario-checking:definition:domain-features
 */
export type DomainFeatures = DomainFeaturesFields & v.Brand<"urn:urn-smith:scenario-checking:definition:domain-features">;

/** The facts of a domain and its feature files, before URN Smith checks it */
export type UncheckedDomainFeatures = {
  facts: UncheckedDomainFacts;
  texts: UncheckedFeatureTexts;
};

/**
 * The facts of a domain and its feature files
 *
 * @intent Gives the checks of the features all that they read
 * @see urn:urn-smith:scenario-checking:definition:domain-features
 */
export const DomainFeaturesSchema: v.GenericSchema<unknown, DomainFeatures> = rt.define<DomainFeatures>("urn:urn-smith:scenario-checking:definition:domain-features", rt.object({ facts: DomainFactsSchema, texts: FeatureTextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["facts", "texts"] }));

/**
 * A problem of a feature file or of the scenarios of a domain, with its place, the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows and the lines of an example
 *
 * @intent Tells an author what is wrong and how to fix it
 * @see urn:urn-smith:scenario-checking:definition:found-problem
 */
export type FoundProblemFields = {
  place: string;
  rule: string;
  message: string;
  fix: string;
  found?: string;
  allowed?: string;
  example?: Texts;
};

/**
 * A problem of a feature file or of the scenarios of a domain, with its place, the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows and the lines of an example
 *
 * @intent Tells an author what is wrong and how to fix it
 * @see urn:urn-smith:scenario-checking:definition:found-problem
 */
export type FoundProblem = FoundProblemFields & v.Brand<"urn:urn-smith:scenario-checking:definition:found-problem">;

/** A problem of a feature file or of the scenarios of a domain, with its place, the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows and the lines of an example, before URN Smith checks it */
export type UncheckedFoundProblem = {
  place: string;
  rule: string;
  message: string;
  fix: string;
  found?: string;
  allowed?: string;
  example?: UncheckedTexts;
};

/**
 * A problem of a feature file or of the scenarios of a domain, with its place, the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows and the lines of an example
 *
 * @intent Tells an author what is wrong and how to fix it
 * @see urn:urn-smith:scenario-checking:definition:found-problem
 */
export const FoundProblemSchema: v.GenericSchema<unknown, FoundProblem> = rt.define<FoundProblem>("urn:urn-smith:scenario-checking:definition:found-problem", rt.object({ place: rt.string(), rule: rt.string(), message: rt.string(), fix: rt.string(), found: rt.string(), allowed: rt.string(), example: TextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["place", "rule", "message", "fix"] }));

/**
 * Each problem of the features of a domain, in order
 *
 * @intent Types the output of problems-of-features
 * @see urn:urn-smith:scenario-checking:definition:found-problems
 */
export type FoundProblems = FoundProblem[] & v.Brand<"urn:urn-smith:scenario-checking:definition:found-problems">;

/** Each problem of the features of a domain, in order, before URN Smith checks it */
export type UncheckedFoundProblems = UncheckedFoundProblem[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:found-problems">>;

/**
 * Each problem of the features of a domain, in order
 *
 * @intent Types the output of problems-of-features
 * @see urn:urn-smith:scenario-checking:definition:found-problems
 */
export const FoundProblemsSchema: v.GenericSchema<unknown, FoundProblems> = rt.define<FoundProblems>("urn:urn-smith:scenario-checking:definition:found-problems", rt.list(FoundProblemSchema));

/**
 * The facts of a domain and the lines of one feature file
 *
 * @intent Types the input of feature-in-text
 * @see urn:urn-smith:scenario-checking:definition:feature-text-input
 */
export type FeatureTextInputFields = {
  facts: DomainFacts;
  lines: Texts;
};

/**
 * The facts of a domain and the lines of one feature file
 *
 * @intent Types the input of feature-in-text
 * @see urn:urn-smith:scenario-checking:definition:feature-text-input
 */
export type FeatureTextInput = FeatureTextInputFields & v.Brand<"urn:urn-smith:scenario-checking:definition:feature-text-input">;

/** The facts of a domain and the lines of one feature file, before URN Smith checks it */
export type UncheckedFeatureTextInput = {
  facts: UncheckedDomainFacts;
  lines: UncheckedTexts;
};

/**
 * The facts of a domain and the lines of one feature file
 *
 * @intent Types the input of feature-in-text
 * @see urn:urn-smith:scenario-checking:definition:feature-text-input
 */
export const FeatureTextInputSchema: v.GenericSchema<unknown, FeatureTextInput> = rt.define<FeatureTextInput>("urn:urn-smith:scenario-checking:definition:feature-text-input", rt.object({ facts: DomainFactsSchema, lines: TextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["facts", "lines"] }));

/**
 * The feature that a file holds, with only the scenarios that have the correct form. It has no feature when no scenario has the correct form
 *
 * @intent Types the output of feature-in-text
 * @see urn:urn-smith:scenario-checking:definition:feature-read
 */
export type FeatureReadFields = {
  feature?: Feature;
};

/**
 * The feature that a file holds, with only the scenarios that have the correct form. It has no feature when no scenario has the correct form
 *
 * @intent Types the output of feature-in-text
 * @see urn:urn-smith:scenario-checking:definition:feature-read
 */
export type FeatureRead = FeatureReadFields & v.Brand<"urn:urn-smith:scenario-checking:definition:feature-read">;

/** The feature that a file holds, with only the scenarios that have the correct form. It has no feature when no scenario has the correct form, before URN Smith checks it */
export type UncheckedFeatureRead = {
  feature?: UncheckedFeature;
};

/**
 * The feature that a file holds, with only the scenarios that have the correct form. It has no feature when no scenario has the correct form
 *
 * @intent Types the output of feature-in-text
 * @see urn:urn-smith:scenario-checking:definition:feature-read
 */
export const FeatureReadSchema: v.GenericSchema<unknown, FeatureRead> = rt.define<FeatureRead>("urn:urn-smith:scenario-checking:definition:feature-read", rt.object({ feature: FeatureSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: [] }));

/**
 * One change to an implementation that a person accepts, with the line of the entry. It has the function, the file when it is not the implementation, the code before and after, the occurrence and the reason
 *
 * @intent Tells the mutation gate which change can stay, and why
 * @see urn:urn-smith:scenario-checking:definition:waiver
 */
export type WaiverFields = {
  line: LineNumber;
  function: string;
  file?: string;
  from: string;
  to: string;
  occurrence: LineNumber;
  reason: string;
};

/**
 * One change to an implementation that a person accepts, with the line of the entry. It has the function, the file when it is not the implementation, the code before and after, the occurrence and the reason
 *
 * @intent Tells the mutation gate which change can stay, and why
 * @see urn:urn-smith:scenario-checking:definition:waiver
 */
export type Waiver = WaiverFields & v.Brand<"urn:urn-smith:scenario-checking:definition:waiver">;

/** One change to an implementation that a person accepts, with the line of the entry. It has the function, the file when it is not the implementation, the code before and after, the occurrence and the reason, before URN Smith checks it */
export type UncheckedWaiver = {
  line: UncheckedLineNumber;
  function: string;
  file?: string;
  from: string;
  to: string;
  occurrence: UncheckedLineNumber;
  reason: string;
};

/**
 * One change to an implementation that a person accepts, with the line of the entry. It has the function, the file when it is not the implementation, the code before and after, the occurrence and the reason
 *
 * @intent Tells the mutation gate which change can stay, and why
 * @see urn:urn-smith:scenario-checking:definition:waiver
 */
export const WaiverSchema: v.GenericSchema<unknown, Waiver> = rt.define<Waiver>("urn:urn-smith:scenario-checking:definition:waiver", rt.object({ line: LineNumberSchema, function: rt.string(), file: rt.string(), from: rt.string(), to: rt.string(), occurrence: LineNumberSchema, reason: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["line", "function", "from", "to", "occurrence", "reason"] }));

/**
 * The waivers of a file that have the correct form, in order
 *
 * @intent Holds each change that the gate accepts
 * @see urn:urn-smith:scenario-checking:definition:waivers
 */
export type Waivers = Waiver[] & v.Brand<"urn:urn-smith:scenario-checking:definition:waivers">;

/** The waivers of a file that have the correct form, in order, before URN Smith checks it */
export type UncheckedWaivers = UncheckedWaiver[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:waivers">>;

/**
 * The waivers of a file that have the correct form, in order
 *
 * @intent Holds each change that the gate accepts
 * @see urn:urn-smith:scenario-checking:definition:waivers
 */
export const WaiversSchema: v.GenericSchema<unknown, Waivers> = rt.define<Waivers>("urn:urn-smith:scenario-checking:definition:waivers", rt.list(WaiverSchema));

/**
 * The lines of the entries that do not have the correct form
 *
 * @intent Gives each malformed waiver its place
 * @see urn:urn-smith:scenario-checking:definition:line-numbers
 */
export type LineNumbers = LineNumber[] & v.Brand<"urn:urn-smith:scenario-checking:definition:line-numbers">;

/** The lines of the entries that do not have the correct form, before URN Smith checks it */
export type UncheckedLineNumbers = UncheckedLineNumber[] & Partial<v.Brand<"urn:urn-smith:scenario-checking:definition:line-numbers">>;

/**
 * The lines of the entries that do not have the correct form
 *
 * @intent Gives each malformed waiver its place
 * @see urn:urn-smith:scenario-checking:definition:line-numbers
 */
export const LineNumbersSchema: v.GenericSchema<unknown, LineNumbers> = rt.define<LineNumbers>("urn:urn-smith:scenario-checking:definition:line-numbers", rt.list(LineNumberSchema));

/**
 * What a waivers file holds, which is its waivers and the lines of the malformed entries
 *
 * @intent Types the output of waivers-in-file
 * @see urn:urn-smith:scenario-checking:definition:waivers-read
 */
export type WaiversReadFields = {
  waivers: Waivers;
  malformed: LineNumbers;
};

/**
 * What a waivers file holds, which is its waivers and the lines of the malformed entries
 *
 * @intent Types the output of waivers-in-file
 * @see urn:urn-smith:scenario-checking:definition:waivers-read
 */
export type WaiversRead = WaiversReadFields & v.Brand<"urn:urn-smith:scenario-checking:definition:waivers-read">;

/** What a waivers file holds, which is its waivers and the lines of the malformed entries, before URN Smith checks it */
export type UncheckedWaiversRead = {
  waivers: UncheckedWaivers;
  malformed: UncheckedLineNumbers;
};

/**
 * What a waivers file holds, which is its waivers and the lines of the malformed entries
 *
 * @intent Types the output of waivers-in-file
 * @see urn:urn-smith:scenario-checking:definition:waivers-read
 */
export const WaiversReadSchema: v.GenericSchema<unknown, WaiversRead> = rt.define<WaiversRead>("urn:urn-smith:scenario-checking:definition:waivers-read", rt.object({ waivers: WaiversSchema, malformed: LineNumbersSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["waivers", "malformed"] }));

/**
 * The features of a domain to check
 *
 * @intent Types the input of the check of each rule that the feature files alone can break
 * @see urn:urn-smith:scenario-checking:definition:feature-check-input
 */
export type FeatureCheckInputFields = {
  value: DomainFeatures;
};

/**
 * The features of a domain to check
 *
 * @intent Types the input of the check of each rule that the feature files alone can break
 * @see urn:urn-smith:scenario-checking:definition:feature-check-input
 */
export type FeatureCheckInput = FeatureCheckInputFields & v.Brand<"urn:urn-smith:scenario-checking:definition:feature-check-input">;

/** The features of a domain to check, before URN Smith checks it */
export type UncheckedFeatureCheckInput = {
  value: UncheckedDomainFeatures;
};

/**
 * The features of a domain to check
 *
 * @intent Types the input of the check of each rule that the feature files alone can break
 * @see urn:urn-smith:scenario-checking:definition:feature-check-input
 */
export const FeatureCheckInputSchema: v.GenericSchema<unknown, FeatureCheckInput> = rt.define<FeatureCheckInput>("urn:urn-smith:scenario-checking:definition:feature-check-input", rt.object({ value: DomainFeaturesSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * The text of a waivers file to check
 *
 * @intent Types the input of the check of a waivers file
 * @see urn:urn-smith:scenario-checking:definition:waivers-check-input
 */
export type WaiversCheckInputFields = {
  value: string;
};

/**
 * The text of a waivers file to check
 *
 * @intent Types the input of the check of a waivers file
 * @see urn:urn-smith:scenario-checking:definition:waivers-check-input
 */
export type WaiversCheckInput = WaiversCheckInputFields & v.Brand<"urn:urn-smith:scenario-checking:definition:waivers-check-input">;

/** The text of a waivers file to check, before URN Smith checks it */
export type UncheckedWaiversCheckInput = {
  value: string;
};

/**
 * The text of a waivers file to check
 *
 * @intent Types the input of the check of a waivers file
 * @see urn:urn-smith:scenario-checking:definition:waivers-check-input
 */
export const WaiversCheckInputSchema: v.GenericSchema<unknown, WaiversCheckInput> = rt.define<WaiversCheckInput>("urn:urn-smith:scenario-checking:definition:waivers-check-input", rt.object({ value: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * What each function of the implementation takes and gives.
 *
 * Numbers are Decimal, from ./runtime.ts: Decimal.of("2.50"), and the methods add, negate, multiply, compare and equals. divide needs the digits and the rounding, as in divide(by, 2, "half-up").
 * The core counts days and reads times: daysBetween, addDays, addMonths and timestampOf, from ./core.generated.ts.
 * An implementation keeps no state, reads no clock and imports only the files beside it.
 */
export interface ScenarioCheckingImplementation {
  /**
   * True when the feature files and their scenarios do not break the rule plain-number
   *
   * @intent Checks the rule plain-number
   * @see urn:urn-smith:scenario-checking:operation:plain-number-check
   */
  plainNumberCheck(input: FeatureCheckInputFields): boolean;
  /**
   * True when each step has the doc string that its kind needs, and the Then step fits the When step
   *
   * @intent Checks the rule scenario-shape
   * @see urn:urn-smith:scenario-checking:operation:scenario-shape-check
   */
  scenarioShapeCheck(input: ScenarioCheckInputFields): boolean;
  /**
   * True when each entry of the waivers file has the correct form
   *
   * @intent Checks the rule well-formed-waiver
   * @see urn:urn-smith:scenario-checking:operation:well-formed-waiver-check
   */
  wellFormedWaiverCheck(input: WaiversCheckInputFields): boolean;
  /**
   * True when the feature files and their scenarios do not break the rule covered-condition
   *
   * @intent Checks the rule covered-condition
   * @see urn:urn-smith:scenario-checking:operation:covered-condition-check
   */
  coveredConditionCheck(input: FeatureCheckInputFields): boolean;
  /**
   * True when the feature files and their scenarios do not break the rule covered-output
   *
   * @intent Checks the rule covered-output
   * @see urn:urn-smith:scenario-checking:operation:covered-output-check
   */
  coveredOutputCheck(input: FeatureCheckInputFields): boolean;
  /**
   * True when the feature files and their scenarios do not break the rule covered-transition
   *
   * @intent Checks the rule covered-transition
   * @see urn:urn-smith:scenario-checking:operation:covered-transition-check
   */
  coveredTransitionCheck(input: FeatureCheckInputFields): boolean;
  /**
   * True when the feature files and their scenarios do not break the rule covered-state
   *
   * @intent Checks the rule covered-state
   * @see urn:urn-smith:scenario-checking:operation:covered-state-check
   */
  coveredStateCheck(input: FeatureCheckInputFields): boolean;
  /**
   * True when the feature files and their scenarios do not break the rule covered-bound
   *
   * @intent Checks the rule covered-bound
   * @see urn:urn-smith:scenario-checking:operation:covered-bound-check
   */
  coveredBoundCheck(input: FeatureCheckInputFields): boolean;
  /**
   * True when the feature files and their scenarios do not break the rule covered-rule
   *
   * @intent Checks the rule covered-rule
   * @see urn:urn-smith:scenario-checking:operation:covered-rule-check
   */
  coveredRuleCheck(input: FeatureCheckInputFields): boolean;
  /**
   * True when the doc string of the When step is not empty
   *
   * @intent Checks the rule filled-input
   * @see urn:urn-smith:scenario-checking:operation:filled-input-check
   */
  filledInputCheck(input: ScenarioCheckInputFields): boolean;
  /**
   * True when the doc string of an output step is not empty
   *
   * @intent Checks the rule filled-scenario
   * @see urn:urn-smith:scenario-checking:operation:filled-scenario-check
   */
  filledScenarioCheck(input: ScenarioCheckInputFields): boolean;
  /**
   * True when the feature files and their scenarios do not break the rule known-step
   *
   * @intent Checks the rule known-step
   * @see urn:urn-smith:scenario-checking:operation:known-step-check
   */
  knownStepCheck(input: FeatureCheckInputFields): boolean;
  /**
   * Each problem that the feature files of a domain have without a run. First each step or scenario with the wrong form, then each number that is not plain, then each condition, output, transition and rule with no scenario
   *
   * @intent Lets a scenario read what a command tells an author
   * @see urn:urn-smith:scenario-checking:operation:problems-of-features
   */
  problemsOfFeatures(input: FeatureCheckInputFields): UncheckedFoundProblems;
  /**
   * The waivers of a file, and the line of each entry that does not have the correct form. A file with no entry has no waivers
   *
   * @intent Reads each waiver the same way for the mutation gate
   * @see urn:urn-smith:scenario-checking:operation:waivers-in-file
   */
  waiversInFile(input: WaiversCheckInputFields): UncheckedWaiversRead;
  /**
   * The feature that a file holds. Each step has its line, its name and its doc string. Each line of a doc string loses the indent of the opening line of the doc string, or all its indent when it has less
   *
   * @intent Reads each feature file the same way for the run, the coverage rules and the mutation gate
   * @see urn:urn-smith:scenario-checking:operation:feature-in-text
   */
  featureInText(input: FeatureTextInputFields): UncheckedFeatureRead;
}

/**
 * True when the feature files and their scenarios do not break the rule plain-number
 *
 * @intent Checks the rule plain-number
 * @see urn:urn-smith:scenario-checking:operation:plain-number-check
 */
export function plainNumberCheck(input: FeatureCheckInputFields): boolean {
  return plainNumberCheck$(rt.frozen(rt.parseOrFail(FeatureCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:plain-number-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:plain-number-check
 */
export function plainNumberCheck$(input: FeatureCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.plainNumberCheck(input), "urn:urn-smith:scenario-checking:operation:plain-number-check");
}

/**
 * True when each step has the doc string that its kind needs, and the Then step fits the When step
 *
 * @intent Checks the rule scenario-shape
 * @see urn:urn-smith:scenario-checking:operation:scenario-shape-check
 */
export function scenarioShapeCheck(input: ScenarioCheckInputFields): boolean {
  return scenarioShapeCheck$(rt.frozen(rt.parseOrFail(ScenarioCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:scenario-shape-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:scenario-shape-check
 */
export function scenarioShapeCheck$(input: ScenarioCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.scenarioShapeCheck(input), "urn:urn-smith:scenario-checking:operation:scenario-shape-check");
}

/**
 * True when each entry of the waivers file has the correct form
 *
 * @intent Checks the rule well-formed-waiver
 * @see urn:urn-smith:scenario-checking:operation:well-formed-waiver-check
 */
export function wellFormedWaiverCheck(input: WaiversCheckInputFields): boolean {
  return wellFormedWaiverCheck$(rt.frozen(rt.parseOrFail(WaiversCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:well-formed-waiver-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:well-formed-waiver-check
 */
export function wellFormedWaiverCheck$(input: WaiversCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.wellFormedWaiverCheck(input), "urn:urn-smith:scenario-checking:operation:well-formed-waiver-check");
}

/**
 * True when the feature files and their scenarios do not break the rule covered-condition
 *
 * @intent Checks the rule covered-condition
 * @see urn:urn-smith:scenario-checking:operation:covered-condition-check
 */
export function coveredConditionCheck(input: FeatureCheckInputFields): boolean {
  return coveredConditionCheck$(rt.frozen(rt.parseOrFail(FeatureCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:covered-condition-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:covered-condition-check
 */
export function coveredConditionCheck$(input: FeatureCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.coveredConditionCheck(input), "urn:urn-smith:scenario-checking:operation:covered-condition-check");
}

/**
 * True when the feature files and their scenarios do not break the rule covered-output
 *
 * @intent Checks the rule covered-output
 * @see urn:urn-smith:scenario-checking:operation:covered-output-check
 */
export function coveredOutputCheck(input: FeatureCheckInputFields): boolean {
  return coveredOutputCheck$(rt.frozen(rt.parseOrFail(FeatureCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:covered-output-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:covered-output-check
 */
export function coveredOutputCheck$(input: FeatureCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.coveredOutputCheck(input), "urn:urn-smith:scenario-checking:operation:covered-output-check");
}

/**
 * True when the feature files and their scenarios do not break the rule covered-transition
 *
 * @intent Checks the rule covered-transition
 * @see urn:urn-smith:scenario-checking:operation:covered-transition-check
 */
export function coveredTransitionCheck(input: FeatureCheckInputFields): boolean {
  return coveredTransitionCheck$(rt.frozen(rt.parseOrFail(FeatureCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:covered-transition-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:covered-transition-check
 */
export function coveredTransitionCheck$(input: FeatureCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.coveredTransitionCheck(input), "urn:urn-smith:scenario-checking:operation:covered-transition-check");
}

/**
 * True when the feature files and their scenarios do not break the rule covered-state
 *
 * @intent Checks the rule covered-state
 * @see urn:urn-smith:scenario-checking:operation:covered-state-check
 */
export function coveredStateCheck(input: FeatureCheckInputFields): boolean {
  return coveredStateCheck$(rt.frozen(rt.parseOrFail(FeatureCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:covered-state-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:covered-state-check
 */
export function coveredStateCheck$(input: FeatureCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.coveredStateCheck(input), "urn:urn-smith:scenario-checking:operation:covered-state-check");
}

/**
 * True when the feature files and their scenarios do not break the rule covered-bound
 *
 * @intent Checks the rule covered-bound
 * @see urn:urn-smith:scenario-checking:operation:covered-bound-check
 */
export function coveredBoundCheck(input: FeatureCheckInputFields): boolean {
  return coveredBoundCheck$(rt.frozen(rt.parseOrFail(FeatureCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:covered-bound-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:covered-bound-check
 */
export function coveredBoundCheck$(input: FeatureCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.coveredBoundCheck(input), "urn:urn-smith:scenario-checking:operation:covered-bound-check");
}

/**
 * True when the feature files and their scenarios do not break the rule covered-rule
 *
 * @intent Checks the rule covered-rule
 * @see urn:urn-smith:scenario-checking:operation:covered-rule-check
 */
export function coveredRuleCheck(input: FeatureCheckInputFields): boolean {
  return coveredRuleCheck$(rt.frozen(rt.parseOrFail(FeatureCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:covered-rule-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:covered-rule-check
 */
export function coveredRuleCheck$(input: FeatureCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.coveredRuleCheck(input), "urn:urn-smith:scenario-checking:operation:covered-rule-check");
}

/**
 * True when the doc string of the When step is not empty
 *
 * @intent Checks the rule filled-input
 * @see urn:urn-smith:scenario-checking:operation:filled-input-check
 */
export function filledInputCheck(input: ScenarioCheckInputFields): boolean {
  return filledInputCheck$(rt.frozen(rt.parseOrFail(ScenarioCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:filled-input-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:filled-input-check
 */
export function filledInputCheck$(input: ScenarioCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.filledInputCheck(input), "urn:urn-smith:scenario-checking:operation:filled-input-check");
}

/**
 * True when the doc string of an output step is not empty
 *
 * @intent Checks the rule filled-scenario
 * @see urn:urn-smith:scenario-checking:operation:filled-scenario-check
 */
export function filledScenarioCheck(input: ScenarioCheckInputFields): boolean {
  return filledScenarioCheck$(rt.frozen(rt.parseOrFail(ScenarioCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:filled-scenario-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:filled-scenario-check
 */
export function filledScenarioCheck$(input: ScenarioCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.filledScenarioCheck(input), "urn:urn-smith:scenario-checking:operation:filled-scenario-check");
}

/**
 * True when the feature files and their scenarios do not break the rule known-step
 *
 * @intent Checks the rule known-step
 * @see urn:urn-smith:scenario-checking:operation:known-step-check
 */
export function knownStepCheck(input: FeatureCheckInputFields): boolean {
  return knownStepCheck$(rt.frozen(rt.parseOrFail(FeatureCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:known-step-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:known-step-check
 */
export function knownStepCheck$(input: FeatureCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.knownStepCheck(input), "urn:urn-smith:scenario-checking:operation:known-step-check");
}

/**
 * Each problem that the feature files of a domain have without a run. First each step or scenario with the wrong form, then each number that is not plain, then each condition, output, transition and rule with no scenario
 *
 * @intent Lets a scenario read what a command tells an author
 * @see urn:urn-smith:scenario-checking:operation:problems-of-features
 */
export function problemsOfFeatures(input: FeatureCheckInputFields): FoundProblems {
  input = rt.frozen(rt.parseOrFail(FeatureCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:problems-of-features"));
  return rt.parseOrFail(FoundProblemsSchema, implementation.problemsOfFeatures(input), "urn:urn-smith:scenario-checking:operation:problems-of-features");
}

/**
 * The waivers of a file, and the line of each entry that does not have the correct form. A file with no entry has no waivers
 *
 * @intent Reads each waiver the same way for the mutation gate
 * @see urn:urn-smith:scenario-checking:operation:waivers-in-file
 */
export function waiversInFile(input: WaiversCheckInputFields): WaiversRead {
  input = rt.frozen(rt.parseOrFail(WaiversCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:waivers-in-file"));
  return rt.parseOrFail(WaiversReadSchema, implementation.waiversInFile(input), "urn:urn-smith:scenario-checking:operation:waivers-in-file");
}

/**
 * The feature that a file holds. Each step has its line, its name and its doc string. Each line of a doc string loses the indent of the opening line of the doc string, or all its indent when it has less
 *
 * @intent Reads each feature file the same way for the run, the coverage rules and the mutation gate
 * @see urn:urn-smith:scenario-checking:operation:feature-in-text
 */
export function featureInText(input: FeatureTextInputFields): FeatureRead {
  input = rt.frozen(rt.parseOrFail(FeatureTextInputSchema, input, "urn:urn-smith:scenario-checking:operation:feature-in-text"));
  return rt.parseOrFail(FeatureReadSchema, implementation.featureInText(input), "urn:urn-smith:scenario-checking:operation:feature-in-text");
}
