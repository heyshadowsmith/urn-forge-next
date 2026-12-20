# 0073: Spell out the core rule names

Status: accepted

Date: 2026-12-20

PR: [#274](https://github.com/heyshadowsmith/urn-forge-next/pull/274)

## Context

The core contract `urn:urn-smith:core` named its rules with names from JSON Schema, such as `minimum`, `min-length` and `unique-items`.
Some names were short forms, such as `enum` and `scale`, and the parameter of `pattern` was `regex`.
The checker found an exclusive bound by the prefix `exclusive-` of its rule name.
The records 0006, 0009, 0025, 0028, 0036, 0042, 0043, 0052, 0060 and 0065 name rules of the core by their old names.
These records have the status `amended by 0073`.

## Options considered

- Keeping the JSON Schema names would tie each rule to a standard that URN Smith does not follow.
- Shorter names such as at-least and at-most would not say which measure each rule bounds.
- Keeping regex as the parameter of matches-pattern would leave one short form in the rules.
- Keeping the exclusive- prefix would tie bounds-in-order to a naming convention.

## Decision

Each rule of `urn:urn-smith:core` has a new name, and its check operation is the new name with `-check`:

| Old rule | New rule |
| --- | --- |
| `enum` | `one-of-choices` |
| `minimum` | `at-least-bound` |
| `exclusive-minimum` | `more-than-bound` |
| `maximum` | `at-most-bound` |
| `exclusive-maximum` | `less-than-bound` |
| `scale` | `at-most-fraction-digits` |
| `multiple-of` | `multiple-of-factor` |
| `min-length` | `at-least-characters` |
| `max-length` | `at-most-characters` |
| `pattern` | `matches-pattern` |
| `format` | `standard-format` |
| `min-items` | `at-least-items` |
| `max-items` | `at-most-items` |
| `unique-items` | `distinct-items` |
| `min-entries` | `at-least-entries` |
| `max-entries` | `at-most-entries` |
| `required` | `required-properties` |
| `type` | `value-fits-type` |
| `unknown-key` | `known-key` |

The parameter of `matches-pattern` is `pattern`, so its message is `Must match {pattern}`.
The rule `bounds-in-order` finds an exclusive bound by the names `more-than-bound` and `less-than-bound`.
The definitions of the core, such as `enum-input`, `bound-input` and `pattern-input`, keep their names.
The core operations that are not checks of rules keep their names.
The records that this record amends keep their text, and only their status changes.

## Consequences

A contract that uses an old rule URN must now use its new name.
Each rule name reads as the requirement it states, so a reader needs no JSON Schema.
The checker no longer finds an exclusive bound by a prefix of its name.
A use of matches-pattern now writes pattern, not regex, as its argument.

## Code

- [`products/urn-smith/src/contract/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/core.contract.yaml)
- [`products/urn-smith/src/contract/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/contract-checking.contract.yaml)
- [`products/urn-smith/src/emit/domain/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/domain/core.implementation.ts)
- [`products/urn-smith/src/emit/domain/core.features/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-smith/src/emit/domain/core.features)
- [`products/urn-smith/src/emit/domain/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/domain/runtime.ts)
- [`products/urn-smith/src/model/normalize.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/normalize.ts)
