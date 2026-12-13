import { uncoveredBodyRule, uncoveredOutputRule } from "../emit/domain/scenario-checking.gen.ts";
import { type Domain, problemLines } from "./folder.ts";
import { problem } from "./read.ts";

const checksOfRules = (domain: Domain): Set<string> => new Set([domain.model, ...domain.byUrn.values()].flatMap((model) => Object.values(model.rules).map((rule) => rule.check)));

const coveredOf = (domain: Domain): Map<string, Set<string>> => {
  const covered = new Map<string, Set<string>>();
  for (const { read } of domain.features) {
    for (const { when, then } of read.feature?.scenarios ?? []) {
      if (when.kind !== "run" || then.kind !== "output") continue;
      const outputs = covered.get(when.operation) ?? new Set<string>();
      outputs.add(then.output);
      covered.set(when.operation, outputs);
    }
  }
  return covered;
};

export const coverageLines = (domains: Domain[]): string[] =>
  domains.flatMap((domain) => {
    const covered = coveredOf(domain);
    const checks = checksOfRules(domain);
    return Object.entries(domain.model.operations).flatMap(([name, operation]) => {
      const place = `${domain.contract}#/operations/${name}`;
      const outputs = covered.get(operation.urn) ?? new Set<string>();
      if (checks.has(operation.urn)) return [];
      if (operation.body !== "none") return outputs.size > 0 ? [] : problemLines(place, problem(0, uncoveredBodyRule));
      return operation.outputs.flatMap((output, index) => (output.value === undefined || outputs.has(output.name) ? [] : problemLines(`${place}/outputs/${String(index)}`, problem(0, uncoveredOutputRule))));
    });
  });
