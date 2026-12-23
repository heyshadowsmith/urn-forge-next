# 0019: Check the arguments and the place of each rule use

Status: amended by 0084

Date: 2026-12-08

PR: [#111](https://github.com/heyshadowsmith/urn-forge-next/pull/111)

## Context

A rule use with a wrong argument or on the wrong kind fails only when the rule runs.
A rule declares no parameters, so the input of its check is the one place that lists them.
The bound checks already read rule arguments, but nothing checked them against the rule.

## Options considered

- A parameters field on each rule would state each parameter twice.
- Checking names only would let a bound of the wrong type pass until a value breaks it.
- Checking applies-to by kind alone would let a check read a value that it cannot take.

## Decision

The parameters of a rule are the properties of the input of its check, except the names that its place reserves.
A definition reserves `value`, an output reserves `input` and `output`, and an operation reserves `input`.
A rule use gives each required parameter and no other name.
Each argument is a literal of the type of its parameter.
The type of the place sets each type parameter of the check.

A contract uses a rule only at a place that the `applies-to` of the rule lists.
On a definition, the place is the kind of the definition after each narrowing.
The reserved inputs of the check must also accept the values of the place.
When the place is incorrect, the check reports the place and skips the arguments.

The check reports these problems under `rule-arguments` and `applies-to`.
The full URN of each rule starts with `urn:urn-forge:contract-language:rule:`.
The type engine of the body checks moves into its own module.
Thus, all checks use the same type engine to fit types.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: a contract has no body, so only the rule arguments use the type engine.

## Consequences

A new parameter on the input of a check changes every use of its rule.
A rule on a new kind needs its applies-to and the input of its check to change.
The arguments of a rule are literals, so a use cannot compute its bound.

## Code

- [`src/contract/rule-arguments.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/rule-arguments.ts)
- [`src/contract/types.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/types.ts)
- [`src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
