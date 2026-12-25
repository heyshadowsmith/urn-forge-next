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
 * A list of texts, in order
 *
 * @intent Holds names, URNs or the lines of an example
 * @see urn:urn-smith:scenario-checking:definition:texts
 */
export type Texts = string[] & v.Brand<"urn:urn-smith:scenario-checking:definition:texts">;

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

/**
 * The outputs of an operation, in the order of its contract
 *
 * @intent Tells which outputs need a scenario
 * @see urn:urn-smith:scenario-checking:definition:output-facts
 */
export const OutputFactsSchema: v.GenericSchema<unknown, OutputFacts> = rt.define<OutputFacts>("urn:urn-smith:scenario-checking:definition:output-facts", rt.list(OutputFactSchema), rt.ruleCheck(core.atLeastItemsRule, core.atLeastItemsCheck$, { count: rt.Decimal.of("1") }));

/**
 * The URN of an operation, the lines of an example of its input, and its outputs
 *
 * @intent Tells the checks what a step can name and what an example shows
 * @see urn:urn-smith:scenario-checking:definition:operation-fact
 */
export type OperationFactFields = {
  urn: string;
  input: Texts;
  outputs: OutputFacts;
};

/**
 * The URN of an operation, the lines of an example of its input, and its outputs
 *
 * @intent Tells the checks what a step can name and what an example shows
 * @see urn:urn-smith:scenario-checking:definition:operation-fact
 */
export type OperationFact = OperationFactFields & v.Brand<"urn:urn-smith:scenario-checking:definition:operation-fact">;

/**
 * The URN of an operation, the lines of an example of its input, and its outputs
 *
 * @intent Tells the checks what a step can name and what an example shows
 * @see urn:urn-smith:scenario-checking:definition:operation-fact
 */
export const OperationFactSchema: v.GenericSchema<unknown, OperationFact> = rt.define<OperationFact>("urn:urn-smith:scenario-checking:definition:operation-fact", rt.object({ urn: rt.string(), input: TextsSchema, outputs: OutputFactsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["urn", "input", "outputs"] }));

/**
 * The operations of one or more contracts, in order
 *
 * @intent Holds each operation that a step can run
 * @see urn:urn-smith:scenario-checking:definition:operation-facts
 */
export type OperationFacts = OperationFact[] & v.Brand<"urn:urn-smith:scenario-checking:definition:operation-facts">;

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

/**
 * The rules of a contract, in order
 *
 * @intent Holds each rule that needs a scenario
 * @see urn:urn-smith:scenario-checking:definition:rule-facts
 */
export const RuleFactsSchema: v.GenericSchema<unknown, RuleFacts> = rt.define<RuleFacts>("urn:urn-smith:scenario-checking:definition:rule-facts", rt.list(RuleFactSchema));

/**
 * What the checks of the features need from the contracts of a domain. It has the path of the contract, its operations, the operations of the contracts it uses, each definition and each rule that a step can name, the rules of the contract, and the operations that a guard or a rule names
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
};

/**
 * What the checks of the features need from the contracts of a domain. It has the path of the contract, its operations, the operations of the contracts it uses, each definition and each rule that a step can name, the rules of the contract, and the operations that a guard or a rule names
 *
 * @intent Lets the checks run without a read of the contract
 * @see urn:urn-smith:scenario-checking:definition:domain-facts
 */
export type DomainFacts = DomainFactsFields & v.Brand<"urn:urn-smith:scenario-checking:definition:domain-facts">;

/**
 * What the checks of the features need from the contracts of a domain. It has the path of the contract, its operations, the operations of the contracts it uses, each definition and each rule that a step can name, the rules of the contract, and the operations that a guard or a rule names
 *
 * @intent Lets the checks run without a read of the contract
 * @see urn:urn-smith:scenario-checking:definition:domain-facts
 */
export const DomainFactsSchema: v.GenericSchema<unknown, DomainFacts> = rt.define<DomainFacts>("urn:urn-smith:scenario-checking:definition:domain-facts", rt.object({ contract: rt.string(), operations: OperationFactsSchema, used: OperationFactsSchema, definitions: TextsSchema, rules: RuleFactsSchema, refusals: TextsSchema, conditions: TextsSchema, checks: TextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["contract", "operations", "used", "definitions", "rules", "refusals", "conditions", "checks"] }));

/**
 * The lines of each feature file of a domain, by its path
 *
 * @intent Holds the scenarios as the author writes them
 * @see urn:urn-smith:scenario-checking:definition:feature-texts
 */
export type FeatureTexts = { [key: string]: Texts } & v.Brand<"urn:urn-smith:scenario-checking:definition:feature-texts">;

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

/**
 * The facts of a domain and its feature files
 *
 * @intent Gives the checks of the features all that they read
 * @see urn:urn-smith:scenario-checking:definition:domain-features
 */
export const DomainFeaturesSchema: v.GenericSchema<unknown, DomainFeatures> = rt.define<DomainFeatures>("urn:urn-smith:scenario-checking:definition:domain-features", rt.object({ facts: DomainFactsSchema, texts: FeatureTextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["facts", "texts"] }));

/**
 * A problem of a feature file or of the scenarios of a domain, with its place, the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows, the lines of an example, and the lines below the fix, such as the cause or what the implementation gave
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
  details?: Texts;
};

/**
 * A problem of a feature file or of the scenarios of a domain, with its place, the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows, the lines of an example, and the lines below the fix, such as the cause or what the implementation gave
 *
 * @intent Tells an author what is wrong and how to fix it
 * @see urn:urn-smith:scenario-checking:definition:found-problem
 */
export type FoundProblem = FoundProblemFields & v.Brand<"urn:urn-smith:scenario-checking:definition:found-problem">;

/**
 * A problem of a feature file or of the scenarios of a domain, with its place, the rule that it breaks, its message and its fix. It may also have what the author wrote, what the place allows, the lines of an example, and the lines below the fix, such as the cause or what the implementation gave
 *
 * @intent Tells an author what is wrong and how to fix it
 * @see urn:urn-smith:scenario-checking:definition:found-problem
 */
export const FoundProblemSchema: v.GenericSchema<unknown, FoundProblem> = rt.define<FoundProblem>("urn:urn-smith:scenario-checking:definition:found-problem", rt.object({ place: rt.string(), rule: rt.string(), message: rt.string(), fix: rt.string(), found: rt.string(), allowed: rt.string(), example: TextsSchema, details: TextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["place", "rule", "message", "fix"] }));

/**
 * Each problem of the features of a domain, in order
 *
 * @intent Types the output of problems-of-features
 * @see urn:urn-smith:scenario-checking:definition:found-problems
 */
export type FoundProblems = FoundProblem[] & v.Brand<"urn:urn-smith:scenario-checking:definition:found-problems">;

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

/**
 * The feature that a file holds, with only the scenarios that have the correct form. It has no feature when no scenario has the correct form
 *
 * @intent Types the output of feature-in-text
 * @see urn:urn-smith:scenario-checking:definition:feature-read
 */
export const FeatureReadSchema: v.GenericSchema<unknown, FeatureRead> = rt.define<FeatureRead>("urn:urn-smith:scenario-checking:definition:feature-read", rt.object({ feature: FeatureSchema }));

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

/**
 * The text of a waivers file to check
 *
 * @intent Types the input of the check of a waivers file
 * @see urn:urn-smith:scenario-checking:definition:waivers-check-input
 */
