import type { Decimal } from "../contracts/runtime.ts";
import { enoughGeneratedInputsRule, generatedInputsPassRule, implementationReturnsRule, inputsInTimeRule, outputKeepsRulesRule, passingScenarioRule, plainNumberRule, sameOutputRule, type Scenario, stepValueFitsTypeRule } from "../contracts/scenario-checking.generated.ts";
import { camel, partName } from "../emit/typescript/part-name.ts";
import { causeLine } from "./cause.ts";
import type { Gap } from "./coverage.ts";
import { differenceAt, gaveLines, shown } from "./difference.ts";
import { notPlainIn } from "./numbers.ts";
import { ruleTold } from "./read.ts";
import type { CallsSeen, EndSeen, ErrorSeen, IssueSeen, OperationSeen, PropertySeen, ScenarioSeen, ValueSeen } from "./seen.ts";
import { choiceTold, type Told } from "./told.ts";

export interface Found extends Gap {
  details: string[];
  severity?: "warning";
}

export type Verdict = Found | "passed" | "waits";

type Rule = Parameters<typeof ruleTold>[0];

export const foundAt = (place: string, rule: Rule, details: string[] = [], told: Told = {}): Found => ({ place, ...ruleTold(rule), ...told, details });

export const problemsOf = (verdict: Verdict): Found[] => (typeof verdict === "string" ? [] : [verdict]);

const misfit = (place: string, cause: string, told: Told = {}): Verdict => foundAt(place, stepValueFitsTypeRule, [causeLine(cause)], told);

const causeOf = ({ at, message }: IssueSeen): string => `${at === "" ? "" : `${at}: `}${message}`;

const issueFix = ({ at, fix }: IssueSeen): Told => ({ fix: `Change the doc string${at === "" ? "" : ` at ${at}`}: ${fix}` });

const wrongRefusal = (place: string, rule: string, [first]: readonly IssueSeen[]): Verdict =>
  first === undefined
    ? misfit(place, `${rule} does not refuse it`, { fix: `Change the value of the When step to one that ${rule} refuses` })
    : misfit(place, `${first.rule} refuses it, and not ${rule}`, { fix: `Write ${first.rule} in place of ${rule}, or change the value of the When step` });

const OR_CORRECT = "so that it gives what the scenario expects, or correct the scenario when the contract says otherwise";

const passingFix = ({ urn }: OperationSeen): Told => ({ fix: `Change ${camel(partName(urn).name)} in the implementation ${OR_CORRECT}` });

const outputFix = (operation: OperationSeen): Told =>
  operation.conditions.length === 0 ? passingFix(operation) : { fix: `Change ${operation.conditions.map((guard) => camel(partName(guard).name)).join(" or ")}, which picks the output, ${OR_CORRECT}` };

const checkFix = ({ checks, definition }: OperationSeen, issues: readonly IssueSeen[]): Told | undefined => {
  const rule = checks.find((urn) => issues.some((issue) => issue.rule === urn));
  return rule === undefined || definition === undefined ? undefined : { fix: `Write the steps When I check a "${definition}" with: and Then the value is refused by "${rule}", because the check never gets a value that breaks its rule` };
};

const unread = (place: string, { numbers, fault }: ValueSeen): Verdict | undefined => {
  const notPlain = notPlainIn(numbers);
  if (notPlain !== undefined) return foundAt(place, plainNumberRule, [causeLine(notPlain)]);
  return fault === undefined ? undefined : misfit(place, fault);
};

const refuses = (issues: readonly IssueSeen[], urn: string): boolean => issues.some(({ rule }) => rule === urn);

const isSame = ({ first, second }: CallsSeen): boolean => first.error?.message === second.error?.message && differenceAt(first.result, second.result) === undefined;

const thrown = (place: string, { message, issues: [issue] }: ErrorSeen): Verdict =>
  issue === undefined ? foundAt(place, implementationReturnsRule, [causeLine(message)]) : foundAt(place, outputKeepsRulesRule, [causeLine(causeOf(issue))]);

const failsAsDeclared = ({ operation, refused, issues }: ErrorSeen, urn: string): boolean => issues.length === 0 && (operation === urn || refused);

const outputOf = ({ outputs }: OperationSeen, result: unknown): { output?: unknown; value?: unknown } => {
  const [only, ...others] = outputs;
  return others.length === 0 ? { output: only!.name, value: result } : ((result ?? {}) as { output?: unknown; value?: unknown });
};

type Places = Record<"when" | "then" | "scenario", string>;

const afterCalls = (seen: ScenarioSeen, { scenario }: Places, next: (ended: EndSeen) => Verdict): Verdict => {
  const calls = seen.calls();
  if (calls === undefined) return "passed";
  return isSame(calls) ? next(calls.first) : foundAt(scenario, sameOutputRule);
};

const afterRefusal = (at: Places, rule: string, { error }: EndSeen): Verdict => {
  if (error === undefined) return wrongRefusal(at.then, rule, []);
  if (error.unwritten) return "waits";
  return refuses(error.issues, rule) ? "passed" : wrongRefusal(at.then, rule, error.issues);
};

const afterFailure = (place: string, operation: OperationSeen, reason: string | undefined, { error, result }: EndSeen): Verdict => {
  if (error === undefined) return foundAt(place, passingScenarioRule, [`  gave: ${shown(result)}`], passingFix(operation));
  if (error.unwritten) return "waits";
  if (!failsAsDeclared(error, operation.urn)) return thrown(place, error);
  return reason === undefined || reason === error.reason ? "passed" : foundAt(place, passingScenarioRule, [`  gave: the reason ${shown(error.reason)}`], passingFix(operation));
};

