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
 * The folder of a domain with features holds the files that build writes for the domain
 *
 * @intent Refuses to run scenarios against files that build has not written
 * @see urn:urn-smith:scenario-checking:rule:built-files-present
 */
export const builtFilesPresentRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:built-files-present",
  severity: "error",
  message: ["Must have the files that build writes beside the contract"],
  fix: ["Run urn-smith build with --out set to the folder of the contract"],
};

/**
 * Each file that build writes for a domain with features loads
 *
 * @intent Refuses to skip the scenarios in silence when their files are broken
 * @see urn:urn-smith:scenario-checking:rule:built-files-load
 */
export const builtFilesLoadRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:built-files-load",
  severity: "error",
  message: ["Must load, so that the scenarios can run"],
  fix: ["Correct the cause below, then run urn-smith build again"],
};

/**
 * The folder of a domain with features holds its implementation, and the implementation writes each operation that a scenario runs
 *
 * @intent Refuses to grade an implementation that is not there or not written yet
 * @see urn:urn-smith:scenario-checking:rule:implementation-present
 */
export const implementationPresentRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:implementation-present",
  severity: "error",
  message: ["Must have an implementation that writes each operation"],
  fix: ["Write each operation that is not written yet, or run urn-smith build to write the stub of the implementation"],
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
 * Each number in a doc string of a feature file is a plain decimal, so that test reads it exactly
 *
 * @intent Refuses a number that test would read as a binary float, which can lose digits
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
  fix: ["Add a scenario for the input below, then fix the implementation"],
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
 * The generator makes the inputs of each operation within its time budget
 *
 * @intent Shows an operation whose inputs take too long, in place of a command that stalls
 * @see urn:urn-smith:scenario-checking:rule:inputs-in-time
 */
export const inputsInTimeRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:inputs-in-time",
  severity: "error",
  message: ["Must have an input type whose values can be made within the time budget"],
  fix: ["Make the counts or the pattern of the input type smaller"],
};

/**
 * The implementation and each relative module that it imports use only the pure subset of TypeScript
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
 * The doc string of each step is a value of the type that its step needs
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
 * Each step of a scenario has the doc string that its kind needs, and each When step has a Then step that fits it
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
 * Each small change to the implementation makes a scenario fail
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
 * Each output, with or without a value, of each operation has a filled scenario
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
 * @intent Makes the agent fill each expected value hole that the build left
 * @see urn:urn-smith:scenario-checking:rule:filled-scenario
 */
export const filledScenarioRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:filled-scenario",
  severity: "error",
  message: ["Must have an expected value, not an empty doc string"],
  fix: ["Write the value that the contract says the operation gives, as YAML in the doc string"],
};

/**
 * Each step is one of the eight steps, and names a part of the domain or of a contract it uses
 *
 * @intent Refuses a step that the test cannot run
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

/**
 * A feature file: the name of its operation and its scenarios
 *
 * @intent Holds the cases of one operation in one file
 * @see urn:urn-smith:scenario-checking:definition:feature
 */
