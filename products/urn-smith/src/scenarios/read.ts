import { type Feature, type Scenario as ScenarioValue, ScenarioSchema, scenarioShapeRule, filledInputRule, filledScenarioRule, knownStepRule } from "../contracts/scenario-checking.generated.ts";
import { Decimal, type MessagePart, parse, type Rule } from "../contracts/runtime.ts";

export interface Parts {
  operations: ReadonlyMap<string, ReadonlyMap<string, boolean>>;
  definitions: ReadonlySet<string>;
  rules: ReadonlySet<string>;
}

export interface FeatureProblem {
  line: number;
  rule: string;
  message: string;
  fix: string;
}

export interface ReadFeature {
  feature?: Feature;
  problems: FeatureProblem[];
}

type StepForm = "run" | "check" | "output" | "no-value-output" | "input-refused" | "value-refused" | "fails";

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

const STEPS: { kind: StepForm; pattern: RegExp; part: keyof Parts | undefined; doc: boolean }[] = [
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
export const problem = (line: number, rule: Rule): FeatureProblem => ({ line, rule: rule.urn, message: text(rule.message), fix: text(rule.fix) });

export const causeLine = (error: unknown): string => `  cause: ${String((error as { message?: unknown } | null | undefined)?.message ?? error).split("\n")[0] ?? ""}`;

const valueOf = (feature: string, scenarios: Scenario[]): unknown => ({
  name: feature,
  scenarios: scenarios.map((scenario) => {
    const [when, then] = scenario.steps as [Step, Step];
    const docOf = (key: string, step: Step) => (step.doc === undefined ? {} : { [key]: step.doc });
    const whenValue = when.kind === "run" ? { kind: "run", line: Decimal.of(String(when.line)), operation: when.name, ...docOf("input", when) } : { kind: "check", line: Decimal.of(String(when.line)), definition: when.name, ...docOf("value", when) };
    const line = Decimal.of(String(then.line));
    const thenValue = then.kind === "output" ? { kind: "output", line, output: then.name, ...docOf("expected", then) } : then.kind === "no-value-output" ? { kind: then.kind, line, output: then.name } : then.kind === "fails" ? { kind: "fails", line, ...(then.name === "" ? {} : { reason: then.name }) } : { kind: then.kind, line, rule: then.name };
    return { title: scenario.title, line: Decimal.of(String(scenario.line)), when: whenValue, then: thenValue };
  }),
});

const misfits = (parts: Parts, when: Step | undefined, then: Step): boolean => {
  const hasValue = when?.kind === "run" ? parts.operations.get(when.name)?.get(then.name) : undefined;
  if (then.kind === "output") return hasValue === false;
  return then.kind === "no-value-output" && (hasValue === true || then.doc !== undefined);
};

const placeOf = (scenario: Scenario, rule: string): number => {
  const [when, then] = scenario.steps as [Step, Step];
  if (rule === filledInputRule.urn) return when.line;
  if (rule === filledScenarioRule.urn) return then.line;
  if (rule === scenarioShapeRule.urn) return when.doc === undefined ? when.line : then.line;
  return scenario.line;
};

export const readFeature = (source: string, parts: Parts): ReadFeature => {
  const lines = source.split("\n");
  const problems: FeatureProblem[] = [];
  const scenarios: Scenario[] = [];
  const broken = new Set<Scenario>();
  let feature: string | undefined;
  let current: Scenario | undefined;
  let index = 0;
  const fail = (line: number, rule: Rule, fix?: string): void => {
    problems.push({ ...problem(line, rule), ...(fix === undefined ? {} : { fix }) });
    if (current !== undefined) broken.add(current);
  };
  while (index < lines.length) {
    const number = index + 1;
    const line = (lines[index] ?? "").trim();
    index += 1;
    if (line === "") continue;
    if (feature === undefined) {
      const named = /^Feature: (.+)$/u.exec(line);
      if (named?.[1] === undefined) return { problems: [problem(number, knownStepRule)] };
      feature = named[1].trim();
      continue;
    }
    const titled = /^Scenario: (.+)$/u.exec(line);
    if (titled?.[1] !== undefined) {
      current = { title: titled[1].trim(), line: number, steps: [] };
      scenarios.push(current);
      continue;
    }
    if (current === undefined || broken.has(current)) continue;
    const step = STEPS.map((candidate) => ({ candidate, match: candidate.pattern.exec(line) })).find(({ match }) => match !== null);
    const name = step?.match?.[1] ?? (step === undefined ? undefined : "");
    if (step === undefined || name === undefined) {
      fail(number, knownStepRule, line.startsWith("Then the run fails") ? FAILS_FIX : undefined);
      continue;
    }
    const { kind, part, doc } = step.candidate;
    const found: Step = { kind, line: number, name };
    if (doc && (lines[index] ?? "").trim() === '"""') {
      const indent = (lines[index] ?? "").indexOf('"""');
      const close = lines.findIndex((text, at) => at > index && text.trim() === '"""');
      if (close < 0) {
        fail(index + 1, scenarioShapeRule);
        break;
      }
      found.doc = lines
        .slice(index + 1, close)
        .map((text) => text.slice(Math.min(indent, text.length - text.trimStart().length)))
        .join("\n");
      index = close + 1;
    }
    if (part !== undefined && !parts[part].has(name)) {
      fail(number, knownStepRule);
      continue;
    }
    const isWhen = WHEN.includes(kind);
    const order = current.steps.length;
    if ((isWhen && order !== 0) || (!isWhen && order !== 1)) {
      fail(number, scenarioShapeRule);
      continue;
    }
    if (misfits(parts, current.steps[0], found)) {
      fail(number, scenarioShapeRule);
      continue;
    }
    current.steps.push(found);
  }
  if (feature === undefined) return { problems };
  if (scenarios.length === 0) return { problems: [...problems, problem(1, scenarioShapeRule)] };
  for (const scenario of scenarios) {
    if (!broken.has(scenario) && scenario.steps.length < 2) {
      problems.push(problem(scenario.line, scenarioShapeRule));
      broken.add(scenario);
    }
  }
  const whole = scenarios.filter((scenario) => !broken.has(scenario));
  const sorted = (): FeatureProblem[] => problems.sort((a, b) => a.line - b.line);
  if (whole.length === 0) return { problems: sorted() };
  const values = (valueOf(feature, whole) as { scenarios: unknown[] }).scenarios;
  const read: ScenarioValue[] = [];
  whole.forEach((scenario, index) => {
    const parsed = parse(ScenarioSchema, values[index]);
    if (parsed.ok) read.push(parsed.value);
    else for (const issue of parsed.issues) problems.push({ line: placeOf(scenario, issue.rule), rule: issue.rule, message: issue.message, fix: issue.fix });
  });
  return read.length === 0 ? { problems: sorted() } : { feature: { name: feature, scenarios: read } as Feature, problems: sorted() };
};