const afterOutput = (place: string, { operation, kept }: ScenarioSeen, output: string, expected: ValueSeen | undefined, { error, result }: EndSeen): Verdict => {
  if (error !== undefined) return error.unwritten ? "waits" : thrown(place, error);
  const actual = outputOf(operation, result);
  if (actual.output !== output) return foundAt(place, passingScenarioRule, [`  gave: the output ${String(actual.output)}`], outputFix(operation));
  if (expected === undefined) return "passed";
  const gave = kept(output, actual.value);
  if (gave.unwritten) return "waits";
  const [issue] = gave.issues;
  if (issue !== undefined) return foundAt(place, outputKeepsRulesRule, [causeLine(causeOf(issue))]);
  const difference = differenceAt(gave.value, expected.value);
  return difference === undefined ? "passed" : foundAt(place, passingScenarioRule, gaveLines(gave.value, expected.value, difference), passingFix(operation));
};

const outputVerdict = (seen: ScenarioSeen, at: Places, output: string): Verdict => {
  const { operation } = seen;
  const declared = operation.outputs.find(({ name }) => name === output);
  if (declared === undefined) return misfit(at.then, `The operation has no output ${output}`, choiceTold(output, operation.outputs.map(({ name }) => name)));
  const expected = declared.valued ? seen.expected() : undefined;
  if (expected !== undefined) {
    const [issue] = expected.issues;
    const faulty = unread(at.then, expected);
    if (faulty !== undefined) return faulty;
    if (expected.unwritten) return "waits";
    if (issue !== undefined) return misfit(at.then, causeOf(issue), issueFix(issue));
  }
  const picked = seen.picked();
  if (picked?.error !== undefined) {
    const { error } = picked;
    if (error.unwritten) return "waits";
    if (operation.conditions.length > 0 && error.operation !== operation.urn) return thrown(at.scenario, error);
    return misfit(at.when, error.issues[0] === undefined ? error.message : causeOf(error.issues[0]));
  }
  if (picked !== undefined && picked.output !== output) return foundAt(at.scenario, passingScenarioRule, [`  gave: the output ${picked.output!}`], outputFix(operation));
  return afterCalls(seen, at, (ended) => afterOutput(at.scenario, seen, output, expected, ended));
};

const placesOf = (path: string, { line, when, then }: Scenario): Places => {
  const at = (each: Decimal): string => `${path}:${each.toString()}`;
  return { when: at(when.line), then: at(then.line), scenario: at(line) };
};

const checkVerdict = (at: Places, rule: string, { issues }: ValueSeen): Verdict => (refuses(issues, rule) ? "passed" : wrongRefusal(at.then, rule, issues));

const afterInput = (seen: ScenarioSeen, at: Places, given: ValueSeen): Verdict => {
  const { operation, scenario: { then } } = seen;
  const [issue] = given.issues;
  switch (then.kind) {
    case "value-refused":
      return checkVerdict(at, then.rule, given);
    case "input-refused":
      return issue === undefined ? afterCalls(seen, at, (ended) => afterRefusal(at, then.rule, ended)) : checkVerdict(at, then.rule, given);
    case "fails":
    case "no-value-output":
    case "output":
      if (issue !== undefined) return misfit(at.when, causeOf(issue), checkFix(operation, given.issues) ?? issueFix(issue));
      return then.kind === "fails" ? afterCalls(seen, at, (ended) => afterFailure(at.scenario, operation, then.reason, ended)) : outputVerdict(seen, at, then.output);
  }
};

export const scenarioVerdict = (seen: ScenarioSeen): Verdict => {
  const at = placesOf(seen.path, seen.scenario);
  const given = seen.given();
  const faulty = unread(at.when, given);
  if (faulty !== undefined) return faulty;
  return given.unwritten ? "waits" : afterInput(seen, at, given);
};

const ENOUGH_INPUTS = 20;

const passes = ({ operation }: PropertySeen, { error, result }: EndSeen, kept: (output: string, value: unknown) => ValueSeen): boolean => {
  if (error !== undefined) return failsAsDeclared(error, operation.urn);
  const { output, value } = outputOf(operation, result);
  const declared = operation.outputs.find(({ name }) => name === output);
  return declared !== undefined && (!declared.valued || kept(declared.name, value).issues.length === 0);
};

const isOutside = ({ urn, conditions }: OperationSeen, error: ErrorSeen | undefined): boolean => error !== undefined && (conditions.length === 0 || error.operation === urn);

export const propertyVerdict = (seen: PropertySeen): Verdict => {
  const { place, operation, own, refused, made } = seen;
  if (!seen.inTime) return foundAt(place, inputsInTimeRule);
  const called: string[] = [];
  for (const { fits, picked, calls, kept, text } of seen.inputs) {
    if (!fits || isOutside(operation, picked()?.error)) continue;
    called.push(place);
    const ended = calls();
    const same = isSame(ended);
    if (same && ended.first.error?.unwritten === true) return "waits";
    if (same && passes(seen, ended.first, kept)) continue;
    return foundAt(place, same ? generatedInputsPassRule : sameOutputRule, [`  input: ${text()}`]);
  }
  const ran = own + called.length;
  return ran < ENOUGH_INPUTS && refused + made - called.length >= ENOUGH_INPUTS ? foundAt(place, enoughGeneratedInputsRule, [`  inputs: ${ran}`]) : "passed";
};
