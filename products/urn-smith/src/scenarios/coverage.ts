import { parse } from "yaml";
import { conditionsOf } from "../model/model.ts";
import { compiledBodyCoveredRule, coveredConditionRule, coveredOutputRule, coveredRuleRule } from "../contracts/scenario-checking.generated.ts";
import { problemLines } from "../contract/check-set.ts";
import { type ContractWithFeatures } from "./folder.ts";
import { problem } from "./read.ts";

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

export const operationGaps = (domain: ContractWithFeatures): Map<string, string[]> => {
  const covered = coveredOf(domain);
  const checks = checksOfRules(domain);
  const conditions = conditionsIn(domain);
  const answers = answersOf(domain);
  const gaps = new Map<string, string[]>();
  for (const [name, operation] of Object.entries(domain.model.operations)) {
    const place = `${domain.contract}#/operations/${name}`;
    const outputs = covered.get(operation.urn) ?? new Set<string>();
    if (conditions.has(operation.urn)) {
      const given = answers.get(operation.urn);
      if (given?.has(true) !== true || !given.has(false)) gaps.set(operation.urn, problemLines(place, problem(0, coveredConditionRule)));
      continue;
    }
    if (checks.has(operation.urn)) continue;
    const lines =
      operation.body !== "none"
        ? outputs.size > 0
          ? []
          : problemLines(place, problem(0, compiledBodyCoveredRule))
        : operation.outputs.flatMap((output, index) => (outputs.has(output.name) ? [] : problemLines(`${place}/outputs/${String(index)}`, problem(0, coveredOutputRule))));
    if (lines.length > 0) gaps.set(operation.urn, lines);
  }
  const refusing = refusingIn(domain);
  for (const [name, rule] of Object.entries(domain.model.rules)) {
    if (rule.check === "none" || refusing.has(rule.urn) || answers.get(rule.check)?.has(false) === true) continue;
    gaps.set(rule.check, [...(gaps.get(rule.check) ?? []), ...problemLines(`${domain.contract}#/rules/${name}`, problem(0, coveredRuleRule))]);
  }
  return gaps;
};

export const coverageLines = (domains: ContractWithFeatures[]): string[] => domains.flatMap((domain) => [...operationGaps(domain).values()].flat());