export const WaiversCheckInputSchema: v.GenericSchema<unknown, WaiversCheckInput> = rt.define<WaiversCheckInput>("urn:urn-smith:scenario-checking:definition:waivers-check-input", rt.object({ value: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

/**
 * One refusal of a value, with the rule that refuses, the path of the part in the value, the message and the fix
 *
 * @intent Tells why a value does not fit its type
 * @see urn:urn-smith:scenario-checking:definition:issue-seen
 */
export type IssueSeenFields = {
  rule: string;
  at: string;
  message: string;
  fix: string;
};

/**
 * One refusal of a value, with the rule that refuses, the path of the part in the value, the message and the fix
 *
 * @intent Tells why a value does not fit its type
 * @see urn:urn-smith:scenario-checking:definition:issue-seen
 */
export type IssueSeen = IssueSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:issue-seen">;

/**
 * One refusal of a value, with the rule that refuses, the path of the part in the value, the message and the fix
 *
 * @intent Tells why a value does not fit its type
 * @see urn:urn-smith:scenario-checking:definition:issue-seen
 */
export const IssueSeenSchema: v.GenericSchema<unknown, IssueSeen> = rt.define<IssueSeen>("urn:urn-smith:scenario-checking:definition:issue-seen", rt.object({ rule: rt.string(), at: rt.string(), message: rt.string(), fix: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["rule", "at", "message", "fix"] }));

/**
 * The refusals of a value, in order
 *
 * @intent Holds each reason that a value does not fit
 * @see urn:urn-smith:scenario-checking:definition:issues-seen
 */
export type IssuesSeen = IssueSeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:issues-seen">;

/**
 * The refusals of a value, in order
 *
 * @intent Holds each reason that a value does not fit
 * @see urn:urn-smith:scenario-checking:definition:issues-seen
 */
export const IssuesSeenSchema: v.GenericSchema<unknown, IssuesSeen> = rt.define<IssuesSeen>("urn:urn-smith:scenario-checking:definition:issues-seen", rt.list(IssueSeenSchema));

/**
 * What test saw when it read and checked a value. It has the source of each number, each refusal, whether a check that it needs is not written, and the fault when the text is not one YAML value
 *
 * @intent Lets the rules judge a value without a parse
 * @see urn:urn-smith:scenario-checking:definition:value-seen
 */
export type ValueSeenFields = {
  numbers: Texts;
  issues: IssuesSeen;
  unwritten: boolean;
  fault?: string;
};

/**
 * What test saw when it read and checked a value. It has the source of each number, each refusal, whether a check that it needs is not written, and the fault when the text is not one YAML value
 *
 * @intent Lets the rules judge a value without a parse
 * @see urn:urn-smith:scenario-checking:definition:value-seen
 */
export type ValueSeen = ValueSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:value-seen">;

/**
 * What test saw when it read and checked a value. It has the source of each number, each refusal, whether a check that it needs is not written, and the fault when the text is not one YAML value
 *
 * @intent Lets the rules judge a value without a parse
 * @see urn:urn-smith:scenario-checking:definition:value-seen
 */
export const ValueSeenSchema: v.GenericSchema<unknown, ValueSeen> = rt.define<ValueSeen>("urn:urn-smith:scenario-checking:definition:value-seen", rt.object({ numbers: TextsSchema, issues: IssuesSeenSchema, unwritten: rt.boolean(), fault: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["numbers", "issues", "unwritten"] }));

/**
 * What an operation threw. It has the message, the refusals, whether the implementation refused in the operation itself, and whether an operation that it needs is not written. A failure of the contract also has its operation and its reason
 *
 * @intent Tells a declared failure from an error of the implementation
 * @see urn:urn-smith:scenario-checking:definition:error-seen
 */
export type ErrorSeenFields = {
  message: string;
  issues: IssuesSeen;
  refused: boolean;
  unwritten: boolean;
  operation?: string;
  reason?: string;
};

/**
 * What an operation threw. It has the message, the refusals, whether the implementation refused in the operation itself, and whether an operation that it needs is not written. A failure of the contract also has its operation and its reason
 *
 * @intent Tells a declared failure from an error of the implementation
 * @see urn:urn-smith:scenario-checking:definition:error-seen
 */
export type ErrorSeen = ErrorSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:error-seen">;

/**
 * What an operation threw. It has the message, the refusals, whether the implementation refused in the operation itself, and whether an operation that it needs is not written. A failure of the contract also has its operation and its reason
 *
 * @intent Tells a declared failure from an error of the implementation
 * @see urn:urn-smith:scenario-checking:definition:error-seen
 */
export const ErrorSeenSchema: v.GenericSchema<unknown, ErrorSeen> = rt.define<ErrorSeen>("urn:urn-smith:scenario-checking:definition:error-seen", rt.object({ message: rt.string(), issues: IssuesSeenSchema, refused: rt.boolean(), unwritten: rt.boolean(), operation: rt.string(), reason: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["message", "issues", "refused", "unwritten"] }));

/**
 * The result of a call as YAML
 *
 * @intent Holds what an implementation gave
 * @see urn:urn-smith:scenario-checking:definition:result-seen
 */
export type ResultSeenFields = {
  result: string;
};

/**
 * The result of a call as YAML
 *
 * @intent Holds what an implementation gave
 * @see urn:urn-smith:scenario-checking:definition:result-seen
 */
export type ResultSeen = ResultSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:result-seen">;

/**
 * The result of a call as YAML
 *
 * @intent Holds what an implementation gave
 * @see urn:urn-smith:scenario-checking:definition:result-seen
 */
export const ResultSeenSchema: v.GenericSchema<unknown, ResultSeen> = rt.define<ResultSeen>("urn:urn-smith:scenario-checking:definition:result-seen", rt.object({ result: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["result"] }));

/**
 * How one call ended, which is with a result or with an error
 *
 * @intent Tells a result from an error
 * @see urn:urn-smith:scenario-checking:definition:end-seen
 */
export type EndSeen = (({ kind: "gave" } & ResultSeen) | ({ kind: "threw" } & ErrorSeen)) & v.Brand<"urn:urn-smith:scenario-checking:definition:end-seen">;

/**
 * How one call ended, which is with a result or with an error
 *
 * @intent Tells a result from an error
 * @see urn:urn-smith:scenario-checking:definition:end-seen
 */
export const EndSeenSchema: v.GenericSchema<unknown, EndSeen> = rt.define<EndSeen>("urn:urn-smith:scenario-checking:definition:end-seen", rt.unionByTag("kind", { gave: ResultSeenSchema, threw: ErrorSeenSchema }));

/**
 * How two calls with the same input ended
 *
 * @intent Shows whether the implementation keeps a value between calls
 * @see urn:urn-smith:scenario-checking:definition:calls-seen
 */
export type CallsSeenFields = {
  first: EndSeen;
  second: EndSeen;
};

/**
 * How two calls with the same input ended
 *
 * @intent Shows whether the implementation keeps a value between calls
 * @see urn:urn-smith:scenario-checking:definition:calls-seen
 */
export type CallsSeen = CallsSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:calls-seen">;

/**
 * How two calls with the same input ended
 *
 * @intent Shows whether the implementation keeps a value between calls
 * @see urn:urn-smith:scenario-checking:definition:calls-seen
 */
export const CallsSeenSchema: v.GenericSchema<unknown, CallsSeen> = rt.define<CallsSeen>("urn:urn-smith:scenario-checking:definition:calls-seen", rt.object({ first: EndSeenSchema, second: EndSeenSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["first", "second"] }));

/**
 * The name of the output that the guards of an operation pick
 *
 * @intent Holds what the guards gave
 * @see urn:urn-smith:scenario-checking:definition:output-seen
 */
export type OutputSeenFields = {
  output: string;
};

/**
 * The name of the output that the guards of an operation pick
 *
 * @intent Holds what the guards gave
 * @see urn:urn-smith:scenario-checking:definition:output-seen
 */
export type OutputSeen = OutputSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:output-seen">;

/**
 * The name of the output that the guards of an operation pick
 *
 * @intent Holds what the guards gave
 * @see urn:urn-smith:scenario-checking:definition:output-seen
 */
export const OutputSeenSchema: v.GenericSchema<unknown, OutputSeen> = rt.define<OutputSeen>("urn:urn-smith:scenario-checking:definition:output-seen", rt.object({ output: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["output"] }));

/**
 * What the guards of an operation gave for an input, which is an output or the error of a guard
 *
 * @intent Shows which output the implementation picks
 * @see urn:urn-smith:scenario-checking:definition:pick-seen
 */
export type PickSeen = (({ kind: "gave" } & OutputSeen) | ({ kind: "threw" } & ErrorSeen)) & v.Brand<"urn:urn-smith:scenario-checking:definition:pick-seen">;

/**
 * What the guards of an operation gave for an input, which is an output or the error of a guard
 *
 * @intent Shows which output the implementation picks
 * @see urn:urn-smith:scenario-checking:definition:pick-seen
 */
export const PickSeenSchema: v.GenericSchema<unknown, PickSeen> = rt.define<PickSeen>("urn:urn-smith:scenario-checking:definition:pick-seen", rt.unionByTag("kind", { gave: OutputSeenSchema, threw: ErrorSeenSchema }));

/**
 * What the rules of a run need from an operation. It has the URN, the outputs, the operations that its guards name, the rules that it checks, and the definition that they apply to when it is a check
 *
 * @intent Lets the rules judge a run without a read of the contract
 * @see urn:urn-smith:scenario-checking:definition:operation-seen
 */
export type OperationSeenFields = {
  urn: string;
  outputs: OutputFacts;
  conditions: Texts;
  checks: Texts;
  definition?: string;
};

/**
 * What the rules of a run need from an operation. It has the URN, the outputs, the operations that its guards name, the rules that it checks, and the definition that they apply to when it is a check
 *
 * @intent Lets the rules judge a run without a read of the contract
 * @see urn:urn-smith:scenario-checking:definition:operation-seen
 */
export type OperationSeen = OperationSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:operation-seen">;

/**
 * What the rules of a run need from an operation. It has the URN, the outputs, the operations that its guards name, the rules that it checks, and the definition that they apply to when it is a check
 *
 * @intent Lets the rules judge a run without a read of the contract
 * @see urn:urn-smith:scenario-checking:definition:operation-seen
 */
export const OperationSeenSchema: v.GenericSchema<unknown, OperationSeen> = rt.define<OperationSeen>("urn:urn-smith:scenario-checking:definition:operation-seen", rt.object({ urn: rt.string(), outputs: OutputFactsSchema, conditions: TextsSchema, checks: TextsSchema, definition: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["urn", "outputs", "conditions", "checks"] }));

/**
 * One scenario of a feature file, with what test saw when it ran the scenario. A part that test did not need is not there
 *
 * @intent Gives the rules each scenario and its run
 * @see urn:urn-smith:scenario-checking:definition:scenario-seen
 */
export type ScenarioSeenFields = {
  path: string;
  scenario: Scenario;
  operation: OperationSeen;
  given: ValueSeen;
  expected?: ValueSeen;
  picked?: PickSeen;
  calls?: CallsSeen;
  kept?: ValueSeen;
};

/**
 * One scenario of a feature file, with what test saw when it ran the scenario. A part that test did not need is not there
 *
 * @intent Gives the rules each scenario and its run
 * @see urn:urn-smith:scenario-checking:definition:scenario-seen
 */
export type ScenarioSeen = ScenarioSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:scenario-seen">;

/**
 * One scenario of a feature file, with what test saw when it ran the scenario. A part that test did not need is not there
 *
 * @intent Gives the rules each scenario and its run
 * @see urn:urn-smith:scenario-checking:definition:scenario-seen
 */
export const ScenarioSeenSchema: v.GenericSchema<unknown, ScenarioSeen> = rt.define<ScenarioSeen>("urn:urn-smith:scenario-checking:definition:scenario-seen", rt.object({ path: rt.string(), scenario: ScenarioSchema, operation: OperationSeenSchema, given: ValueSeenSchema, expected: ValueSeenSchema, picked: PickSeenSchema, calls: CallsSeenSchema, kept: ValueSeenSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "scenario", "operation", "given"] }));

/**
 * The scenarios of a domain with their runs, in order
 *
 * @intent Holds each scenario that test ran
 * @see urn:urn-smith:scenario-checking:definition:scenarios-seen
 */
export type ScenariosSeen = ScenarioSeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:scenarios-seen">;

/**
 * The scenarios of a domain with their runs, in order
 *
 * @intent Holds each scenario that test ran
 * @see urn:urn-smith:scenario-checking:definition:scenarios-seen
 */
export const ScenariosSeenSchema: v.GenericSchema<unknown, ScenariosSeen> = rt.define<ScenariosSeen>("urn:urn-smith:scenario-checking:definition:scenarios-seen", rt.list(ScenarioSeenSchema));

/**
 * One generated input as text, with whether it fits the type of the input, and what test saw when it ran the operation on it
 *
 * @intent Gives the rules each generated input and its run
 * @see urn:urn-smith:scenario-checking:definition:input-seen
 */
export type InputSeenFields = {
  text: string;
  fits: boolean;
  calls: CallsSeen;
  picked?: PickSeen;
  kept?: ValueSeen;
};

/**
 * One generated input as text, with whether it fits the type of the input, and what test saw when it ran the operation on it
 *
 * @intent Gives the rules each generated input and its run
 * @see urn:urn-smith:scenario-checking:definition:input-seen
 */
export type InputSeen = InputSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:input-seen">;

/**
 * One generated input as text, with whether it fits the type of the input, and what test saw when it ran the operation on it
 *
 * @intent Gives the rules each generated input and its run
 * @see urn:urn-smith:scenario-checking:definition:input-seen
 */
export const InputSeenSchema: v.GenericSchema<unknown, InputSeen> = rt.define<InputSeen>("urn:urn-smith:scenario-checking:definition:input-seen", rt.object({ text: rt.string(), fits: rt.boolean(), calls: CallsSeenSchema, picked: PickSeenSchema, kept: ValueSeenSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["text", "fits", "calls"] }));

/**
 * The generated inputs of an operation with their runs, in order
 *
 * @intent Holds each input that the generator made
 * @see urn:urn-smith:scenario-checking:definition:inputs-seen
 */
export type InputsSeen = InputSeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:inputs-seen">;

/**
 * The generated inputs of an operation with their runs, in order
 *
 * @intent Holds each input that the generator made
 * @see urn:urn-smith:scenario-checking:definition:inputs-seen
 */
export const InputsSeenSchema: v.GenericSchema<unknown, InputsSeen> = rt.define<InputsSeen>("urn:urn-smith:scenario-checking:definition:inputs-seen", rt.list(InputSeenSchema));

/**
 * The generated inputs of one operation. It has the place of the operation, whether the generator was in time, and the numbers of inputs that the scenarios gave, that the rules refused and that the generator made
 *
 * @intent Gives the rules of the property run all that they read
 * @see urn:urn-smith:scenario-checking:definition:property-seen
 */
export type PropertySeenFields = {
  place: string;
  operation: OperationSeen;
  "in-time": boolean;
  own: core.Count;
  refused: core.Count;
  made: core.Count;
  inputs: InputsSeen;
};

/**
 * The generated inputs of one operation. It has the place of the operation, whether the generator was in time, and the numbers of inputs that the scenarios gave, that the rules refused and that the generator made
 *
 * @intent Gives the rules of the property run all that they read
 * @see urn:urn-smith:scenario-checking:definition:property-seen
 */
export type PropertySeen = PropertySeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:property-seen">;

/**
 * The generated inputs of one operation. It has the place of the operation, whether the generator was in time, and the numbers of inputs that the scenarios gave, that the rules refused and that the generator made
 *
 * @intent Gives the rules of the property run all that they read
 * @see urn:urn-smith:scenario-checking:definition:property-seen
 */
export const PropertySeenSchema: v.GenericSchema<unknown, PropertySeen> = rt.define<PropertySeen>("urn:urn-smith:scenario-checking:definition:property-seen", rt.object({ place: rt.string(), operation: OperationSeenSchema, "in-time": rt.boolean(), own: core.CountSchema, refused: core.CountSchema, made: core.CountSchema, inputs: InputsSeenSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["place", "operation", "in-time", "own", "refused", "made", "inputs"] }));

/**
 * The property run of each operation, in order
 *
 * @intent Holds each operation that ran on generated inputs
 * @see urn:urn-smith:scenario-checking:definition:properties-seen
 */
export type PropertiesSeen = PropertySeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:properties-seen">;

/**
 * The property run of each operation, in order
 *
 * @intent Holds each operation that ran on generated inputs
 * @see urn:urn-smith:scenario-checking:definition:properties-seen
 */
export const PropertiesSeenSchema: v.GenericSchema<unknown, PropertiesSeen> = rt.define<PropertiesSeen>("urn:urn-smith:scenario-checking:definition:properties-seen", rt.list(PropertySeenSchema));

/**
 * A file that build writes, and whether it is there
 *
 * @intent Tells whether the scenarios can run
 * @see urn:urn-smith:scenario-checking:definition:built-seen
 */
export type BuiltSeenFields = {
  path: string;
  present: boolean;
};

/**
 * A file that build writes, and whether it is there
 *
 * @intent Tells whether the scenarios can run
 * @see urn:urn-smith:scenario-checking:definition:built-seen
 */
export type BuiltSeen = BuiltSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:built-seen">;

/**
 * A file that build writes, and whether it is there
 *
 * @intent Tells whether the scenarios can run
 * @see urn:urn-smith:scenario-checking:definition:built-seen
 */
export const BuiltSeenSchema: v.GenericSchema<unknown, BuiltSeen> = rt.define<BuiltSeen>("urn:urn-smith:scenario-checking:definition:built-seen", rt.object({ path: rt.string(), present: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "present"] }));

/**
 * The files that build writes for a domain, in order
 *
 * @intent Holds each file that the scenarios need
 * @see urn:urn-smith:scenario-checking:definition:built-files-seen
 */
export type BuiltFilesSeen = BuiltSeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:built-files-seen">;

/**
 * The files that build writes for a domain, in order
 *
 * @intent Holds each file that the scenarios need
 * @see urn:urn-smith:scenario-checking:definition:built-files-seen
 */
export const BuiltFilesSeenSchema: v.GenericSchema<unknown, BuiltFilesSeen> = rt.define<BuiltFilesSeen>("urn:urn-smith:scenario-checking:definition:built-files-seen", rt.list(BuiltSeenSchema));

/**
 * A file that test loaded, with whether it is there, whether a person or an agent writes it, and the cause when it did not load
 *
 * @intent Tells which file stops the scenarios
 * @see urn:urn-smith:scenario-checking:definition:load-seen
 */
export type LoadSeenFields = {
  path: string;
  present: boolean;
  written: boolean;
  cause?: string;
};

/**
 * A file that test loaded, with whether it is there, whether a person or an agent writes it, and the cause when it did not load
 *
 * @intent Tells which file stops the scenarios
 * @see urn:urn-smith:scenario-checking:definition:load-seen
 */
export type LoadSeen = LoadSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:load-seen">;

/**
 * A file that test loaded, with whether it is there, whether a person or an agent writes it, and the cause when it did not load
 *
 * @intent Tells which file stops the scenarios
 * @see urn:urn-smith:scenario-checking:definition:load-seen
 */
export const LoadSeenSchema: v.GenericSchema<unknown, LoadSeen> = rt.define<LoadSeen>("urn:urn-smith:scenario-checking:definition:load-seen", rt.object({ path: rt.string(), present: rt.boolean(), written: rt.boolean(), cause: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "present", "written"] }));

