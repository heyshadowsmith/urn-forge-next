import { basename } from "node:path";
import { parse } from "yaml";
import { conditionsOf } from "../model/model.ts";
import { coveredConditionRule, coveredOutputRule, coveredRuleRule } from "../contracts/scenario-checking.generated.ts";
import { problemLines } from "../contract/problem-lines.ts";
import { type ContractWithFeatures, featuresFolder } from "./domains.ts";
import { problem } from "./read.ts";
import { EXPECTED, refusedScenario, runScenario } from "./told.ts";

const checksOfRules = (domain: ContractWithFeatures): Set<string> => new Set([domain.model, ...domain.byUrn.values()].flatMap((model) => Object.values(model.rules).map((rule) => rule.check)));

const conditionsIn = (domain: ContractWithFeatures): Set<string> => new Set([domain.model, ...domain.byUrn.values()].flatMap((model) => Object.values(model.operations).flatMap(conditionsOf)));

const answerIn = (text: string | undefined): unknown => {
  try {
    return parse(text ?? "") as unknown;
  } catch {
    return undefined;
  }
};

const answersOf = (domain: ContractWithFeatures): Map<string, Set<unknown>> => {
  const answers = new Map<string, Set<unknown>>();
  for (const { read } of domain.features) {
    for (const { when, then } of read.feature?.scenarios ?? []) {
      if (when.kind === "run" && then.kind === "output") answers.set(when.operation, new Set([...(answers.get(when.operation) ?? []), answerIn(then.expected)]));
    }
  }
  return answers;
};

const coveredOf = (domain: ContractWithFeatures): Map<string, Set<string>> => {
  const covered = new Map<string, Set<string>>();
  for (const { read } of domain.features) {
    for (const { when, then } of read.feature?.scenarios ?? []) {
      if (when.kind !== "run" || (then.kind !== "output" && then.kind !== "no-value-output")) continue;
      const outputs = covered.get(when.operation) ?? new Set<string>();
      outputs.add(then.output);
      covered.set(when.operation, outputs);
    }
  }
  return covered;
};

const refusingIn = (domain: ContractWithFeatures): Set<string> =>
  new Set(domain.features.flatMap(({ read }) => (read.feature?.scenarios ?? []).flatMap(({ then }) => (then.kind === "value-refused" || then.kind === "input-refused" ? [then.rule] : []))));

const refusalTold = (domain: ContractWithFeatures, name: string, rule: string): { fix?: string; example?: string } => {
  const used = Object.values(domain.model.definitions).find(({ rules }) => rules.some((use) => use.rule === rule));
  const fix = `Add the scenario to a feature file in ${featuresFolder(domain.contract)}, with a value that the rule refuses`;
  return used === undefined ? {} : { fix, example: refusedScenario(`${name} refuses a value`, used.urn, rule) };
};

export const operationGaps = (domain: ContractWithFeatures): Map<string, string[]> => {
  const covered = coveredOf(domain);
  const checks = checksOfRules(domain);
  const conditions = conditionsIn(domain);
  const answers = answersOf(domain);
  const gaps = new Map<string, string[]>();
  for (const [name, operation] of Object.entries(domain.model.operations)) {
    const place = `${domain.contract}#/operations/${name}`;
    const file = `${featuresFolder(domain.contract)}/${name}.feature`;
    const outputs = covered.get(operation.urn) ?? new Set<string>();
    if (conditions.has(operation.urn)) {
      const given = answers.get(operation.urn);
      if (given?.has(true) !== true || !given.has(false)) {
        const missing = [true, false].filter((answer) => given?.has(answer) !== true).map(String);
        const example = missing.map((answer) => runScenario(domain.model, `${name} gives ${answer}`, operation, operation.outputs[0]!.name, answer)).join("\n\n");
        gaps.set(operation.urn, problemLines(place, { ...problem(0, coveredConditionRule), message: `Must have a filled scenario that expects ${missing.join(" and one that expects ")}`, fix: `Add the scenario to ${file}, with an input in place of each <...>`, example }));
      }
      continue;
    }
    if (checks.has(operation.urn)) continue;
    const lines = operation.outputs.flatMap((output, index) => (outputs.has(output.name) ? [] : problemLines(`${place}/outputs/${String(index)}`, { ...problem(0, coveredOutputRule), message: `Must have a filled scenario that expects the output ${output.name}`, fix: `Add the scenario to ${file}, with a value in place of each <...>`, example: runScenario(domain.model, `${name} gives ${output.name}`, operation, output.name, output.value === undefined ? undefined : EXPECTED) })));
    if (lines.length > 0) gaps.set(operation.urn, lines);
  }
  const refusing = refusingIn(domain);
  for (const [name, rule] of Object.entries(domain.model.rules)) {
    if (rule.check === "none" || refusing.has(rule.urn) || answers.get(rule.check)?.has(false) === true) continue;
    gaps.set(rule.check, [...(gaps.get(rule.check) ?? []), ...problemLines(`${domain.contract}#/rules/${name}`, { ...problem(0, coveredRuleRule), ...refusalTold(domain, name, rule.urn) })]);
  }
  return gaps;
};

export const coverageLines = (domains: ContractWithFeatures[]): string[] => domains.flatMap((domain) => {
    const broken = new Set(domain.features.flatMap(({ path, read }) => (read.problems.length > 0 ? [`${domain.model.contract.urn}:operation:${basename(path, ".feature")}`] : [])));
    return [...operationGaps(domain)].flatMap(([operation, lines]) => (broken.has(operation) ? [] : lines));
  });
