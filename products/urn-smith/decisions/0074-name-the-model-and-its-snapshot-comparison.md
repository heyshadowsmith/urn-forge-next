# 0074: Name the model and its snapshot comparison

Status: accepted

Date: 2026-12-20

PR: [#276](https://github.com/heyshadowsmith/urn-forge-next/pull/276)

## Context

The types of the model had names that end in `Ir`, such as `ContractIr`, `TypeIr` and `OperationIr`.
The functions that build parts of the model had names that end in `Ir`, such as `typeIr` and `operationIr`.
The file `src/model/ratchet.ts` compared each model with its snapshot through `ratchetSections`.
The function `ratchetedModels` listed the models that have a snapshot.

The message of a changed section said `<name>: the locked section <section> differs from its snapshot`.
The records 0003 and 0027 use the words ratchet, ratcheted contract, IR section and locked section.
These records have the status `amended by 0074`.

## Options considered

- Keeping the Ir suffix would leave the code with a name that the docs no longer use.
- Naming the types ...Section would confuse a part of the model with a section of its snapshot.
- Keeping ratchet.ts would name the file for a metaphor, not for what it does.

## Decision

Each type of the model and each function that builds a part of the model ends in `Model`, not `Ir`:

| Old name | New name |
| --- | --- |
| `ContractIr` | `ContractModel` |
| `TypeIr` | `TypeModel` |
| `ValueIr` | `ValueModel` |
| `BodyIr` | `BodyModel` |
| `OperationIr` | `OperationModel` |
| `DefinitionIr` | `DefinitionModel` |
| `RuleUseIr` | `RuleUseModel` |
| `RuleIr` | `RuleModel` |
| `PropertyIr` | `PropertyModel` |
| `OutputIr` | `OutputModel` |
| `MessageIr` | `MessageModel` |
| `VariantIr` | `VariantModel` |
| `typeIr` | `typeModel` |
| `valueIr` | `valueModel` |
| `engineIr` | `engineModel` |
| `ruleIr` | `ruleModel` |
| `operationIr` | `operationModel` |
| `definitionIr` | `definitionModel` |

The file `src/model/compare-snapshots.ts` compares each model with its snapshot through `changedSnapshotSections`.
The function `snapshotModels` lists the models that have a snapshot.
The message of a changed section says `<name>: the section <section> differs from its snapshot`.
The docs say "contract with a model snapshot", not "ratcheted contract".
They say "snapshot comparison" for the ratchet, "section" for a locked section and "model" for the IR.
The records that this record amends keep their text, and only their status and their links to the renamed file change.

## Consequences

Code that imported a type ending in Ir must now import its Model name.
The type names, the file names and the docs all say model, so a reader needs no IR glossary.
A failed snapshot comparison no longer calls a section locked.
Records 0003 and 0027 keep their old words and point to 0074 for the new ones.

## Code

- [`products/urn-smith/src/model/compare-snapshots.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/compare-snapshots.ts)
- [`products/urn-smith/src/model/model.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/model.ts)
- [`products/urn-smith/src/model/normalize.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/normalize.ts)
- [`products/urn-smith/src/shell/snapshots.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/snapshots.ts)