/**
 * The files that test loaded, in order
 *
 * @intent Holds each load up to the first that failed
 * @see urn:urn-smith:scenario-checking:definition:loads-seen
 */
export type LoadsSeen = LoadSeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:loads-seen">;

/**
 * The files that test loaded, in order
 *
 * @intent Holds each load up to the first that failed
 * @see urn:urn-smith:scenario-checking:definition:loads-seen
 */
export const LoadsSeenSchema: v.GenericSchema<unknown, LoadsSeen> = rt.define<LoadsSeen>("urn:urn-smith:scenario-checking:definition:loads-seen", rt.list(LoadSeenSchema));

/**
 * An implementation, and its operations that are not written yet
 *
 * @intent Tells an author which operations to write
 * @see urn:urn-smith:scenario-checking:definition:unwritten-seen
 */
export type UnwrittenSeenFields = {
  path: string;
  operations: Texts;
};

/**
 * An implementation, and its operations that are not written yet
 *
 * @intent Tells an author which operations to write
 * @see urn:urn-smith:scenario-checking:definition:unwritten-seen
 */
export type UnwrittenSeen = UnwrittenSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:unwritten-seen">;

/**
 * An implementation, and its operations that are not written yet
 *
 * @intent Tells an author which operations to write
 * @see urn:urn-smith:scenario-checking:definition:unwritten-seen
 */
