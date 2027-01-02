import { type UncheckedFeature, type Scenario as ScenarioValue, ScenarioSchema, scenarioShapeRule, filledInputRule, filledScenarioRule, knownStepRule } from "../contracts/scenario-checking.generated.ts";
import { Decimal, type MessagePart, parse, type Rule } from "../contracts/runtime.ts";
import type { DomainFacts } from "./facts.ts";
import { unlistedTransitions } from "./states.ts";
import { partTold, stepTold, type Told } from "./told.ts";

export interface FeatureProblem {
  line: number;
  rule: string;
  message: string;
  found?: string;
  allowed?: string;
  nearest?: string;
  fix?: string;
}

export interface ReadFeature {
  feature?: UncheckedFeature;
  problems: FeatureProblem[];
}

type StepForm = "run" | "check" | "output" | "no-value-output" | "input-refused" | "value-refused" | "fails";

type Section = "operations" | "definitions" | "rules";

interface Step {
  kind: StepForm;
  line: number;
  name: string;
  doc: string | undefined;
}

interface Scenario {
  title: string;
  line: number;
  steps: Step[];
}

const STEPS: { kind: StepForm; pattern: RegExp; part: Section | undefined; doc: boolean }[] = [
  { kind: "run", pattern: /^When I run "([^"]+)" with:$/u, part: "operations", doc: true },
  { kind: "check", pattern: /^When I check a "([^"]+)" with:$/u, part: "definitions", doc: true },
  { kind: "output", pattern: /^Then the output is "([^"]+)":$/u, part: undefined, doc: true },
  { kind: "no-value-output", pattern: /^Then the output is "([^"]+)"$/u, part: undefined, doc: true },
  { kind: "input-refused", pattern: /^Then the input is refused by "([^"]+)"$/u, part: "rules", doc: false },
  { kind: "value-refused", pattern: /^Then the value is refused by "([^"]+)"$/u, part: "rules", doc: false },
  { kind: "fails", pattern: /^Then the run fails(?: with the reason "(.*\S.*)")?$/u, part: undefined, doc: false },
];

const WHEN: StepForm[] = ["run", "check"];

const text = (parts: MessagePart[]): string => parts.map((part) => (typeof part === "string" ? part : part.parameter)).join("");

export const ruleTold = (rule: Rule): Omit<FeatureProblem, "line"> => ({ rule: rule.urn, message: text(rule.message) });

export const problem = (line: number, rule: Rule): FeatureProblem => ({ line, ...ruleTold(rule) });

const at = (line: number): Decimal => Decimal.of(`${line}`);

const whenOf = ({ kind, line, name, doc }: Step): unknown => (kind === "run" ? { kind, line: at(line), operation: name, input: doc } : { kind, line: at(line), definition: name, value: doc });

const thenOf = ({ kind, line, name, doc }: Step): unknown => {
  if (kind === "output") return { kind, line: at(line), output: name, expected: doc };
  if (kind === "no-value-output") return { kind, line: at(line), output: name };
  if (kind === "fails") return { kind, line: at(line), ...(name === "" ? {} : { reason: name }) };
  return { kind, line: at(line), rule: name };
};

const operationsOf = ({ operations, used }: DomainFacts): DomainFacts["operations"] => [...operations, ...used];

const namesOf = (facts: DomainFacts, section: Section): readonly string[] => {
  if (section === "operations") return operationsOf(facts).map(({ urn }) => urn);
  return section === "definitions" ? facts.definitions : facts.refusals;
};

const valueTold = (facts: DomainFacts, when: Step | undefined, { kind, name, doc }: Step): Told | undefined => {
  if (kind !== "output" && kind !== "no-value-output") return undefined;
  const valued = operationsOf(facts)
    .find(({ urn }) => urn === when?.name)
    ?.outputs.find((output) => output.name === name)?.valued;
  if (kind === "output") return valued === false ? { message: `Must have no colon and no value, because the output ${name} has no value` } : undefined;
  if (valued === true) return { message: `Must have a colon and a value, because the output ${name} has a value` };
  if (doc === undefined) return undefined;
  return valued === false ? { message: `Must have no doc string, because the output ${name} has no value` } : { message: "Must have a colon, because a doc string is after the step" };
};

const placeOf = (scenario: Scenario, rule: string): number => {
  const when = scenario.steps[0]!;
  const then = scenario.steps[1]!;
  if (rule === filledInputRule.urn) return when.line;
  if (rule === filledScenarioRule.urn) return then.line;
  if (rule === scenarioShapeRule.urn) return when.doc === undefined ? when.line : then.line;
  return scenario.line;
};

const shapeTold = ({ steps }: Scenario, rule: string): Told => {
  const when = steps[0]!;
  const then = steps[1]!;
  if (rule === filledInputRule.urn || rule === filledScenarioRule.urn) return { found: "an empty doc string" };
  if (rule !== scenarioShapeRule.urn) return {};
  const step = when.doc === undefined ? when : then;
  if (step.doc === undefined && (step === when || then.kind === "output")) return { message: "Must have a doc string after a step that ends with a colon" };
  return { message: "Must check a value only with the step that the value is refused" };
};

