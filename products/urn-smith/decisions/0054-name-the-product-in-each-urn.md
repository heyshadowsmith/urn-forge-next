# 0054: Name the product in each URN

Status: accepted

Date: 2026-12-16

PR: [#198](https://github.com/heyshadowsmith/urn-forge-next/pull/198)

## Context

The product gets the name URN Smith before its first release.
After that release, its URNs freeze.
Each URN of the core, the contract-checking contract and the scenario-checking contract starts with `urn:urn-forge:`.
The examples and the fixtures use the same prefix for each rule, definition and operation of the core that they name.

## Options considered

- Every product URN becomes urn:urn-smith:, so the URNs carry the new name before they freeze.
- The URNs keep urn:urn-forge:, so nothing is rebuilt, but every URN names the old project.

## Decision

The core, the contract-checking contract and the scenario-checking contract have the namespace `urn-smith`, such as `urn:urn-smith:core`.
Each URN that starts with `urn:urn-forge:` now starts with `urn:urn-smith:`.
The other parts of each URN do not change.
The older records keep `urn:urn-forge:` as history.
Read each URN in these records with the new prefix:

- [Decision 0006](0006-describe-each-domain-in-a-domain-contract.md)
- [Decision 0008](0008-write-each-number-as-one-plain-decimal.md)
- [Decision 0009](0009-write-each-rule-use-in-one-form.md)
- [Decision 0013](0013-write-each-map-and-list-in-block-style.md)
- [Decision 0014](0014-resolve-each-name-in-a-type.md)
- [Decision 0015](0015-name-every-part-by-its-urn.md)
- [Decision 0016](0016-check-contracts-as-one-given-set.md)
- [Decision 0017](0017-ship-one-core-contract-in-each-set.md)
- [Decision 0018](0018-check-the-names-types-and-guards-of-each-body.md)
- [Decision 0019](0019-check-the-arguments-and-place-of-each-rule-use.md)
- [Decision 0020](0020-refuse-cycles-and-definitions-with-no-finite-value.md)
- [Decision 0021](0021-name-only-parameters-in-rule-messages.md)
- [Decision 0022](0022-check-identifiers-references-and-union-tags.md)
- [Decision 0023](0023-warn-on-deprecated-parts-of-other-contracts.md)
- [Decision 0028](0028-share-one-runtime-among-the-generated-files.md)
- [Decision 0036](0036-move-a-tool-contract-to-a-domain-contract.md)
- [Decision 0040](0040-map-a-lifecycle-of-verdicts-to-guarded-outputs.md)
- [Decision 0042](0042-report-each-missing-property-at-its-path.md)
- [Decision 0043](0043-describe-the-contract-language-in-a-contract.md)
- [Decision 0044](0044-grade-each-core-with-scenarios.md)
- [Decision 0052](0052-name-each-shape-problem-by-a-rule-of-the-core.md)

## Consequences

Each URN that the product ships carries the name of the product.

## Code

- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`products/urn-smith/src/contract/types.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/types.ts)