export const UnwrittenSeenSchema: v.GenericSchema<unknown, UnwrittenSeen> = rt.define<UnwrittenSeen>("urn:urn-smith:scenario-checking:definition:unwritten-seen", rt.object({ path: rt.string(), operations: TextsSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "operations"] }));

/**
 * Each implementation that has an operation that is not written
 *
 * @intent Holds the work that is left
 * @see urn:urn-smith:scenario-checking:definition:all-unwritten-seen
 */
export type AllUnwrittenSeen = UnwrittenSeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:all-unwritten-seen">;

/**
 * Each implementation that has an operation that is not written
 *
 * @intent Holds the work that is left
 * @see urn:urn-smith:scenario-checking:definition:all-unwritten-seen
 */
export const AllUnwrittenSeenSchema: v.GenericSchema<unknown, AllUnwrittenSeen> = rt.define<AllUnwrittenSeen>("urn:urn-smith:scenario-checking:definition:all-unwritten-seen", rt.list(UnwrittenSeenSchema));

/**
 * The folder of a domain, with its contract, the files that build writes, the loads and the operations that are not written
 *
 * @intent Gives the rules of the folder all that they read
 * @see urn:urn-smith:scenario-checking:definition:folder-seen
 */
export type FolderSeenFields = {
  folder: string;
  contract: string;
  built: BuiltFilesSeen;
  loads: LoadsSeen;
  unwritten: AllUnwrittenSeen;
};

/**
 * The folder of a domain, with its contract, the files that build writes, the loads and the operations that are not written
 *
 * @intent Gives the rules of the folder all that they read
 * @see urn:urn-smith:scenario-checking:definition:folder-seen
 */
export type FolderSeen = FolderSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:folder-seen">;

/**
 * The folder of a domain, with its contract, the files that build writes, the loads and the operations that are not written
 *
 * @intent Gives the rules of the folder all that they read
 * @see urn:urn-smith:scenario-checking:definition:folder-seen
 */