const docAfter = (lines: string[], index: number): { text: string | undefined; end: number } | undefined => {
  const opening = lines[index + 1];
  if (opening?.trim() !== '"""') return { text: undefined, end: index };
  const end = lines.findIndex((text, place) => place > index + 1 && text.trim() === '"""');
  const indent = opening.indexOf('"""');
  const cut = (text: string): string => text.slice(Math.min(indent, text.length - text.trimStart().length));
  return end === -1 ? undefined : { text: lines.slice(index + 2, end).map(cut).join("\n"), end };
};

const formsIn = (line: string) =>
  STEPS.flatMap(({ pattern, ...form }) => {
    const match = pattern.exec(line);
    return match === null ? [] : [{ ...form, name: match.slice(1).join("") }];
  });

const orderTold = (kind: StepForm, order: number): Told | undefined => {
  const isWhen = WHEN.includes(kind);
  if (order === (isWhen ? 0 : 1)) return undefined;
  return { message: order === 0 ? "Must have a When step before its Then step" : `Must have one ${isWhen ? "When" : "Then"} step` };
};

const readScenario = (facts: DomainFacts, scenario: Scenario): { value?: ScenarioValue; problems: FeatureProblem[] } => {
  const [when, then] = scenario.steps;
  if (then === undefined) {
    return { problems: [{ ...problem(scenario.line, scenarioShapeRule), message: "Must have one When step and one Then step", found: when === undefined ? "0 steps" : "only the When step" }] };
  }
  const parsed = parse(ScenarioSchema, { title: scenario.title, line: at(scenario.line), when: whenOf(when!), then: thenOf(then) });
  if (!parsed.ok) return { problems: parsed.issues.map(({ rule, message }) => ({ line: placeOf(scenario, rule), rule, message, ...shapeTold(scenario, rule) })) };
  const problems = unlistedTransitions(facts, parsed.value).map((found) => ({ line: then.line, ...found }));
  return problems.length === 0 ? { value: parsed.value, problems } : { problems };
};

export const readFeature = (source: string, facts: DomainFacts): ReadFeature => {
  const lines = source.split("\n");
  const problems: FeatureProblem[] = [];
  const scenarios: Scenario[] = [];
  const broken = new Set<Scenario>();
  const fail = (scenario: Scenario, line: number, rule: Rule, told: Told): void => {
    problems.push({ ...problem(line, rule), ...told });
    broken.add(scenario);
  };
  const first = lines.findIndex((line) => line.trim() !== "");
  const opening = (lines[first] ?? "").trim();
  const feature = /^Feature: (.+)$/u.exec(opening)?.[1]!.trim();
  if (first === -1) return { problems: [{ ...problem(1, scenarioShapeRule), message: "Must have a Feature line and a scenario" }] };
  if (feature === undefined) return { problems: [{ ...problem(first + 1, knownStepRule), message: "Must be a Feature line, because it is the first line of the file", found: opening }] };
  for (let index = first; index < lines.length; index += 1) {
    const line = lines[index]!.trim();
    const number = index + 1;
    const title = /^Scenario: (.+)$/u.exec(line)?.[1]!.trim();
    if (title !== undefined) scenarios.push({ title, line: number, steps: [] });
    const current = scenarios.at(-1);
    if (line === "" || title !== undefined || current === undefined || broken.has(current)) continue;
    const [form] = formsIn(line);
    if (form === undefined) {
      fail(current, number, knownStepRule, stepTold(line));
      continue;
    }
    const { kind, part, name } = form;
    const doc = form.doc ? docAfter(lines, index) : { text: undefined, end: index };
    if (doc === undefined) {
      fail(current, number + 1, scenarioShapeRule, { message: "Must have an end of the doc string" });
      break;
    }
    index = doc.end;
    const step: Step = { kind, line: number, name, doc: doc.text };
    const told = orderTold(kind, current.steps.length) ?? valueTold(facts, current.steps[0], step);
    if (part !== undefined && !namesOf(facts, part).includes(name)) fail(current, number, knownStepRule, partTold(part, name, namesOf(facts, part)));
    else if (told !== undefined) fail(current, number, scenarioShapeRule, { ...told, found: line });
    else current.steps.push(step);
  }
  if (scenarios.length === 0) return { problems: [{ ...problem(1, scenarioShapeRule), message: "Must have a scenario" }] };
  const read = scenarios.filter((each) => !broken.has(each)).map((each) => readScenario(facts, each));
  const values = read.flatMap(({ value }) => value ?? []);
  const sorted = [...problems, ...read.flatMap((each) => each.problems)].sort((left, right) => left.line - right.line);
  return values.length === 0 ? { problems: sorted } : { feature: { name: feature, scenarios: values }, problems: sorted };
};