export const FeatureSchema: v.GenericSchema<unknown, Feature> = rt.define<Feature>("urn:urn-smith:scenario-checking:definition:feature", rt.object({ name: TextSchema, scenarios: ScenariosSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name", "scenarios"] }));

/**
 * The text of each file of a domain folder, by its file name
 *
 * @intent Gives the checks of the scenarios the contract, the generated file, the implementation and the features at once
 * @see urn:urn-smith:scenario-checking:definition:domain-folder
 */
export type DomainFolder = { [key: string]: string } & v.Brand<"urn:urn-smith:scenario-checking:definition:domain-folder">;

/**
 * The text of each file of a domain folder, by its file name
 *
 * @intent Gives the checks of the scenarios the contract, the generated file, the implementation and the features at once
 * @see urn:urn-smith:scenario-checking:definition:domain-folder
 */
export const DomainFolderSchema: v.GenericSchema<unknown, DomainFolder> = rt.define<DomainFolder>("urn:urn-smith:scenario-checking:definition:domain-folder", rt.map(rt.string(), rt.string()));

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

/**
 * A scenario to check
 *
 * @intent Types the input of the checks of the rules that a scenario shows
 * @see urn:urn-smith:scenario-checking:definition:scenario-check-input
 */
export const ScenarioCheckInputSchema: v.GenericSchema<unknown, ScenarioCheckInput> = rt.define<ScenarioCheckInput>("urn:urn-smith:scenario-checking:definition:scenario-check-input", rt.object({ value: ScenarioSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * A domain folder to check
 *
 * @intent Types the input of the check of each rule that needs the implementation or the whole folder
 * @see urn:urn-smith:scenario-checking:definition:folder-check-input
 */
export type FolderCheckInputFields = {
  value: DomainFolder;
};

/**
 * A domain folder to check
 *
 * @intent Types the input of the check of each rule that needs the implementation or the whole folder
 * @see urn:urn-smith:scenario-checking:definition:folder-check-input
 */
export type FolderCheckInput = FolderCheckInputFields & v.Brand<"urn:urn-smith:scenario-checking:definition:folder-check-input">;

/**
 * A domain folder to check
 *
 * @intent Types the input of the check of each rule that needs the implementation or the whole folder
 * @see urn:urn-smith:scenario-checking:definition:folder-check-input
 */
export const FolderCheckInputSchema: v.GenericSchema<unknown, FolderCheckInput> = rt.define<FolderCheckInput>("urn:urn-smith:scenario-checking:definition:folder-check-input", rt.object({ value: DomainFolderSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

export interface ScenarioCheckingImplementation {
  /**
   * True when no file of the folder breaks the rule output-keeps-rules
   *
   * @intent Checks the rule output-keeps-rules
   * @see urn:urn-smith:scenario-checking:operation:output-keeps-rules-check
   */
  outputKeepsRulesCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule built-files-present
   *
   * @intent Checks the rule built-files-present
   * @see urn:urn-smith:scenario-checking:operation:built-files-present-check
   */
  builtFilesPresentCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule built-files-load
   *
   * @intent Checks the rule built-files-load
   * @see urn:urn-smith:scenario-checking:operation:built-files-load-check
   */
  builtFilesLoadCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule implementation-present
   *
   * @intent Checks the rule implementation-present
   * @see urn:urn-smith:scenario-checking:operation:implementation-present-check
   */
  implementationPresentCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule implementation-returns
   *
   * @intent Checks the rule implementation-returns
   * @see urn:urn-smith:scenario-checking:operation:implementation-returns-check
   */
  implementationReturnsCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule same-output
   *
   * @intent Checks the rule same-output
   * @see urn:urn-smith:scenario-checking:operation:same-output-check
   */
  sameOutputCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule plain-number
   *
   * @intent Checks the rule plain-number
   * @see urn:urn-smith:scenario-checking:operation:plain-number-check
   */
  plainNumberCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule generated-inputs-pass
   *
   * @intent Checks the rule generated-inputs-pass
   * @see urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check
   */
  generatedInputsPassCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule enough-generated-inputs
   *
   * @intent Checks the rule enough-generated-inputs
   * @see urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check
   */
  enoughGeneratedInputsCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule inputs-in-time
   *
   * @intent Checks the rule inputs-in-time
   * @see urn:urn-smith:scenario-checking:operation:inputs-in-time-check
   */
  inputsInTimeCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule pure-implementation
   *
   * @intent Checks the rule pure-implementation
   * @see urn:urn-smith:scenario-checking:operation:pure-implementation-check
   */
  pureImplementationCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule step-value-fits-type
   *
   * @intent Checks the rule step-value-fits-type
   * @see urn:urn-smith:scenario-checking:operation:step-value-fits-type-check
   */
  stepValueFitsTypeCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule passing-scenario
   *
   * @intent Checks the rule passing-scenario
   * @see urn:urn-smith:scenario-checking:operation:passing-scenario-check
   */
  passingScenarioCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when each step has the doc string that its kind needs, and the Then step fits the When step
   *
   * @intent Checks the rule scenario-shape
   * @see urn:urn-smith:scenario-checking:operation:scenario-shape-check
   */
  scenarioShapeCheck(input: ScenarioCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule killed-mutant
   *
   * @intent Checks the rule killed-mutant
   * @see urn:urn-smith:scenario-checking:operation:killed-mutant-check
   */
  killedMutantCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule well-formed-waiver
   *
   * @intent Checks the rule well-formed-waiver
   * @see urn:urn-smith:scenario-checking:operation:well-formed-waiver-check
   */
  wellFormedWaiverCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule needed-waiver
   *
   * @intent Checks the rule needed-waiver
   * @see urn:urn-smith:scenario-checking:operation:needed-waiver-check
   */
  neededWaiverCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule covered-condition
   *
   * @intent Checks the rule covered-condition
   * @see urn:urn-smith:scenario-checking:operation:covered-condition-check
   */
  coveredConditionCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule covered-output
   *
   * @intent Checks the rule covered-output
   * @see urn:urn-smith:scenario-checking:operation:covered-output-check
   */
  coveredOutputCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule covered-rule
   *
   * @intent Checks the rule covered-rule
   * @see urn:urn-smith:scenario-checking:operation:covered-rule-check
   */
  coveredRuleCheck(input: FolderCheckInputFields): boolean;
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
   * True when no file of the folder breaks the rule known-step
   *
   * @intent Checks the rule known-step
   * @see urn:urn-smith:scenario-checking:operation:known-step-check
   */
  knownStepCheck(input: FolderCheckInputFields): boolean;
}

/**
 * True when no file of the folder breaks the rule output-keeps-rules
 *
 * @intent Checks the rule output-keeps-rules
 * @see urn:urn-smith:scenario-checking:operation:output-keeps-rules-check
 */
export function outputKeepsRulesCheck(input: FolderCheckInputFields): boolean {
  return outputKeepsRulesCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:output-keeps-rules-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:output-keeps-rules-check
 */
export function outputKeepsRulesCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.outputKeepsRulesCheck(input), "urn:urn-smith:scenario-checking:operation:output-keeps-rules-check");
}

/**
 * True when no file of the folder breaks the rule built-files-present
 *
 * @intent Checks the rule built-files-present
 * @see urn:urn-smith:scenario-checking:operation:built-files-present-check
 */
export function builtFilesPresentCheck(input: FolderCheckInputFields): boolean {
  return builtFilesPresentCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:built-files-present-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:built-files-present-check
 */
export function builtFilesPresentCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.builtFilesPresentCheck(input), "urn:urn-smith:scenario-checking:operation:built-files-present-check");
}

/**
 * True when no file of the folder breaks the rule built-files-load
 *
 * @intent Checks the rule built-files-load
 * @see urn:urn-smith:scenario-checking:operation:built-files-load-check
 */
export function builtFilesLoadCheck(input: FolderCheckInputFields): boolean {
  return builtFilesLoadCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:built-files-load-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:built-files-load-check
 */
export function builtFilesLoadCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.builtFilesLoadCheck(input), "urn:urn-smith:scenario-checking:operation:built-files-load-check");
}

/**
 * True when no file of the folder breaks the rule implementation-present
 *
 * @intent Checks the rule implementation-present
 * @see urn:urn-smith:scenario-checking:operation:implementation-present-check
 */
export function implementationPresentCheck(input: FolderCheckInputFields): boolean {
  return implementationPresentCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:implementation-present-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:implementation-present-check
 */
export function implementationPresentCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.implementationPresentCheck(input), "urn:urn-smith:scenario-checking:operation:implementation-present-check");
}

/**
 * True when no file of the folder breaks the rule implementation-returns
 *
 * @intent Checks the rule implementation-returns
 * @see urn:urn-smith:scenario-checking:operation:implementation-returns-check
 */
export function implementationReturnsCheck(input: FolderCheckInputFields): boolean {
  return implementationReturnsCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:implementation-returns-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:implementation-returns-check
 */
export function implementationReturnsCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.implementationReturnsCheck(input), "urn:urn-smith:scenario-checking:operation:implementation-returns-check");
}

/**
 * True when no file of the folder breaks the rule same-output
 *
 * @intent Checks the rule same-output
 * @see urn:urn-smith:scenario-checking:operation:same-output-check
 */
export function sameOutputCheck(input: FolderCheckInputFields): boolean {
  return sameOutputCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:same-output-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:same-output-check
 */
export function sameOutputCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.sameOutputCheck(input), "urn:urn-smith:scenario-checking:operation:same-output-check");
}

/**
 * True when no file of the folder breaks the rule plain-number
 *
 * @intent Checks the rule plain-number
 * @see urn:urn-smith:scenario-checking:operation:plain-number-check
 */
export function plainNumberCheck(input: FolderCheckInputFields): boolean {
  return plainNumberCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:plain-number-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:plain-number-check
 */
export function plainNumberCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.plainNumberCheck(input), "urn:urn-smith:scenario-checking:operation:plain-number-check");
}

/**
 * True when no file of the folder breaks the rule generated-inputs-pass
 *
 * @intent Checks the rule generated-inputs-pass
 * @see urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check
 */
export function generatedInputsPassCheck(input: FolderCheckInputFields): boolean {
  return generatedInputsPassCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check
 */
export function generatedInputsPassCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.generatedInputsPassCheck(input), "urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check");
}

/**
 * True when no file of the folder breaks the rule enough-generated-inputs
 *
 * @intent Checks the rule enough-generated-inputs
 * @see urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check
 */
export function enoughGeneratedInputsCheck(input: FolderCheckInputFields): boolean {
  return enoughGeneratedInputsCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check
 */
export function enoughGeneratedInputsCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.enoughGeneratedInputsCheck(input), "urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check");
}

/**
 * True when no file of the folder breaks the rule inputs-in-time
 *
 * @intent Checks the rule inputs-in-time
 * @see urn:urn-smith:scenario-checking:operation:inputs-in-time-check
 */
export function inputsInTimeCheck(input: FolderCheckInputFields): boolean {
  return inputsInTimeCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:inputs-in-time-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:inputs-in-time-check
 */
export function inputsInTimeCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.inputsInTimeCheck(input), "urn:urn-smith:scenario-checking:operation:inputs-in-time-check");
}