export const FolderSeenSchema: v.GenericSchema<unknown, FolderSeen> = rt.define<FolderSeen>("urn:urn-smith:scenario-checking:definition:folder-seen", rt.object({ folder: rt.string(), contract: rt.string(), built: BuiltFilesSeenSchema, loads: LoadsSeenSchema, unwritten: AllUnwrittenSeenSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folder", "contract", "built", "loads", "unwritten"] }));

/**
 * An import of a module. It has the path of the module when it is relative, whether that is beside the implementation, whether the gate can follow the import, and whether the gate has the text of the module
 *
 * @intent Tells an import of a pure file from other imports
 * @see urn:urn-smith:scenario-checking:definition:module-use
 */
export type ModuleUseFields = {
  target?: string;
  beside: boolean;
  follows: boolean;
  known: boolean;
};

/**
 * An import of a module. It has the path of the module when it is relative, whether that is beside the implementation, whether the gate can follow the import, and whether the gate has the text of the module
 *
 * @intent Tells an import of a pure file from other imports
 * @see urn:urn-smith:scenario-checking:definition:module-use
 */
export type ModuleUse = ModuleUseFields & v.Brand<"urn:urn-smith:scenario-checking:definition:module-use">;

/**
 * An import of a module. It has the path of the module when it is relative, whether that is beside the implementation, whether the gate can follow the import, and whether the gate has the text of the module
 *
 * @intent Tells an import of a pure file from other imports
 * @see urn:urn-smith:scenario-checking:definition:module-use
 */
export const ModuleUseSchema: v.GenericSchema<unknown, ModuleUse> = rt.define<ModuleUse>("urn:urn-smith:scenario-checking:definition:module-use", rt.object({ target: rt.string(), beside: rt.boolean(), follows: rt.boolean(), known: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["beside", "follows", "known"] }));

/**
 * A name in the code
 *
 * @intent Gives the rule of the pure subset one name to judge
 * @see urn:urn-smith:scenario-checking:definition:name-use
 */
export type NameUseFields = {
  name: string;
};

/**
 * A name in the code
 *
 * @intent Gives the rule of the pure subset one name to judge
 * @see urn:urn-smith:scenario-checking:definition:name-use
 */
export type NameUse = NameUseFields & v.Brand<"urn:urn-smith:scenario-checking:definition:name-use">;

/**
 * A name in the code
 *
 * @intent Gives the rule of the pure subset one name to judge
 * @see urn:urn-smith:scenario-checking:definition:name-use
 */
export const NameUseSchema: v.GenericSchema<unknown, NameUse> = rt.define<NameUse>("urn:urn-smith:scenario-checking:definition:name-use", rt.object({ name: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name"] }));

/**
 * A name from outside the file, and the member that the code reads from it
 *
 * @intent Tells a pure member of a global from an impure member
 * @see urn:urn-smith:scenario-checking:definition:read-use
 */
export type ReadUseFields = {
  name: string;
  member: string;
};

/**
 * A name from outside the file, and the member that the code reads from it
 *
 * @intent Tells a pure member of a global from an impure member
 * @see urn:urn-smith:scenario-checking:definition:read-use
 */
export type ReadUse = ReadUseFields & v.Brand<"urn:urn-smith:scenario-checking:definition:read-use">;

/**
 * A name from outside the file, and the member that the code reads from it
 *
 * @intent Tells a pure member of a global from an impure member
 * @see urn:urn-smith:scenario-checking:definition:read-use
 */
export const ReadUseSchema: v.GenericSchema<unknown, ReadUse> = rt.define<ReadUse>("urn:urn-smith:scenario-checking:definition:read-use", rt.object({ name: rt.string(), member: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name", "member"] }));

/**
 * A text in the code, and whether it is the key of a member
 *
 * @intent Finds a key that reaches an impure member
 * @see urn:urn-smith:scenario-checking:definition:text-use
 */
export type TextUseFields = {
  text: string;
  key: boolean;
};

/**
 * A text in the code, and whether it is the key of a member
 *
 * @intent Finds a key that reaches an impure member
 * @see urn:urn-smith:scenario-checking:definition:text-use
 */
export type TextUse = TextUseFields & v.Brand<"urn:urn-smith:scenario-checking:definition:text-use">;

/**
 * A text in the code, and whether it is the key of a member
 *
 * @intent Finds a key that reaches an impure member
 * @see urn:urn-smith:scenario-checking:definition:text-use
 */
export const TextUseSchema: v.GenericSchema<unknown, TextUse> = rt.define<TextUse>("urn:urn-smith:scenario-checking:definition:text-use", rt.object({ text: rt.string(), key: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["text", "key"] }));

/**
 * A computed key or a power, and whether its type is the number type that the pure subset needs
 *
 * @intent Finds a key or a power that only its type shows as impure
 * @see urn:urn-smith:scenario-checking:definition:typed-use
 */
export type TypedUseFields = {
  fits: boolean;
};

/**
 * A computed key or a power, and whether its type is the number type that the pure subset needs
 *
 * @intent Finds a key or a power that only its type shows as impure
 * @see urn:urn-smith:scenario-checking:definition:typed-use
 */
export type TypedUse = TypedUseFields & v.Brand<"urn:urn-smith:scenario-checking:definition:typed-use">;

/**
 * A computed key or a power, and whether its type is the number type that the pure subset needs
 *
 * @intent Finds a key or a power that only its type shows as impure
 * @see urn:urn-smith:scenario-checking:definition:typed-use
 */
export const TypedUseSchema: v.GenericSchema<unknown, TypedUse> = rt.define<TypedUse>("urn:urn-smith:scenario-checking:definition:typed-use", rt.object({ fits: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["fits"] }));

/**
 * A construct that is never pure, with its name
 *
 * @intent Refuses a construct such as a debugger statement or a variable that keeps a value between calls
 * @see urn:urn-smith:scenario-checking:definition:construct-use
 */
export type ConstructUseFields = {
  name: string;
};

/**
 * A construct that is never pure, with its name
 *
 * @intent Refuses a construct such as a debugger statement or a variable that keeps a value between calls
 * @see urn:urn-smith:scenario-checking:definition:construct-use
 */
export type ConstructUse = ConstructUseFields & v.Brand<"urn:urn-smith:scenario-checking:definition:construct-use">;

/**
 * A construct that is never pure, with its name
 *
 * @intent Refuses a construct such as a debugger statement or a variable that keeps a value between calls
 * @see urn:urn-smith:scenario-checking:definition:construct-use
 */
export const ConstructUseSchema: v.GenericSchema<unknown, ConstructUse> = rt.define<ConstructUse>("urn:urn-smith:scenario-checking:definition:construct-use", rt.object({ name: rt.string() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["name"] }));

/**
 * One use in the code. It is a module, a name that the file declares, the name of a member, a name from outside that the code calls, makes, reads or takes as a value, a text, a typed operation or a construct that is never pure
 *
 * @intent Gives the rule of the pure subset one thing to judge
 * @see urn:urn-smith:scenario-checking:definition:code-use
 */
export type CodeUse = (({ kind: "module" } & ModuleUse) | ({ kind: "own-name" } & NameUse) | ({ kind: "member-name" } & NameUse) | ({ kind: "called-name" } & NameUse) | ({ kind: "made-name" } & NameUse) | ({ kind: "read-name" } & ReadUse) | ({ kind: "value-name" } & NameUse) | ({ kind: "text" } & TextUse) | ({ kind: "typed" } & TypedUse) | ({ kind: "construct" } & ConstructUse)) & v.Brand<"urn:urn-smith:scenario-checking:definition:code-use">;

/**
 * One use in the code. It is a module, a name that the file declares, the name of a member, a name from outside that the code calls, makes, reads or takes as a value, a text, a typed operation or a construct that is never pure
 *
 * @intent Gives the rule of the pure subset one thing to judge
 * @see urn:urn-smith:scenario-checking:definition:code-use
 */
export const CodeUseSchema: v.GenericSchema<unknown, CodeUse> = rt.define<CodeUse>("urn:urn-smith:scenario-checking:definition:code-use", rt.unionByTag("kind", { module: ModuleUseSchema, "own-name": NameUseSchema, "member-name": NameUseSchema, "called-name": NameUseSchema, "made-name": NameUseSchema, "read-name": ReadUseSchema, "value-name": NameUseSchema, text: TextUseSchema, typed: TypedUseSchema, construct: ConstructUseSchema }));

/**
 * A use in the code of an implementation, with its file, its line and its text
 *
 * @intent Gives each impure use its place
 * @see urn:urn-smith:scenario-checking:definition:use-seen
 */
export type UseSeenFields = {
  path: string;
  line: LineNumber;
  text: string;
  use: CodeUse;
};

/**
 * A use in the code of an implementation, with its file, its line and its text
 *
 * @intent Gives each impure use its place
 * @see urn:urn-smith:scenario-checking:definition:use-seen
 */
export type UseSeen = UseSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:use-seen">;

/**
 * A use in the code of an implementation, with its file, its line and its text
 *
 * @intent Gives each impure use its place
 * @see urn:urn-smith:scenario-checking:definition:use-seen
 */
export const UseSeenSchema: v.GenericSchema<unknown, UseSeen> = rt.define<UseSeen>("urn:urn-smith:scenario-checking:definition:use-seen", rt.object({ path: rt.string(), line: LineNumberSchema, text: rt.string(), use: CodeUseSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "line", "text", "use"] }));

/**
 * The uses in the code of one file, in the order that the gate reads them
 *
 * @intent Holds each use that the rule of the pure subset judges
 * @see urn:urn-smith:scenario-checking:definition:uses-seen
 */
export type UsesSeen = UseSeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:uses-seen">;

/**
 * The uses in the code of one file, in the order that the gate reads them
 *
 * @intent Holds each use that the rule of the pure subset judges
 * @see urn:urn-smith:scenario-checking:definition:uses-seen
 */
export const UsesSeenSchema: v.GenericSchema<unknown, UsesSeen> = rt.define<UsesSeen>("urn:urn-smith:scenario-checking:definition:uses-seen", rt.list(UseSeenSchema));

/**
 * One small change to the code. It has the file, the path that a message shows, the line, the function, the code before and after, the occurrence, and whether all scenarios passed with the change when they ran
 *
 * @intent Gives the mutation gate one change to judge
 * @see urn:urn-smith:scenario-checking:definition:mutant-seen
 */
export type MutantSeenFields = {
  path: string;
  shown: string;
  line: LineNumber;
  function: string;
  from: string;
  to: string;
  occurrence: LineNumber;
  survived?: boolean;
};

/**
 * One small change to the code. It has the file, the path that a message shows, the line, the function, the code before and after, the occurrence, and whether all scenarios passed with the change when they ran
 *
 * @intent Gives the mutation gate one change to judge
 * @see urn:urn-smith:scenario-checking:definition:mutant-seen
 */
export type MutantSeen = MutantSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:mutant-seen">;

/**
 * One small change to the code. It has the file, the path that a message shows, the line, the function, the code before and after, the occurrence, and whether all scenarios passed with the change when they ran
 *
 * @intent Gives the mutation gate one change to judge
 * @see urn:urn-smith:scenario-checking:definition:mutant-seen
 */
export const MutantSeenSchema: v.GenericSchema<unknown, MutantSeen> = rt.define<MutantSeen>("urn:urn-smith:scenario-checking:definition:mutant-seen", rt.object({ path: rt.string(), shown: rt.string(), line: LineNumberSchema, function: rt.string(), from: rt.string(), to: rt.string(), occurrence: LineNumberSchema, survived: rt.boolean() }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "shown", "line", "function", "from", "to", "occurrence"] }));

/**
 * The small changes to the code, in order
 *
 * @intent Holds each change that the mutation gate knows
 * @see urn:urn-smith:scenario-checking:definition:mutants-seen
 */
export type MutantsSeen = MutantSeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:mutants-seen">;

/**
 * The small changes to the code, in order
 *
 * @intent Holds each change that the mutation gate knows
 * @see urn:urn-smith:scenario-checking:definition:mutants-seen
 */
export const MutantsSeenSchema: v.GenericSchema<unknown, MutantsSeen> = rt.define<MutantsSeen>("urn:urn-smith:scenario-checking:definition:mutants-seen", rt.list(MutantSeenSchema));

/**
 * A waiver, and the path of the file that it names
 *
 * @intent Lets the gate compare the waiver with a change
 * @see urn:urn-smith:scenario-checking:definition:waiver-seen
 */
export type WaiverSeenFields = {
  path: string;
  waiver: Waiver;
};

/**
 * A waiver, and the path of the file that it names
 *
 * @intent Lets the gate compare the waiver with a change
 * @see urn:urn-smith:scenario-checking:definition:waiver-seen
 */
export type WaiverSeen = WaiverSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:waiver-seen">;

/**
 * A waiver, and the path of the file that it names
 *
 * @intent Lets the gate compare the waiver with a change
 * @see urn:urn-smith:scenario-checking:definition:waiver-seen
 */
export const WaiverSeenSchema: v.GenericSchema<unknown, WaiverSeen> = rt.define<WaiverSeen>("urn:urn-smith:scenario-checking:definition:waiver-seen", rt.object({ path: rt.string(), waiver: WaiverSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["path", "waiver"] }));

/**
 * The waivers of a domain, in order
 *
 * @intent Holds each change that a person accepts
 * @see urn:urn-smith:scenario-checking:definition:waivers-seen
 */
export type WaiversSeen = WaiverSeen[] & v.Brand<"urn:urn-smith:scenario-checking:definition:waivers-seen">;

/**
 * The waivers of a domain, in order
 *
 * @intent Holds each change that a person accepts
 * @see urn:urn-smith:scenario-checking:definition:waivers-seen
 */
export const WaiversSeenSchema: v.GenericSchema<unknown, WaiversSeen> = rt.define<WaiversSeen>("urn:urn-smith:scenario-checking:definition:waivers-seen", rt.list(WaiverSeenSchema));

/**
 * The waivers file with the lines of its malformed entries, its waivers, and the small changes to the code
 *
 * @intent Gives the rules of the mutation gate all that they read
 * @see urn:urn-smith:scenario-checking:definition:mutation-seen
 */
export type MutationSeenFields = {
  "waivers-file": string;
  malformed: LineNumbers;
  waivers: WaiversSeen;
  mutants: MutantsSeen;
};

/**
 * The waivers file with the lines of its malformed entries, its waivers, and the small changes to the code
 *
 * @intent Gives the rules of the mutation gate all that they read
 * @see urn:urn-smith:scenario-checking:definition:mutation-seen
 */
export type MutationSeen = MutationSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:mutation-seen">;

/**
 * The waivers file with the lines of its malformed entries, its waivers, and the small changes to the code
 *
 * @intent Gives the rules of the mutation gate all that they read
 * @see urn:urn-smith:scenario-checking:definition:mutation-seen
 */
export const MutationSeenSchema: v.GenericSchema<unknown, MutationSeen> = rt.define<MutationSeen>("urn:urn-smith:scenario-checking:definition:mutation-seen", rt.object({ "waivers-file": rt.string(), malformed: LineNumbersSchema, waivers: WaiversSeenSchema, mutants: MutantsSeenSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["waivers-file", "malformed", "waivers", "mutants"] }));

/**
 * What test saw in one run of a domain. It has the folder, the uses in the code, the scenarios, the generated inputs and the small changes
 *
 * @intent Lets the rules judge a run from facts alone
 * @see urn:urn-smith:scenario-checking:definition:run-seen
 */
export type RunSeenFields = {
  folder: FolderSeen;
  uses: UsesSeen;
  scenarios: ScenariosSeen;
  properties: PropertiesSeen;
  mutation: MutationSeen;
};

/**
 * What test saw in one run of a domain. It has the folder, the uses in the code, the scenarios, the generated inputs and the small changes
 *
 * @intent Lets the rules judge a run from facts alone
 * @see urn:urn-smith:scenario-checking:definition:run-seen
 */
export type RunSeen = RunSeenFields & v.Brand<"urn:urn-smith:scenario-checking:definition:run-seen">;

/**
 * What test saw in one run of a domain. It has the folder, the uses in the code, the scenarios, the generated inputs and the small changes
 *
 * @intent Lets the rules judge a run from facts alone
 * @see urn:urn-smith:scenario-checking:definition:run-seen
 */
export const RunSeenSchema: v.GenericSchema<unknown, RunSeen> = rt.define<RunSeen>("urn:urn-smith:scenario-checking:definition:run-seen", rt.object({ folder: FolderSeenSchema, uses: UsesSeenSchema, scenarios: ScenariosSeenSchema, properties: PropertiesSeenSchema, mutation: MutationSeenSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["folder", "uses", "scenarios", "properties", "mutation"] }));

/**
 * What test saw in a run to check
 *
 * @intent Types the input of the check of each rule that needs a run
 * @see urn:urn-smith:scenario-checking:definition:run-check-input
 */
export type RunCheckInputFields = {
  value: RunSeen;
};

/**
 * What test saw in a run to check
 *
 * @intent Types the input of the check of each rule that needs a run
 * @see urn:urn-smith:scenario-checking:definition:run-check-input
 */
export type RunCheckInput = RunCheckInputFields & v.Brand<"urn:urn-smith:scenario-checking:definition:run-check-input">;

/**
 * What test saw in a run to check
 *
 * @intent Types the input of the check of each rule that needs a run
 * @see urn:urn-smith:scenario-checking:definition:run-check-input
 */
export const RunCheckInputSchema: v.GenericSchema<unknown, RunCheckInput> = rt.define<RunCheckInput>("urn:urn-smith:scenario-checking:definition:run-check-input", rt.object({ value: RunSeenSchema }), rt.ruleCheck(core.requiredPropertiesRule, core.requiredPropertiesCheck$, { properties: ["value"] }));

export interface ScenarioCheckingImplementation {
  /**
   * True when the run does not break the rule output-keeps-rules
   *
   * @intent Checks the rule output-keeps-rules
   * @see urn:urn-smith:scenario-checking:operation:output-keeps-rules-check
   */
  outputKeepsRulesCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule built-files-present
   *
   * @intent Checks the rule built-files-present
   * @see urn:urn-smith:scenario-checking:operation:built-files-present-check
   */
  builtFilesPresentCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule built-files-load
   *
   * @intent Checks the rule built-files-load
   * @see urn:urn-smith:scenario-checking:operation:built-files-load-check
   */
  builtFilesLoadCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule implementation-present
   *
   * @intent Checks the rule implementation-present
   * @see urn:urn-smith:scenario-checking:operation:implementation-present-check
   */
  implementationPresentCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule implementation-returns
   *
   * @intent Checks the rule implementation-returns
   * @see urn:urn-smith:scenario-checking:operation:implementation-returns-check
   */
  implementationReturnsCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule same-output
   *
   * @intent Checks the rule same-output
   * @see urn:urn-smith:scenario-checking:operation:same-output-check
   */
  sameOutputCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the feature files and their scenarios do not break the rule plain-number
   *
   * @intent Checks the rule plain-number
   * @see urn:urn-smith:scenario-checking:operation:plain-number-check
   */
  plainNumberCheck(input: FeatureCheckInputFields): boolean;
  /**
   * True when the run does not break the rule generated-inputs-pass
   *
   * @intent Checks the rule generated-inputs-pass
   * @see urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check
   */
  generatedInputsPassCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule enough-generated-inputs
   *
   * @intent Checks the rule enough-generated-inputs
   * @see urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check
   */
  enoughGeneratedInputsCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule inputs-in-time
   *
   * @intent Checks the rule inputs-in-time
   * @see urn:urn-smith:scenario-checking:operation:inputs-in-time-check
   */
  inputsInTimeCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule pure-implementation
   *
   * @intent Checks the rule pure-implementation
   * @see urn:urn-smith:scenario-checking:operation:pure-implementation-check
   */
  pureImplementationCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule step-value-fits-type
   *
   * @intent Checks the rule step-value-fits-type
   * @see urn:urn-smith:scenario-checking:operation:step-value-fits-type-check
   */
  stepValueFitsTypeCheck(input: RunCheckInputFields): boolean;
  /**
   * True when the run does not break the rule passing-scenario
   *
   * @intent Checks the rule passing-scenario
   * @see urn:urn-smith:scenario-checking:operation:passing-scenario-check
   */
  passingScenarioCheck(input: RunCheckInputFields): boolean;
  /**
   * True when each step has the doc string that its kind needs, and the Then step fits the When step
   *
   * @intent Checks the rule scenario-shape
   * @see urn:urn-smith:scenario-checking:operation:scenario-shape-check
   */
  scenarioShapeCheck(input: ScenarioCheckInputFields): boolean;
  /**
   * True when the run does not break the rule killed-mutant
   *
   * @intent Checks the rule killed-mutant
   * @see urn:urn-smith:scenario-checking:operation:killed-mutant-check
   */
  killedMutantCheck(input: RunCheckInputFields): boolean;
  /**
   * True when each entry of the waivers file has the correct form
   *
   * @intent Checks the rule well-formed-waiver
   * @see urn:urn-smith:scenario-checking:operation:well-formed-waiver-check
   */
  wellFormedWaiverCheck(input: WaiversCheckInputFields): boolean;
  /**
   * True when the run does not break the rule needed-waiver
   *
   * @intent Checks the rule needed-waiver
   * @see urn:urn-smith:scenario-checking:operation:needed-waiver-check
   */
  neededWaiverCheck(input: RunCheckInputFields): boolean;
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
   * Each problem that the feature files of a domain have without a run. First each step or scenario with the wrong form, then each number that is not plain, then each condition, output and rule with no scenario
   *
   * @intent Lets a scenario read what test tells an author
   * @see urn:urn-smith:scenario-checking:operation:problems-of-features
   */
  problemsOfFeatures(input: FeatureCheckInputFields): FoundProblems;
  /**
   * The waivers of a file, and the line of each entry that does not have the correct form. A file with no entry has no waivers
   *
   * @intent Reads each waiver the same way for the mutation gate
   * @see urn:urn-smith:scenario-checking:operation:waivers-in-file
   */
  waiversInFile(input: WaiversCheckInputFields): WaiversRead;
  /**
   * The feature that a file holds. Each step has its line, its name and its doc string without the indent of the step
   *
   * @intent Reads each feature file the same way for the run, the coverage rules and the mutation gate
   * @see urn:urn-smith:scenario-checking:operation:feature-in-text
   */
  featureInText(input: FeatureTextInputFields): FeatureRead;
  /**
   * Each problem of a run. First the files, then the code, the scenarios, the generated inputs, the operations that are not written, the waivers and the small changes
   *
   * @intent Lets a scenario read what test tells an author
   * @see urn:urn-smith:scenario-checking:operation:problems-of-run
   */
  problemsOfRun(input: RunCheckInputFields): FoundProblems;
}

/**
 * True when the run does not break the rule output-keeps-rules
 *
 * @intent Checks the rule output-keeps-rules
 * @see urn:urn-smith:scenario-checking:operation:output-keeps-rules-check
 */
export function outputKeepsRulesCheck(input: RunCheckInputFields): boolean {
  return outputKeepsRulesCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:output-keeps-rules-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:output-keeps-rules-check
 */
export function outputKeepsRulesCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.outputKeepsRulesCheck(input), "urn:urn-smith:scenario-checking:operation:output-keeps-rules-check");
}

/**
 * True when the run does not break the rule built-files-present
 *
 * @intent Checks the rule built-files-present
 * @see urn:urn-smith:scenario-checking:operation:built-files-present-check
 */
export function builtFilesPresentCheck(input: RunCheckInputFields): boolean {
  return builtFilesPresentCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:built-files-present-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:built-files-present-check
 */
export function builtFilesPresentCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.builtFilesPresentCheck(input), "urn:urn-smith:scenario-checking:operation:built-files-present-check");
}

/**
 * True when the run does not break the rule built-files-load
 *
 * @intent Checks the rule built-files-load
 * @see urn:urn-smith:scenario-checking:operation:built-files-load-check
 */
export function builtFilesLoadCheck(input: RunCheckInputFields): boolean {
  return builtFilesLoadCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:built-files-load-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:built-files-load-check
 */
export function builtFilesLoadCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.builtFilesLoadCheck(input), "urn:urn-smith:scenario-checking:operation:built-files-load-check");
}

/**
 * True when the run does not break the rule implementation-present
 *
 * @intent Checks the rule implementation-present
 * @see urn:urn-smith:scenario-checking:operation:implementation-present-check
 */
export function implementationPresentCheck(input: RunCheckInputFields): boolean {
  return implementationPresentCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:implementation-present-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:implementation-present-check
 */
export function implementationPresentCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.implementationPresentCheck(input), "urn:urn-smith:scenario-checking:operation:implementation-present-check");
}

/**
 * True when the run does not break the rule implementation-returns
 *
 * @intent Checks the rule implementation-returns
 * @see urn:urn-smith:scenario-checking:operation:implementation-returns-check
 */
export function implementationReturnsCheck(input: RunCheckInputFields): boolean {
  return implementationReturnsCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:implementation-returns-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:implementation-returns-check
 */
export function implementationReturnsCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.implementationReturnsCheck(input), "urn:urn-smith:scenario-checking:operation:implementation-returns-check");
}

/**
 * True when the run does not break the rule same-output
 *
 * @intent Checks the rule same-output
 * @see urn:urn-smith:scenario-checking:operation:same-output-check
 */
export function sameOutputCheck(input: RunCheckInputFields): boolean {
  return sameOutputCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:same-output-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:same-output-check
 */
export function sameOutputCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.sameOutputCheck(input), "urn:urn-smith:scenario-checking:operation:same-output-check");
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
 * True when the run does not break the rule generated-inputs-pass
 *
 * @intent Checks the rule generated-inputs-pass
 * @see urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check
 */
export function generatedInputsPassCheck(input: RunCheckInputFields): boolean {
  return generatedInputsPassCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check
 */
export function generatedInputsPassCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.generatedInputsPassCheck(input), "urn:urn-smith:scenario-checking:operation:generated-inputs-pass-check");
}

