# 0009: Write each rule use in one form

Status: amended by 0073

Date: 2026-12-08

PR: [#97](https://github.com/heyshadowsmith/urn-forge-next/pull/97)

## Context

Each definition lists the rules that its values keep, such as a lowest value or a longest text.
A rule use must read the same whatever rule it names, and two uses must never hide which bound holds.

## Options considered

- Positional arguments, such as minimum: 0, would read differently once a rule takes a second parameter.
- A bare rule name for a rule with no arguments would give rule uses two forms.
- Bounds as keys of the definition, such as minimum: 0, would make each bound a special word instead of a rule.

## Decision

Each rule use is a map of one entry: the name of the rule, and a map of its arguments by name, such as `- minimum: {bound: 0}`.
A rule with no arguments takes `{}`.
An argument is a string, a number, `true` or `false`, a list of arguments or a map of arguments.

Each measure has at most one lower and one upper bound, under `urn:urn-forge:contract-language:rule:one-bound-per-side`.
Each lower bound is at most the upper bound of its measure, under `urn:urn-forge:contract-language:rule:bounds-in-order`.
The measures are the value, the length of a text, the items of a list and the entries of a map.

## Consequences

A rule use may name a rule that does not exist until the names are resolved.
When either bound is exclusive, the lower bound must be below the upper bound.
A measure with both bounds needs a number in each, or the pair is refused.

## Code

- [`src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
