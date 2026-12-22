import { checkContractFiles } from "../contract/check-set.ts";
import type { ContractCheckingImplementation, SetCheckInputFields } from "./contract-checking.generated.ts";

const RULE = "urn:urn-smith:contract-checking:rule:";

const holds =
  (rule: string) =>
  (input: SetCheckInputFields): boolean =>
    !Object.values(checkContractFiles(Object.entries(input.value).map(([name, text]) => ({ name, text }))))
      .flat()
      .some((problem) => problem.rule === `${RULE}${rule}`);

export const implementation: ContractCheckingImplementation = {
  acyclicPartsCheck: holds("acyclic-parts"),
  acyclicUsesCheck: holds("acyclic-uses"),
  listedPlaceCheck: holds("listed-place"),
  blockStyleCheck: holds("block-style"),
  bodyFormCheck: holds("body-form"),
  boundNameCheck: holds("bound-name"),
  callArgumentsCheck: holds("call-arguments"),
  conditionFitsOperationCheck: holds("condition-fits-operation"),
  contractFileNameCheck: holds("contract-file-name"),
  deprecatedPartCheck: holds("deprecated-part"),
  distinctVariantsCheck: holds("distinct-variants"),
  domainMatchesFileCheck: holds("domain-matches-file"),
  finiteDefinitionCheck: holds("finite-definition"),
  freeDomainNameCheck: holds("free-domain-name"),
  freeGeneratedNameCheck: holds("free-generated-name"),
  guardedReadCheck: holds("guarded-read"),
  identifiedContractCheck: holds("identified-contract"),
  identifierPropertyCheck: holds("identifier-property"),
  knownPartCheck: holds("known-part"),
  knownPropertyCheck: holds("known-property"),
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
  typeMatchCheck: holds("type-match"),
  uniqueDomainCheck: holds("unique-domain"),
};
