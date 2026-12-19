import * as v from "valibot";
import * as rt from "./runtime.ts";
import * as core from "./core.gen.ts";
import { implementation } from "./scenario-checking.implementation.ts";

/**
 * A scenario of an operation with a compiled body expects the value that the body gives
 *
 * @intent Shows a scenario that disagrees with the contract itself
 * @see urn:urn-smith:scenario-checking:rule:body-disagrees
 */
export const bodyDisagreesRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:body-disagrees",
  severity: "error",
  message: ["Must expect the value that the compiled body gives"],
  fix: ["Stop, and ask the person who owns the contract whether the body or the scenario is wrong"],
};

/**
 * The implementation gives an output that passes the rules of the output
 *
 * @intent Refuses an implementation that breaks the promise of its contract
 * @see urn:urn-smith:scenario-checking:rule:contract-violation
 */
export const contractViolationRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:contract-violation",
  severity: "error",
  message: ["Must give an output that passes the rules of the output"],
  fix: ["Change the implementation so that the output passes its rules"],
};

/**
 * The folder of a domain with features holds the files that build writes for the domain
 *
 * @intent Refuses to run scenarios against files that build has not written
 * @see urn:urn-smith:scenario-checking:rule:build-missing
 */
export const buildMissingRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:build-missing",
  severity: "error",
  message: ["Must have the files that build writes beside the contract"],
  fix: ["Run urn-smith build with --out set to the folder of the contract"],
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
 * Each number in a doc string of a feature file is a plain decimal, so that test reads it exactly
 *
 * @intent Refuses a number that test would read as a binary float, which can lose digits
 * @see urn:urn-smith:scenario-checking:rule:plain-number
 */
export const plainNumberRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:plain-number",
  severity: "error",
  message: ["Must write each number as a plain decimal, such as 1000"],
  fix: ["Write the number as digits with an optional minus and fraction"],
};

/**
 * The implementation gives an output that passes its rules for each generated input
 *
 * @intent Finds a wrong implementation that the scenarios miss
 * @see urn:urn-smith:scenario-checking:rule:property-failed
 */
export const propertyFailedRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:property-failed",
  severity: "error",
  message: ["Must give an output that passes its rules, and not throw, for each generated input"],
  fix: ["Add a scenario for the input below, then fix the implementation"],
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
  message: ["Must use only the pure subset: no other import, no impure global, no x[key], no constructor, no state"],
  fix: ["Import only the gen files and runtime, read keys with valueOf, take the clock or randomness as input, and keep no value between calls"],
};

/**
 * The doc string of each step is a value of the type that the step needs
 *
 * @intent Refuses a scenario whose input or expected value the contract does not allow
 * @see urn:urn-smith:scenario-checking:rule:scenario-breaks-contract
 */
export const scenarioBreaksContractRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:scenario-breaks-contract",
  severity: "error",
  message: ["Must be a value of the type that the step needs"],
  fix: ["Change the doc string to a value of that type"],
};

/**
 * The implementation gives the output and the value that each scenario expects
 *
 * @intent Grades the implementation on each case of its operation
 * @see urn:urn-smith:scenario-checking:rule:scenario-failed
 */
export const scenarioFailedRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:scenario-failed",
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
  message: ["Must give a run its input, a check its value and an output its expected value, and follow a check only with a refused value"],
  fix: ["Add the doc string, or change the Then step to one that fits the When step"],
};

/**
 * Each small change to the implementation makes a scenario fail
 *
 * @intent Refuses scenarios that pass on a wrong implementation
 * @see urn:urn-smith:scenario-checking:rule:surviving-mutant
 */
export const survivingMutantRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:surviving-mutant",
  severity: "error",
  message: ["Must make a scenario fail when this line of the implementation changes"],
  fix: ["Add a scenario that the changed line gives a wrong answer to"],
};

/**
 * Each operation with a compiled body has a filled scenario
 *
 * @intent Makes each compiled body show its value in a scenario
 * @see urn:urn-smith:scenario-checking:rule:uncovered-body
 */
export const uncoveredBodyRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:uncovered-body",
  severity: "error",
  message: ["Must have a filled scenario for the operation"],
  fix: ["Add a scenario to the feature file of the operation"],
};

/**
 * Each output with a value, of each operation that the implementation writes, has a filled scenario
 *
 * @intent Makes each output of the implementation show its value in a scenario
 * @see urn:urn-smith:scenario-checking:rule:uncovered-output
 */
export const uncoveredOutputRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:uncovered-output",
  severity: "error",
  message: ["Must have a filled scenario that expects the output"],
  fix: ["Add a scenario that expects the output to the feature file of the operation"],
};

