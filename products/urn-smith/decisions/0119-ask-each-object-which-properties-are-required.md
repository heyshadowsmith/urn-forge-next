# 0119: Ask each object which properties are required

Status: accepted

Date: 2026-12-28

PR: [#355](https://github.com/heyshadowsmith/urn-forge-next/pull/355)

## Context

A property of an object is optional until the rule `required-properties` names it, and `check contract` did not say so.
In a trial, an agent wrote five objects without that rule, and saw in the generated code that each property could be missing.
An object whose properties can all be missing could not say so, because the list of the rule needed one name or more.

## Options considered

- Making each property required by default would change the meaning of each contract that exists.
- An error in place of a warning would stop every command for a contract that is still in work.
- Telling it only in the docs would miss an agent that has only the commands.

## Decision

`check contract` gives the warning `stated-required-properties` for each object without the rule `required-properties`.
An object whose properties can all be missing has the rule with `properties: none`.
A definition that narrows an object gets no warning.

## Consequences

A contract that passed with --strict can now fail until each object has required-properties.

## Code

- [`products/urn-smith/src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
