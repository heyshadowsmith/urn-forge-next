# 0070: Name each rule by the requirement it states

Status: amended by 0084

Date: 2026-12-20

PR: [#271](https://github.com/heyshadowsmith/urn-forge-next/pull/271)

## Context

Some rules of the product had names that said what must hold, such as `known-part` and `listed-contract`.
Other rules had names that said what was incorrect, such as `build-missing`, `surviving-mutant` and `scenario-breaks-contract`.
The rule `load` had the name of a read, and the rule `applies-to` had the name of a contract key.
Each failure message of these rules starts with `Must` and says what must hold.

The code of the references used the word "sort" for the third part of a part URN, such as `definition`.
The records 0015, 0016, 0019, 0033, 0044, 0047, 0056 and 0057 use the previous rule names.
The record 0052 uses the word "sort" for that part.
The record 0033 had the status `amended by 0064`, from [decision 0064](0064-call-the-code-a-user-writes-the-implementation.md).
The record 0044 had the status `amended by 0066`, from [decision 0066](0066-mutate-only-the-operations-that-changed.md).

## Options considered

- Keeping the failure names would leave some rules named for the error and some for the rule.
- Naming each rule by its failure would rename known-part and every other rule named for its rule.
- Keeping the old names as aliases would give one rule two URNs.

## Decision

Each rule of the product has a name that says what must hold, not what is incorrect.
These rules of `urn:urn-smith:contract-checking` have new names:

| Previous name | New name |
| --- | --- |
| `load` | `readable-path` |
| `applies-to` | `listed-place` |
| `right-sort` | `right-section` |

These rules of `urn:urn-smith:scenario-checking` have new names:

| Previous name | New name |
| --- | --- |
| `build-missing` | `built-files-present` |
| `unknown-step` | `known-step` |
| `unfilled-input` | `filled-input` |
| `unfilled-scenario` | `filled-scenario` |
| `scenario-breaks-contract` | `step-value-fits-type` |
| `scenario-failed` | `passing-scenario` |
| `contract-violation` | `output-keeps-rules` |
| `body-disagrees` | `scenario-matches-compiled-body` |
| `uncovered-output` | `covered-output` |
| `uncovered-body` | `compiled-body-covered` |
| `property-failed` | `generated-inputs-pass` |
| `surviving-mutant` | `killed-mutant` |

[Decision 0084](0084-keep-implementation-out-of-contracts.md) removes the rules `scenario-matches-compiled-body` and `compiled-body-covered`.

The name of the check operation of each rule starts with the new rule name, such as `readable-path-check`.
Each feature file of a renamed check of `urn:urn-smith:contract-checking` has the name of its operation.
The contract key `applies-to` keeps its name.

The failure message of `plain-number` is now "Must write each number as digits, such as 1000".
The code of the references now uses the word "section" for the third part of a part URN.
Each rule keeps what it checks and its fix.

The records 0015, 0016, 0019, 0033, 0044, 0047, 0052, 0056 and 0057 do not change, except for their status.
They now have the status `amended by 0070`.

## Consequences

A tool that matches an old rule URN in the output of check or test must now match the new URN.
Each rule name now reads as the line that its failure message says must hold.

## Code

- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
- [`products/urn-smith/src/contract/rule-arguments.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/rule-arguments.ts)
- [`products/urn-smith/src/contracts/contract-checking.features/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-smith/src/contracts/contract-checking.features)
- [`products/urn-smith/src/contracts/contract-checking.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.implementation.ts)
- [`products/urn-smith/src/contracts/scenario-checking.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.implementation.ts)
- [`products/urn-smith/src/scenarios/coverage.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/coverage.ts)
- [`products/urn-smith/src/scenarios/read.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/read.ts)
- [`products/urn-smith/src/shell/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/run.ts)
- [`products/urn-smith/src/shell/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/cli.ts)