/**
 * The doc string of each When step is not empty
 *
 * @intent Makes the agent fill each input hole that the generator left
 * @see urn:urn-smith:scenario-checking:rule:unfilled-input
 */
export const unfilledInputRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:unfilled-input",
  severity: "error",
  message: ["Must have an input or a value, not an empty doc string"],
  fix: ["Write the input or the value as YAML in the doc string"],
};

/**
 * The doc string of each output step is not empty
 *
 * @intent Makes the agent fill each expected value hole that the build left
 * @see urn:urn-smith:scenario-checking:rule:unfilled-scenario
 */
export const unfilledScenarioRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:unfilled-scenario",
  severity: "error",
  message: ["Must have an expected value, not an empty doc string"],
  fix: ["Write the value that the contract says the operation gives, as YAML in the doc string"],
};

/**
 * Each step is one of the six steps, and names a part of the domain or of a contract it uses
 *
 * @intent Refuses a step that the test cannot run
 * @see urn:urn-smith:scenario-checking:rule:unknown-step
 */
export const unknownStepRule: rt.Rule = {
  urn: "urn:urn-smith:scenario-checking:rule:unknown-step",
  severity: "error",
  message: ["Must be one of the six steps and name a known part by its URN"],
  fix: ["Write the step as one of the six steps, with the full URN of a known part"],
};

/**
 * One line of text that is not blank
 *
 * @intent Holds the name of a feature, the title of a scenario or the name of an output
 * @see urn:urn-smith:scenario-checking:definition:text
 */
export type Text = string & v.Brand<"urn:urn-smith:scenario-checking:definition:text">;

/**
 * One line of text that is not blank
 *
 * @intent Holds the name of a feature, the title of a scenario or the name of an output
 * @see urn:urn-smith:scenario-checking:definition:text
 */
