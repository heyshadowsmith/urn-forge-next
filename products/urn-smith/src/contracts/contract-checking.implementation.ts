import { checkContractFiles, type Problem } from "../contract/check-set.ts";
import { checkingRule } from "../contract/problem.ts";
import { CORE_RULE } from "../model/parts.ts";
import type { ContractCheckingImplementation, Definition, OutputEntry, RuleUse, RuleUses, SetCheckInputFields } from "./contract-checking.generated.ts";
import { Decimal, valueOf } from "./runtime.ts";

const problemsOf = ({ value }: SetCheckInputFields): Record<string, Problem[]> => checkContractFiles(Object.entries(value).map(([name, text]) => ({ name, text })));

const holds =
  (rule: string) =>
  (input: SetCheckInputFields): boolean =>
    !Object.values(problemsOf(input))
      .flat()
      .some((problem) => problem.rule === checkingRule(rule));

const RESERVED = /^(?:boolean|decimal|string|object|array|map|union|none|always|otherwise|any)$/;

const isKind = ({ type }: Definition, kind: string): boolean => valueOf(type, "name") === kind;

const guardsOf = (outputs: readonly OutputEntry[]): string[] => outputs.flatMap((output) => Object.values(output).map(({ when }) => when));

const MEASURES = [
  { lower: ["at-least-bound", "more-than-bound"], upper: ["at-most-bound", "less-than-bound"], parameter: "bound" },
  { lower: ["at-least-characters"], upper: ["at-most-characters"], parameter: "count" },
  { lower: ["at-least-items"], upper: ["at-most-items"], parameter: "count" },
  { lower: ["at-least-entries"], upper: ["at-most-entries"], parameter: "count" },
];

const isOneOf = (use: RuleUse, rules: string[]): boolean => rules.some((rule) => Object.hasOwn(use, `${CORE_RULE}${rule}`));

const usesOf = (uses: RuleUses, rules: string[]): RuleUse[] => uses.filter((use) => isOneOf(use, rules));

const boundOf = (use: RuleUse, parameter: string): Decimal | undefined =>
  Object.values(use)
    .flatMap((given) => Object.entries(given))
    .flatMap(([name, bound]) => (name === parameter && bound.kind === "number" ? [bound.value] : []))[0];

const inOrder = (low: RuleUse, high: RuleUse, parameter: string): boolean => {
  const [from, to] = [boundOf(low, parameter), boundOf(high, parameter)];
  if (from === undefined || to === undefined) return false;
  const difference = from.compare(to);
  return isOneOf(low, ["more-than-bound"]) || isOneOf(high, ["less-than-bound"]) ? difference < 0 : difference <= 0;
};

export const implementation: ContractCheckingImplementation = {
  notReservedCheck: ({ value }) => !RESERVED.test(value),
  oneEntryCheck: ({ value }) => Object.keys(value).length === 1,
  structureOfAnObjectCheck: ({ value }) => (isKind(value, "object") ? value.properties !== undefined : value.properties === undefined && value.identifier === undefined),
  structureOfAnArrayCheck: ({ value }) => isKind(value, "array") === (value.items !== undefined),
  structureOfAMapCheck: ({ value }) => (isKind(value, "map") ? value.keys !== undefined && value.values !== undefined : value.keys === undefined && value.values === undefined),
  structureOfAUnionCheck: ({ value }) => (isKind(value, "union") ? value.variants !== undefined : value.variants === undefined),
  guardsInOrderCheck: ({ value }) => {
    const guards = guardsOf(value);
    if (guards.length === 1) return guards.includes("always");
    return !guards.includes("always") && guards.every((guard, index) => (guard === "otherwise") === (index === guards.length - 1));
  },
  oneBoundPerSideCheck: ({ value }) => MEASURES.every(({ lower, upper }) => usesOf(value, lower).length <= 1 && usesOf(value, upper).length <= 1),
  boundsInOrderCheck: ({ value }) => MEASURES.every(({ lower, upper, parameter }) => usesOf(value, lower).every((low) => usesOf(value, upper).every((high) => inOrder(low, high, parameter)))),
  readablePathCheck: ({ error }) => error === "",
  freeKeyCheck: ({ value }) => !/constructor|prototype|__proto__/.test(value),
  satisfiableDefinitionCheck: holds("satisfiable-definition"),
  knownPropertyCheck: holds("known-property"),
  statePropertyWithChoicesCheck: holds("state-property-with-choices"),
  knownStateCheck: holds("known-state"),
  reachableStateCheck: holds("reachable-state"),
  noTransitionFromFinalCheck: holds("no-transition-from-final"),
  pathToFinalStateCheck: holds("path-to-final-state"),
  subjectInAndOutCheck: holds("subject-in-and-out"),
  oneEntryPerFromStateCheck: holds("one-entry-per-from-state"),
  operationInTransitionsCheck: holds("operation-in-transitions"),
  ruleCheckGivesBooleanCheck: holds("rule-check-gives-boolean"),
  contractInFolderCheck: ({ value }) => Object.keys(value).some((name) => name.endsWith(".contract.yaml")),
  acyclicPartsCheck: holds("acyclic-parts"),
  acyclicUsesCheck: holds("acyclic-uses"),
  listedPlaceCheck: holds("listed-place"),
  blockStyleCheck: holds("block-style"),
  conditionFitsOperationCheck: holds("condition-fits-operation"),
  contractFileNameCheck: holds("contract-file-name"),
  deprecatedPartCheck: holds("deprecated-part"),
  statedRequiredPropertiesCheck: holds("stated-required-properties"),
  iRegexpPatternCheck: holds("i-regexp-pattern"),
  stringKeysCheck: holds("string-keys"),
  domainMatchesFileCheck: holds("domain-matches-file"),
  finiteDefinitionCheck: holds("finite-definition"),
  noCycleThroughGenericCheck: holds("no-cycle-through-generic"),
  freeDomainNameCheck: holds("free-domain-name"),
  freeGeneratedNameCheck: holds("free-generated-name"),
  identifiedContractCheck: holds("identified-contract"),
  identifierPropertyCheck: holds("identifier-property"),
  knownPartCheck: holds("known-part"),
  listedContractCheck: holds("listed-contract"),
  loadedContractCheck: holds("loaded-contract"),
  messageParametersCheck: holds("message-parameters"),
  namedContractCheck: holds("named-contract"),
  oneFilePerContractCheck: holds("one-file-per-contract"),
  parseRuleInCoreCheck: holds("parse-rule-in-core"),
  pinnedVersionCheck: holds("pinned-version"),
  plainDecimalCheck: holds("plain-decimal"),
  rightSectionCheck: holds("right-section"),
  ruleArgumentsCheck: holds("rule-arguments"),
  taggedVariantsCheck: holds("tagged-variants"),
  typeArgumentsMatchCheck: holds("type-arguments-match"),
  typeWithStructureCheck: holds("type-with-structure"),
  validYamlCheck: holds("valid-yaml"),
  uniqueDomainCheck: holds("unique-domain"),
  problemsOfSet: (input) => Object.entries(problemsOf(input)).flatMap(([file, problems]) => problems.map(({ line, ...problem }) => ({ file, ...problem, line: Decimal.of(String(line)) }))),
};