/**
 * True when the run does not break the rule enough-generated-inputs
 *
 * @intent Checks the rule enough-generated-inputs
 * @see urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check
 */
export function enoughGeneratedInputsCheck(input: RunCheckInputFields): boolean {
  return enoughGeneratedInputsCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check
 */
export function enoughGeneratedInputsCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.enoughGeneratedInputsCheck(input), "urn:urn-smith:scenario-checking:operation:enough-generated-inputs-check");
}

/**
 * True when the run does not break the rule inputs-in-time
 *
 * @intent Checks the rule inputs-in-time
 * @see urn:urn-smith:scenario-checking:operation:inputs-in-time-check
 */
export function inputsInTimeCheck(input: RunCheckInputFields): boolean {
  return inputsInTimeCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:inputs-in-time-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:inputs-in-time-check
 */
export function inputsInTimeCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.inputsInTimeCheck(input), "urn:urn-smith:scenario-checking:operation:inputs-in-time-check");
}

/**
 * True when the run does not break the rule pure-implementation
 *
 * @intent Checks the rule pure-implementation
 * @see urn:urn-smith:scenario-checking:operation:pure-implementation-check
 */
export function pureImplementationCheck(input: RunCheckInputFields): boolean {
  return pureImplementationCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:pure-implementation-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:pure-implementation-check
 */
export function pureImplementationCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.pureImplementationCheck(input), "urn:urn-smith:scenario-checking:operation:pure-implementation-check");
}

