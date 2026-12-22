import { compiledBodyCoveredRule, coveredOutputRule } from "../contracts/scenario-checking.generated.ts";
import { problemLines } from "../contract/check-set.ts";
import { type ContractWithFeatures } from "./folder.ts";
import { problem } from "./read.ts";

const checksOfRules = (domain: ContractWithFeatures): Set<string> => new Set([domain.model, ...domain.byUrn.values()].flatMap((model) => Object.values(model.rules).map((rule) => rule.check)));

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

export const operationGaps = (domain: ContractWithFeatures): Map<string, string[]> => {
  const covered = coveredOf(domain);
  const checks = checksOfRules(domain);
  const gaps = new Map<string, string[]>();
  for (const [name, operation] of Object.entries(domain.model.operations)) {
    const place = `${domain.contract}#/operations/${name}`;
    const outputs = covered.get(operation.urn) ?? new Set<string>();
    if (checks.has(operation.urn)) continue;
    const lines =
      operation.body !== "none"
        ? outputs.size > 0
          ? []
          : problemLines(place, problem(0, compiledBodyCoveredRule))
        : operation.outputs.flatMap((output, index) => (output.value === undefined || outputs.has(output.name) ? [] : problemLines(`${place}/outputs/${String(index)}`, problem(0, coveredOutputRule))));
    if (lines.length > 0) gaps.set(operation.urn, lines);
  }
  return gaps;
};

export const coverageLines = (domains: ContractWithFeatures[]): string[] => domains.flatMap((domain) => [...operationGaps(domain).values()].flat());