export const TextSchema: v.GenericSchema<unknown, Text> = rt.define<Text>("urn:urn-smith:scenario-checking:definition:text", rt.string(), rt.ruleCheck(core.patternRule, core.patternCheck, { regex: "[^\\n\\r]*[^ \\t\\n\\r][^\\n\\r]*" }));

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
export const PartUrnSchema: v.GenericSchema<unknown, PartUrn> = rt.define<PartUrn>("urn:urn-smith:scenario-checking:definition:part-urn", rt.string(), rt.ruleCheck(core.patternRule, core.patternCheck, { regex: "urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*" }));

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
export const LineNumberSchema: v.GenericSchema<unknown, LineNumber> = rt.define<LineNumber>("urn:urn-smith:scenario-checking:definition:line-number", rt.decimal(), rt.ruleCheck(core.scaleRule, core.scaleCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(core.minimumRule, core.minimumCheck, { bound: rt.Decimal.of("1") }));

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
export const RunStepSchema: v.GenericSchema<unknown, RunStep> = rt.define<RunStep>("urn:urn-smith:scenario-checking:definition:run-step", rt.object({ line: LineNumberSchema, operation: PartUrnSchema, input: DocStringSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["line", "operation"] }));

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
export const CheckStepSchema: v.GenericSchema<unknown, CheckStep> = rt.define<CheckStep>("urn:urn-smith:scenario-checking:definition:check-step", rt.object({ line: LineNumberSchema, definition: PartUrnSchema, value: DocStringSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["line", "definition"] }));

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
 * A Then step that expects an output: its line, the name of the output and its value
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
 * A Then step that expects an output: its line, the name of the output and its value
 *
 * @intent Says which output an operation gives, and its value
 * @see urn:urn-smith:scenario-checking:definition:output-step
 */
export type OutputStep = OutputStepFields & v.Brand<"urn:urn-smith:scenario-checking:definition:output-step">;

/**
 * A Then step that expects an output: its line, the name of the output and its value
 *
 * @intent Says which output an operation gives, and its value
 * @see urn:urn-smith:scenario-checking:definition:output-step
 */
export const OutputStepSchema: v.GenericSchema<unknown, OutputStep> = rt.define<OutputStep>("urn:urn-smith:scenario-checking:definition:output-step", rt.object({ line: LineNumberSchema, output: TextSchema, expected: DocStringSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["line", "output"] }));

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
export const RefusedStepSchema: v.GenericSchema<unknown, RefusedStep> = rt.define<RefusedStep>("urn:urn-smith:scenario-checking:definition:refused-step", rt.object({ line: LineNumberSchema, rule: PartUrnSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["line", "rule"] }));

/**
 * A Then step that expects the run to fail: its line
 *
 * @intent Says that the operation fails for the input, as its description says it does
 * @see urn:urn-smith:scenario-checking:definition:fails-step
 */
export type FailsStepFields = {
  line: LineNumber;
};

/**
 * A Then step that expects the run to fail: its line
 *
 * @intent Says that the operation fails for the input, as its description says it does
 * @see urn:urn-smith:scenario-checking:definition:fails-step
 */
export type FailsStep = FailsStepFields & v.Brand<"urn:urn-smith:scenario-checking:definition:fails-step">;

/**
 * A Then step that expects the run to fail: its line
 *
 * @intent Says that the operation fails for the input, as its description says it does
 * @see urn:urn-smith:scenario-checking:definition:fails-step
 */
export const FailsStepSchema: v.GenericSchema<unknown, FailsStep> = rt.define<FailsStep>("urn:urn-smith:scenario-checking:definition:fails-step", rt.object({ line: LineNumberSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["line"] }));

/**
 * The Then step of a scenario, which expects an output, a refused input, a refused value or a failed run
 *
 * @intent Says what a scenario expects
 * @see urn:urn-smith:scenario-checking:definition:then-step
 */
export type ThenStep = (({ kind: "output" } & OutputStep) | ({ kind: "input-refused" } & RefusedStep) | ({ kind: "value-refused" } & RefusedStep) | ({ kind: "fails" } & FailsStep)) & v.Brand<"urn:urn-smith:scenario-checking:definition:then-step">;

/**
 * The Then step of a scenario, which expects an output, a refused input, a refused value or a failed run
 *
 * @intent Says what a scenario expects
 * @see urn:urn-smith:scenario-checking:definition:then-step
 */
export const ThenStepSchema: v.GenericSchema<unknown, ThenStep> = rt.define<ThenStep>("urn:urn-smith:scenario-checking:definition:then-step", rt.unionByTag("kind", { output: OutputStepSchema, "input-refused": RefusedStepSchema, "value-refused": RefusedStepSchema, fails: FailsStepSchema }));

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
export const ScenarioSchema: v.GenericSchema<unknown, Scenario> = rt.define<Scenario>("urn:urn-smith:scenario-checking:definition:scenario", rt.object({ title: TextSchema, line: LineNumberSchema, when: WhenStepSchema, then: ThenStepSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["title", "line", "when", "then"] }), rt.ruleCheck(scenarioShapeRule, scenarioShapeCheck, {}), rt.ruleCheck(unfilledInputRule, unfilledInputCheck, {}), rt.ruleCheck(unfilledScenarioRule, unfilledScenarioCheck, {}));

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
export const ScenariosSchema: v.GenericSchema<unknown, Scenarios> = rt.define<Scenarios>("urn:urn-smith:scenario-checking:definition:scenarios", rt.list(ScenarioSchema), rt.ruleCheck(core.minItemsRule, core.minItemsCheck, { count: rt.Decimal.of("1") }));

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
export const FeatureSchema: v.GenericSchema<unknown, Feature> = rt.define<Feature>("urn:urn-smith:scenario-checking:definition:feature", rt.object({ name: TextSchema, scenarios: ScenariosSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["name", "scenarios"] }));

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
export const ScenarioCheckInputSchema: v.GenericSchema<unknown, ScenarioCheckInput> = rt.define<ScenarioCheckInput>("urn:urn-smith:scenario-checking:definition:scenario-check-input", rt.object({ value: ScenarioSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["value"] }));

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
export const FolderCheckInputSchema: v.GenericSchema<unknown, FolderCheckInput> = rt.define<FolderCheckInput>("urn:urn-smith:scenario-checking:definition:folder-check-input", rt.object({ value: DomainFolderSchema }, "refuse-unknown"), rt.ruleCheck(core.requiredRule, core.requiredCheck, { properties: ["value"] }));

export interface ScenarioCheckingImplementation {
  /**
   * True when no file of the folder breaks the rule body-disagrees
   *
   * @intent Checks the rule body-disagrees
   * @see urn:urn-smith:scenario-checking:operation:body-disagrees-check
   */
  bodyDisagreesCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule contract-violation
   *
   * @intent Checks the rule contract-violation
   * @see urn:urn-smith:scenario-checking:operation:contract-violation-check
   */
  contractViolationCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule build-missing
   *
   * @intent Checks the rule build-missing
   * @see urn:urn-smith:scenario-checking:operation:build-missing-check
   */
  buildMissingCheck(input: FolderCheckInputFields): boolean;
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
   * True when no file of the folder breaks the rule plain-number
   *
   * @intent Checks the rule plain-number
   * @see urn:urn-smith:scenario-checking:operation:plain-number-check
   */
  plainNumberCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule property-failed
   *
   * @intent Checks the rule property-failed
   * @see urn:urn-smith:scenario-checking:operation:property-failed-check
   */
  propertyFailedCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule pure-implementation
   *
   * @intent Checks the rule pure-implementation
   * @see urn:urn-smith:scenario-checking:operation:pure-implementation-check
   */
  pureImplementationCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule scenario-breaks-contract
   *
   * @intent Checks the rule scenario-breaks-contract
   * @see urn:urn-smith:scenario-checking:operation:scenario-breaks-contract-check
   */
  scenarioBreaksContractCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule scenario-failed
   *
   * @intent Checks the rule scenario-failed
   * @see urn:urn-smith:scenario-checking:operation:scenario-failed-check
   */
  scenarioFailedCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule surviving-mutant
   *
   * @intent Checks the rule surviving-mutant
   * @see urn:urn-smith:scenario-checking:operation:surviving-mutant-check
   */
  survivingMutantCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule uncovered-body
   *
   * @intent Checks the rule uncovered-body
   * @see urn:urn-smith:scenario-checking:operation:uncovered-body-check
   */
  uncoveredBodyCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule uncovered-output
   *
   * @intent Checks the rule uncovered-output
   * @see urn:urn-smith:scenario-checking:operation:uncovered-output-check
   */
  uncoveredOutputCheck(input: FolderCheckInputFields): boolean;
  /**
   * True when no file of the folder breaks the rule unknown-step
   *
   * @intent Checks the rule unknown-step
   * @see urn:urn-smith:scenario-checking:operation:unknown-step-check
   */
  unknownStepCheck(input: FolderCheckInputFields): boolean;
}

/**
 * True when no file of the folder breaks the rule body-disagrees
 *
 * @intent Checks the rule body-disagrees
 * @see urn:urn-smith:scenario-checking:operation:body-disagrees-check
 */
export function bodyDisagreesCheck(input: FolderCheckInputFields): boolean {
  return implementation.bodyDisagreesCheck(input);
}

/**
 * True when no file of the folder breaks the rule contract-violation
 *
 * @intent Checks the rule contract-violation
 * @see urn:urn-smith:scenario-checking:operation:contract-violation-check
 */
export function contractViolationCheck(input: FolderCheckInputFields): boolean {
  return implementation.contractViolationCheck(input);
}

/**
 * True when no file of the folder breaks the rule build-missing
 *
 * @intent Checks the rule build-missing
 * @see urn:urn-smith:scenario-checking:operation:build-missing-check
 */
export function buildMissingCheck(input: FolderCheckInputFields): boolean {
  return implementation.buildMissingCheck(input);
}

/**
 * True when no file of the folder breaks the rule implementation-present
 *
 * @intent Checks the rule implementation-present
 * @see urn:urn-smith:scenario-checking:operation:implementation-present-check
 */
export function implementationPresentCheck(input: FolderCheckInputFields): boolean {
  return implementation.implementationPresentCheck(input);
}

/**
 * True when no file of the folder breaks the rule implementation-returns
 *
 * @intent Checks the rule implementation-returns
 * @see urn:urn-smith:scenario-checking:operation:implementation-returns-check
 */
export function implementationReturnsCheck(input: FolderCheckInputFields): boolean {
  return implementation.implementationReturnsCheck(input);
}

/**
 * True when no file of the folder breaks the rule plain-number
 *
 * @intent Checks the rule plain-number
 * @see urn:urn-smith:scenario-checking:operation:plain-number-check
 */
export function plainNumberCheck(input: FolderCheckInputFields): boolean {
  return implementation.plainNumberCheck(input);
}

/**
 * True when no file of the folder breaks the rule property-failed
 *
 * @intent Checks the rule property-failed
 * @see urn:urn-smith:scenario-checking:operation:property-failed-check
 */
export function propertyFailedCheck(input: FolderCheckInputFields): boolean {
  return implementation.propertyFailedCheck(input);
}

/**
 * True when no file of the folder breaks the rule pure-implementation
 *
 * @intent Checks the rule pure-implementation
 * @see urn:urn-smith:scenario-checking:operation:pure-implementation-check
 */
export function pureImplementationCheck(input: FolderCheckInputFields): boolean {
  return implementation.pureImplementationCheck(input);
}

/**
 * True when no file of the folder breaks the rule scenario-breaks-contract
 *
 * @intent Checks the rule scenario-breaks-contract
 * @see urn:urn-smith:scenario-checking:operation:scenario-breaks-contract-check
 */
export function scenarioBreaksContractCheck(input: FolderCheckInputFields): boolean {
  return implementation.scenarioBreaksContractCheck(input);
}

/**
 * True when no file of the folder breaks the rule scenario-failed
 *
 * @intent Checks the rule scenario-failed
 * @see urn:urn-smith:scenario-checking:operation:scenario-failed-check
 */
export function scenarioFailedCheck(input: FolderCheckInputFields): boolean {
  return implementation.scenarioFailedCheck(input);
}

/**
 * True when each step has the doc string that its kind needs, and the Then step fits the When step
 *
 * @intent Checks the rule scenario-shape
 * @see urn:urn-smith:scenario-checking:operation:scenario-shape-check
 */
export function scenarioShapeCheck(input: ScenarioCheckInputFields): boolean {
  return ((core.equals<string>({ left: rt.variantOf(input.value.when, "kind"), right: "run" }) ? rt.has(input, ["value", "when", "input"]) : (core.equals<string>({ left: rt.variantOf(input.value.when, "kind"), right: "check" }) ? rt.has(input, ["value", "when", "value"]) : true)) && ((core.equals<string>({ left: rt.variantOf(input.value.then, "kind"), right: "output" }) ? rt.has(input, ["value", "then", "expected"]) : true) && (core.equals<string>({ left: rt.variantOf(input.value.when, "kind"), right: "check" }) ? core.equals<string>({ left: rt.variantOf(input.value.then, "kind"), right: "value-refused" }) : core.not({ value: core.equals<string>({ left: rt.variantOf(input.value.then, "kind"), right: "value-refused" }) }))));
}

/**
 * True when no file of the folder breaks the rule surviving-mutant
 *
 * @intent Checks the rule surviving-mutant
 * @see urn:urn-smith:scenario-checking:operation:surviving-mutant-check
 */
export function survivingMutantCheck(input: FolderCheckInputFields): boolean {
  return implementation.survivingMutantCheck(input);
}

/**
 * True when no file of the folder breaks the rule uncovered-body
 *
 * @intent Checks the rule uncovered-body
 * @see urn:urn-smith:scenario-checking:operation:uncovered-body-check
 */
export function uncoveredBodyCheck(input: FolderCheckInputFields): boolean {
  return implementation.uncoveredBodyCheck(input);
}

/**
 * True when no file of the folder breaks the rule uncovered-output
 *
 * @intent Checks the rule uncovered-output
 * @see urn:urn-smith:scenario-checking:operation:uncovered-output-check
 */
export function uncoveredOutputCheck(input: FolderCheckInputFields): boolean {
  return implementation.uncoveredOutputCheck(input);
}

/**
 * True when the doc string of the When step is not empty
 *
 * @intent Checks the rule unfilled-input
 * @see urn:urn-smith:scenario-checking:operation:unfilled-input-check
 */
export function unfilledInputCheck(input: ScenarioCheckInputFields): boolean {
  return (core.equals<string>({ left: rt.variantOf(input.value.when, "kind"), right: "run" }) ? (rt.has(input, ["value", "when", "input"]) ? core.not({ value: core.equals<string>({ left: (rt.read(input, ["value", "when", "input"]) as string), right: "" }) }) : true) : (core.equals<string>({ left: rt.variantOf(input.value.when, "kind"), right: "check" }) ? (rt.has(input, ["value", "when", "value"]) ? core.not({ value: core.equals<string>({ left: (rt.read(input, ["value", "when", "value"]) as string), right: "" }) }) : true) : true));
}

/**
 * True when the doc string of an output step is not empty
 *
 * @intent Checks the rule unfilled-scenario
 * @see urn:urn-smith:scenario-checking:operation:unfilled-scenario-check
 */
export function unfilledScenarioCheck(input: ScenarioCheckInputFields): boolean {
  return (core.equals<string>({ left: rt.variantOf(input.value.then, "kind"), right: "output" }) ? (rt.has(input, ["value", "then", "expected"]) ? core.not({ value: core.equals<string>({ left: (rt.read(input, ["value", "then", "expected"]) as string), right: "" }) }) : true) : true);
}

/**
 * True when no file of the folder breaks the rule unknown-step
 *
 * @intent Checks the rule unknown-step
 * @see urn:urn-smith:scenario-checking:operation:unknown-step-check
 */
export function unknownStepCheck(input: FolderCheckInputFields): boolean {
  return implementation.unknownStepCheck(input);
}