/**
 * True when the run does not break the rule step-value-fits-type
 *
 * @intent Checks the rule step-value-fits-type
 * @see urn:urn-smith:scenario-checking:operation:step-value-fits-type-check
 */
export function stepValueFitsTypeCheck(input: RunCheckInputFields): boolean {
  return stepValueFitsTypeCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:step-value-fits-type-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:step-value-fits-type-check
 */
export function stepValueFitsTypeCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.stepValueFitsTypeCheck(input), "urn:urn-smith:scenario-checking:operation:step-value-fits-type-check");
}

/**
 * True when the run does not break the rule passing-scenario
 *
 * @intent Checks the rule passing-scenario
 * @see urn:urn-smith:scenario-checking:operation:passing-scenario-check
 */
export function passingScenarioCheck(input: RunCheckInputFields): boolean {
  return passingScenarioCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:passing-scenario-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:passing-scenario-check
 */
export function passingScenarioCheck$(input: RunCheckInputFields): boolean {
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
 * True when the run does not break the rule killed-mutant
 *
 * @intent Checks the rule killed-mutant
 * @see urn:urn-smith:scenario-checking:operation:killed-mutant-check
 */
export function killedMutantCheck(input: RunCheckInputFields): boolean {
  return killedMutantCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:killed-mutant-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:killed-mutant-check
 */
export function killedMutantCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.killedMutantCheck(input), "urn:urn-smith:scenario-checking:operation:killed-mutant-check");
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
 * True when the run does not break the rule needed-waiver
 *
 * @intent Checks the rule needed-waiver
 * @see urn:urn-smith:scenario-checking:operation:needed-waiver-check
 */
export function neededWaiverCheck(input: RunCheckInputFields): boolean {
  return neededWaiverCheck$(rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:needed-waiver-check")));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:scenario-checking:operation:needed-waiver-check
 */
export function neededWaiverCheck$(input: RunCheckInputFields): boolean {
  return rt.parseOrFail(rt.boolean(), implementation.neededWaiverCheck(input), "urn:urn-smith:scenario-checking:operation:needed-waiver-check");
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
 * Each problem that the feature files of a domain have without a run. First each step or scenario with the wrong form, then each number that is not plain, then each condition, output and rule with no scenario
 *
 * @intent Lets a scenario read what test tells an author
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
 * The feature that a file holds. Each step has its line, its name and its doc string without the indent of the step
 *
 * @intent Reads each feature file the same way for the run, the coverage rules and the mutation gate
 * @see urn:urn-smith:scenario-checking:operation:feature-in-text
 */
export function featureInText(input: FeatureTextInputFields): FeatureRead {
  input = rt.frozen(rt.parseOrFail(FeatureTextInputSchema, input, "urn:urn-smith:scenario-checking:operation:feature-in-text"));
  return rt.parseOrFail(FeatureReadSchema, implementation.featureInText(input), "urn:urn-smith:scenario-checking:operation:feature-in-text");
}

/**
 * Each problem of a run. First the files, then the code, the scenarios, the generated inputs, the operations that are not written, the waivers and the small changes
 *
 * @intent Lets a scenario read what test tells an author
 * @see urn:urn-smith:scenario-checking:operation:problems-of-run
 */
export function problemsOfRun(input: RunCheckInputFields): FoundProblems {
  input = rt.frozen(rt.parseOrFail(RunCheckInputSchema, input, "urn:urn-smith:scenario-checking:operation:problems-of-run"));
  return rt.parseOrFail(FoundProblemsSchema, implementation.problemsOfRun(input), "urn:urn-smith:scenario-checking:operation:problems-of-run");
}