/**
 * True when no file of the folder breaks the rule pure-implementation
 *
 * @intent Checks the rule pure-implementation
 * @see urn:urn-smith:scenario-checking:operation:pure-implementation-check
 */
export function pureImplementationCheck(input: FolderCheckInputFields): boolean {
  return pureImplementationCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:pure-implementation-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:pure-implementation-check
 */
export function pureImplementationCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.pureImplementationCheck(input), "urn:urn-smith:scenario-checking:operation:pure-implementation-check");
}

/**
 * True when no file of the folder breaks the rule step-value-fits-type
 *
 * @intent Checks the rule step-value-fits-type
 * @see urn:urn-smith:scenario-checking:operation:step-value-fits-type-check
 */
export function stepValueFitsTypeCheck(input: FolderCheckInputFields): boolean {
  return stepValueFitsTypeCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:step-value-fits-type-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:step-value-fits-type-check
 */
export function stepValueFitsTypeCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.stepValueFitsTypeCheck(input), "urn:urn-smith:scenario-checking:operation:step-value-fits-type-check");
}

/**
 * True when no file of the folder breaks the rule passing-scenario
 *
 * @intent Checks the rule passing-scenario
 * @see urn:urn-smith:scenario-checking:operation:passing-scenario-check
 */
export function passingScenarioCheck(input: FolderCheckInputFields): boolean {
  return passingScenarioCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:passing-scenario-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:passing-scenario-check
 */
export function passingScenarioCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.passingScenarioCheck(input), "urn:urn-smith:scenario-checking:operation:passing-scenario-check");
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
 * True when no file of the folder breaks the rule killed-mutant
 *
 * @intent Checks the rule killed-mutant
 * @see urn:urn-smith:scenario-checking:operation:killed-mutant-check
 */
