# 0078: Refuse constructor and prototype in names and choices

Status: accepted

Date: 2026-12-22

PR: [#292](https://github.com/heyshadowsmith/urn-forge-next/pull/292)

## Context

Each JavaScript object has the properties `constructor` and `__proto__`, and a function can also have `prototype`.
The pure subset refuses each text in an implementation that holds one of these words.
But `check` accepted them as choices of `one-of-choices` and inside longer names, such as a domain `prototype-lab`.
So an implementation could not give such a choice, or fail with the URN of its operation.
The stub that `build` wrote for such a domain also broke the pure subset.
The author found this only in `test`.

## Options considered

- The check refuses these words, so the author picks others before any code exists.

## Decision

The rule `free-key` refuses each text that is or holds `constructor`, `prototype` or `__proto__`.
It applies to these names and values:

- the name of a namespace, a domain or an operation.
- the name of a property, a variant or an output, and the `tag` of a union.
- each choice of `one-of-choices`.

It does not apply to a definition or a rule, because an implementation does not need their names in a text.

A map refuses the three words as keys.
When the type of the keys also refuses the word, the issue is now the issue of that type.
So a property `constructor` breaks `free-key`, and not `value-fits-type`.
This changes one part of [decision 0060](0060-refuse-the-keys-of-every-javascript-object.md), which gave each such key a `value-fits-type` issue.

## Consequences

A contract that uses one of these words now fails check until the author renames it.
A contract cannot list a choice that another system spells with one of these words.
The pure subset stays as it is, with no exception to explain or to attack.

## Code

- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
- [`products/urn-smith/src/contract/rule-arguments.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/rule-arguments.ts)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
