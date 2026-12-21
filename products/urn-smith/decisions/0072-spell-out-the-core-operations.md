# 0072: Spell out the core operations

Status: accepted

Date: 2026-12-20

PR: [#273](https://github.com/heyshadowsmith/urn-forge-next/pull/273)

## Context

The core contract `urn:urn-smith:core` named seven operations with short names: `div`, `pow`, `sqrt`, `abs`, `concat`, `characters` and `contains`.
The input definitions of `div` and `pow` were `div-input` and `pow-input`.
[Decision 0039](0039-stop-and-and-or-as-soon-as-the-left-side-decides.md) names the core operation `contains`, and [decision 0047](0047-expect-a-run-to-fail.md) names the core operation `div`.
The records 0039 and 0047 have the status `amended by 0072`.

## Options considered

- Keeping the short names would leave div, pow and sqrt for a reader to decode.
- Renaming only the math operations would leave concat, characters and contains short.
- Naming characters as chars would still not say that it splits by code point.

## Decision

Seven core operations of `urn:urn-smith:core` have new names.
The generated code gives each member a name that matches its operation:

| Old operation | New operation | Member |
| --- | --- | --- |
| `div` | `divide` | `divide` |
| `pow` | `power` | `power` |
| `sqrt` | `square-root` | `squareRoot` |
| `abs` | `absolute` | `absolute` |
| `concat` | `concatenate` | `concatenate` |
| `characters` | `code-points` | `codePoints` |
| `contains` | `contains-text` | `containsText` |

The input definitions `div-input` and `pow-input` are now `divide-input` and `power-input`.
The feature file of each renamed operation in `core.features` has the name of its operation, such as `square-root.feature`.
The core operations `transform`, `has`, `has-key`, `parts`, `from-parts` and `contains-item` keep their names.
The methods `divide`, `pow` and `sqrt` of the runtime `Decimal` keep their names.
The records 0039 and 0047 do not change, except for their status.

## Consequences

A contract that calls an old operation URN must now call its new name.
Each core operation now reads as a word, so a reader needs no table of short forms.
The name contains-text sits next to contains-item, so each says what it searches.

## Code

- [`products/urn-smith/src/contracts/core.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.contract.yaml)
- [`products/urn-smith/src/contracts/core.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/core.implementation.ts)
- [`products/urn-smith/src/contracts/core.features/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-smith/src/contracts/core.features)
- [`products/urn-smith/src/contracts/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/runtime.ts)
- [`products/urn-smith/src/value-generator/reference-evaluator.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/reference-evaluator.ts)