export function killedMutantCheck(input: FolderCheckInputFields): boolean {
  return killedMutantCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:killed-mutant-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:killed-mutant-check
 */
export function killedMutantCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.killedMutantCheck(input), "urn:urn-smith:scenario-checking:operation:killed-mutant-check");
}

/**
 * True when no file of the folder breaks the rule well-formed-waiver
 *
 * @intent Checks the rule well-formed-waiver
 * @see urn:urn-smith:scenario-checking:operation:well-formed-waiver-check
 */
export function wellFormedWaiverCheck(input: FolderCheckInputFields): boolean {
  return wellFormedWaiverCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:well-formed-waiver-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:well-formed-waiver-check
 */
export function wellFormedWaiverCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.wellFormedWaiverCheck(input), "urn:urn-smith:scenario-checking:operation:well-formed-waiver-check");
}

/**
 * True when no file of the folder breaks the rule needed-waiver
 *
 * @intent Checks the rule needed-waiver
 * @see urn:urn-smith:scenario-checking:operation:needed-waiver-check
 */
export function neededWaiverCheck(input: FolderCheckInputFields): boolean {
  return neededWaiverCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:needed-waiver-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:needed-waiver-check
 */
export function neededWaiverCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.neededWaiverCheck(input), "urn:urn-smith:scenario-checking:operation:needed-waiver-check");
}

