import { type UncheckedFeature, type Scenario as ScenarioValue, ScenarioSchema, scenarioShapeRule, filledInputRule, filledScenarioRule, knownStepRule } from "../contracts/scenario-checking.generated.ts";
import { Decimal, type MessagePart, parse, type Rule } from "../contracts/runtime.ts";
import type { DomainFacts } from "./facts.ts";
import { unlistedTransitions } from "./states.ts";
import { exampleOf, partTold, stepTold, type Told } from "./told.ts";

export interface FeatureProblem {
  line: number;
  rule: string;
  message: string;
  fix: string;
  found?: string;
  allowed?: string;
  example?: string;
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
  doc?: string;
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

const FAILS_FIX = 'Write Then the run fails, or Then the run fails with the reason "<reason>"';

const WHEN: StepForm[] = ["run", "check"];

const text = (parts: MessagePart[]): string => parts.map((part) => (typeof part === "string" ? part : part.parameter)).join("");

export const ruleTold = (rule: Rule): Omit<FeatureProblem, "line"> => ({ rule: rule.urn, message: text(rule.message), fix: text(rule.fix) });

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

const valueTold = (facts: DomainFacts, when: Step | undefined, { kind, name, doc }: Step, example: string): Told | undefined => {
  if (kind !== "output" && kind !== "no-value-output") return undefined;
  const valued = operationsOf(facts)
    .find(({ urn }) => urn === when?.name)
    ?.outputs.find((output) => output.name === name)?.valued;
  if (kind === "output") return valued === false ? { message: `Must have no colon and no value, because the output ${name} has no value`, fix: `Write Then the output is "${name}", and remove the doc string` } : undefined;
  if (valued === true) return { message: `Must have a colon and a value, because the output ${name} has a value`, fix: `Write Then the output is "${name}":, with the value in a doc string`, example };
  if (doc === undefined) return undefined;
  return valued === false ? { message: `Must have no doc string, because the output ${name} has no value`, fix: "Remove the doc string after this step" } : { message: "Must have a colon, because a doc string is after the step", fix: `Write Then the output is "${name}":` };
};

const placeOf = (scenario: Scenario, rule: string): number => {
  const when = scenario.steps[0]!;
  const then = scenario.steps[1]!;
  if (rule === filledInputRule.urn) return when.line;
  if (rule === filledScenarioRule.urn) return then.line;
  if (rule === scenarioShapeRule.urn) return when.doc === undefined ? when.line : then.line;
  return scenario.line;
};

const shapeTold = ({ steps }: Scenario, rule: string, example: string): Told => {
  const when = steps[0]!;
  const then = steps[1]!;
  if (rule === filledInputRule.urn || rule === filledScenarioRule.urn) return { found: "an empty doc string", example };
  if (rule !== scenarioShapeRule.urn) return {};
  const step = when.doc === undefined ? when : then;
  if (step.doc === undefined && (step === when || then.kind === "output")) return { message: "Must have a doc string after a step that ends with a colon", fix: 'Write the value between two lines with """ after this step', example };
  return { message: "Must check a value only with the step that the value is refused", fix: 'Write Then the value is refused by "<rule URN>", or change the When step to When I run' };
};

export const readFeature = (source: string, facts: DomainFacts): ReadFeature => {
  const lines = source.split("\n");
  const problems: FeatureProblem[] = [];
  const scenarios: Scenario[] = [];
  const broken = new Set<Scenario>();
  let feature: string | undefined;
  let done: string[] = [];
  const exampleHere = (step: Step | undefined, output?: string): string => exampleOf(facts, step?.kind === "run" ? step.name : feature, output);
  const fail = (scenario: Scenario, line: number, rule: Rule, told: Told): void => {
    problems.push({ ...problem(line, rule), ...told });
    broken.add(scenario);
  };
  for (const [index, full] of lines.entries()) {
    const line = full.trim();
    if (index < done.length || line === "") continue;
    const number = index + 1;
    if (feature === undefined) {
      const named = /^Feature: (.+)$/u.exec(line);
      if (named === null) return { problems: [{ ...problem(number, knownStepRule), message: "Must be a Feature line, because it is the first line of the file", found: line, fix: "Write Feature: and the name of the operation before the first scenario", example: "Feature: <operation name>" }] };
      feature = named[1]!.trim();
      continue;
    }
    const titled = /^Scenario: (.+)$/u.exec(line);
    if (titled !== null) {
      scenarios.push({ title: titled[1]!.trim(), line: number, steps: [] });
      continue;
    }
    const current = scenarios.at(-1);
    if (current === undefined || broken.has(current)) continue;
    const [step] = STEPS.flatMap(({ pattern, ...form }) => {
      const match = pattern.exec(line);
      return match === null ? [] : [{ ...form, name: match.slice(1).join("") }];
    });
    if (step === undefined) {
      fail(current, number, knownStepRule, { ...stepTold(line), ...(line.startsWith("Then the run fails") ? { fix: FAILS_FIX } : {}) });
      continue;
    }
    const { kind, part, doc, name } = step;
    const found: Step = { kind, line: number, name };
    const opening = lines[index + 1];
    if (doc && opening?.trim() === '"""') {
      const indent = opening.indexOf('"""');
      const close = lines.findIndex((text, place) => place > index + 1 && text.trim() === '"""');
      if (close === -1) {
        fail(current, number + 1, scenarioShapeRule, { message: "Must have an end of the doc string", fix: 'Write a line with """ after the last line of the value', example: exampleHere(current.steps[0] ?? found, name) });
        break;
      }
      found.doc = lines
        .slice(index + 2, close)
        .map((text) => text.slice(Math.min(indent, text.length - text.trimStart().length)))
        .join("\n");
      done = lines.slice(0, close + 1);
    }
    if (part !== undefined && !namesOf(facts, part).includes(name)) {
      fail(current, number, knownStepRule, partTold(part, name, namesOf(facts, part)));
      continue;
    }
    const isWhen = WHEN.includes(kind);
    const order = current.steps.length;
    if ((isWhen && order !== 0) || (!isWhen && order !== 1)) {
      const [message, fix] = order === 0 ? ["Must have a When step before its Then step", "Write a When step before this line"] : [`Must have one ${isWhen ? "When" : "Then"} step`, "Remove this step, or write Scenario: and a title before it to start another scenario"];
      fail(current, number, scenarioShapeRule, { message, found: line, fix, example: exampleHere(current.steps[0]) });
      continue;
    }
    const told = valueTold(facts, current.steps[0], found, exampleHere(current.steps[0], name));
    if (told !== undefined) {
      fail(current, number, scenarioShapeRule, { ...told, found: line });
      continue;
    }
    current.steps.push(found);
  }
  if (feature === undefined) {
    const example = `Feature: <operation name>\n\n${exampleHere(undefined).replace(/^/gmu, "  ")}`;
    return { problems: [{ ...problem(1, scenarioShapeRule), message: "Must have a Feature line and a scenario", fix: "Write a Feature line with the name of the operation, then a scenario, in the form of the example", example }] };
  }
  if (scenarios.length === 0) return { problems: [{ ...problem(1, scenarioShapeRule), message: "Must have a scenario", fix: "Add a scenario to the file, in the form of the example", example: exampleHere(undefined) }] };
  const read: ScenarioValue[] = [];
  for (const scenario of scenarios.filter((each) => !broken.has(each))) {
    const [when, then] = scenario.steps;
    if (then === undefined) {
      const [found, missing] = when === undefined ? ["0 steps", "a When step and a Then step"] : ["only the When step", "a Then step"];
      problems.push({ ...problem(scenario.line, scenarioShapeRule), message: "Must have one When step and one Then step", found, fix: `Add ${missing} to the scenario`, example: exampleHere(when) });
      continue;
    }
    const parsed = parse(ScenarioSchema, { title: scenario.title, line: at(scenario.line), when: whenOf(when!), then: thenOf(then) });
    if (parsed.ok) {
      const unlisted = unlistedTransitions(facts, parsed.value);
      problems.push(...unlisted.map((found) => ({ line: then.line, ...found })));
      if (unlisted.length === 0) read.push(parsed.value);
    } else for (const issue of parsed.issues) problems.push({ line: placeOf(scenario, issue.rule), rule: issue.rule, message: issue.message, fix: issue.fix, ...shapeTold(scenario, issue.rule, exampleHere(when, then.name)) });
  }
  const sorted = problems.sort((left, right) => left.line - right.line);
  return read.length === 0 ? { problems: sorted } : { feature: { name: feature, scenarios: read }, problems: sorted };
};
