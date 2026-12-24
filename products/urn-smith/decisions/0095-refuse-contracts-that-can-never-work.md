# 0095: Refuse contracts that can never work

Status: accepted

Date: 2026-12-24

PR: [#322](https://github.com/heyshadowsmith/urn-forge-next/pull/322)

## Context

The `check` command passed contracts that could never work.
The rules of a definition could refuse each value together, such as a `uuid` of at most 16 characters.
[Decision 0009](0009-write-each-rule-use-in-one-form.md) refuses crossed bounds, but only when one definition has both of them.
An object could require a property that it does not have.
A rule could name a check that gives a decimal, and then the rule refused nothing.
A folder with no contract passed, and so did a contract in a file such as `billing.yaml`.

The author learned of the problem from a scenario stub that stayed empty, from the TypeScript compiler, or not at all.

## Options considered

- A warning from the value generator would also flag a definition that is only hard to meet.
- An error for a misnamed file would stop the check of a folder whose other contracts are correct.

## Decision

The contract-checking contract gets four rules, each with the severity `error`:

- `satisfiable-definition` refuses a definition when its standard rules prove that no value can meet it, also across a narrowing.
- `known-property` refuses a name in `required-properties` that is not a property of the object.
- `rule-check-gives-boolean` refuses a rule whose check does not have one output that is a boolean.
- `contract-in-folder` refuses a folder with no contract file.

The rule `type-arguments-match` also refuses a type argument of a kind that its type parameter does not list.
A contract in a YAML file with another name gets a warning of `contract-file-name`, with the correct name.

The proof uses only fixed facts: bounds, counts, digits, factors, choices, the lengths of the standard formats and the number of values of a type.
It does not run the rules of a contract, so `check` gives the same answer each time.

When `build` finds no input for a scenario stub, the stub says so, and says why.

## Consequences

A contract that passed before can now fail, when no value could ever meet it.
The check proves only what the standard rules show, so an impossible contract can still pass.

## Code

- [`products/urn-smith/src/contract/satisfiable.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/satisfiable.ts)
- [`products/urn-smith/src/contract/conditions.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/conditions.ts)
- [`products/urn-smith/src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
- [`products/urn-smith/src/shell/contract-files.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/contract-files.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/scenarios/stubs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/stubs.ts)