/**
 * True when no file of the folder breaks the rule covered-condition
 *
 * @intent Checks the rule covered-condition
 * @see urn:urn-smith:scenario-checking:operation:covered-condition-check
 */
export function coveredConditionCheck(input: FolderCheckInputFields): boolean {
  return coveredConditionCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:covered-condition-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:covered-condition-check
 */
export function coveredConditionCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.coveredConditionCheck(input), "urn:urn-smith:scenario-checking:operation:covered-condition-check");
}

/**
 * True when no file of the folder breaks the rule covered-output
 *
 * @intent Checks the rule covered-output
 * @see urn:urn-smith:scenario-checking:operation:covered-output-check
 */
export function coveredOutputCheck(input: FolderCheckInputFields): boolean {
  return coveredOutputCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:covered-output-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:covered-output-check
 */
export function coveredOutputCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.coveredOutputCheck(input), "urn:urn-smith:scenario-checking:operation:covered-output-check");
}

/**
 * True when no file of the folder breaks the rule covered-rule
 *
 * @intent Checks the rule covered-rule
 * @see urn:urn-smith:scenario-checking:operation:covered-rule-check
 */
export function coveredRuleCheck(input: FolderCheckInputFields): boolean {
  return coveredRuleCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:covered-rule-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:covered-rule-check
 */
export function coveredRuleCheck$(input: FolderCheckInputFields): boolean {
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
 * True when no file of the folder breaks the rule known-step
 *
 * @intent Checks the rule known-step
 * @see urn:urn-smith:scenario-checking:operation:known-step-check
 */
export function knownStepCheck(input: FolderCheckInputFields): boolean {
  return knownStepCheck$(rt.frozen(rt.parseOrFail(FolderCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:known-step-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:known-step-check
 */
export function knownStepCheck$(input: FolderCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.knownStepCheck(input), "urn:urn-smith:scenario-checking:operation:known-step-check");
}
