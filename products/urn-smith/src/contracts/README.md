# URN Smith Own Contracts

This directory contains the own contracts of URN Smith, with their feature files, generated files, implementations and the files that `generate code` copies.

## Contents

- [`core.contract.yaml`](core.contract.yaml) is the core contract that URN Smith ships in each set, with the standard rules, their checks, and the operations that an implementation cannot write in the pure subset.
- [`contract-checking.contract.yaml`](contract-checking.contract.yaml) is the contract-checking contract, `urn:urn-smith:contract-checking`, with each definition of a domain contract file and each rule of the check.
- [`scenario-checking.contract.yaml`](scenario-checking.contract.yaml) is the scenario-checking contract, `urn:urn-smith:scenario-checking`, with each definition of a parsed feature file and each rule that a scenario or an implementation can break.
- [`command-line.contract.yaml`](command-line.contract.yaml) is the command-line contract, `urn:urn-smith:command-line`, with what the commands take, how each one ends and how a printed problem looks.
- [`core.features/`](core.features/README.md) holds the scenarios of each operation in `core.implementation.ts`.
- [`contract-checking.features/`](contract-checking.features/README.md) holds the scenarios of each rule of the contract-checking contract, and of the messages that `check contract` gives.
- [`scenario-checking.features/`](scenario-checking.features/README.md) holds the scenarios of the operations of the scenario-checking contract.
- [`command-line.features/`](command-line.features/README.md) holds the scenarios of the operations of the command-line contract.
- [`core.generated.ts`](core.generated.ts) is the file that the emitter writes from the core contract.
- [`core-contract.generated.ts`](core-contract.generated.ts) holds the core contract as a value, with each number as a `Decimal`, so that the check parses no YAML when it loads.
- [`core.implementation.ts`](core.implementation.ts) holds the implementation of the operations of the core contract, such as `sha256`, `case-fold` and the zone operations, and the check of each standard rule.
- [`contract-checking.generated.ts`](contract-checking.generated.ts) is the file that the emitter writes from the contract-checking contract, whose parse checks the shape of each contract file.
- [`contract-checking.implementation.ts`](contract-checking.implementation.ts) holds the check of each rule of the contract-checking contract and `problems-of-set`, which gives each problem of a set: a rule of one value reads that value, and a set rule fails only on a problem of that rule.
- [`scenario-checking.generated.ts`](scenario-checking.generated.ts) is the file that the emitter writes from the scenario-checking contract, whose parse checks each scenario of a feature file.
- [`scenario-checking.implementation.ts`](scenario-checking.implementation.ts) holds the checks of the scenario rules, the feature rules and the waiver rule, and the three operations that give what they read.
- [`command-line.generated.ts`](command-line.generated.ts) is the file that the emitter writes from the command-line contract.
- [`command-line.implementation.ts`](command-line.implementation.ts) holds the operations of the command-line contract, which call the functions that the command itself uses.
- [`runtime.ts`](runtime.ts) is the runtime module that each generated file imports: the exact `Decimal`, `Failure`, `parse`, `parseOrFail`, `checkOrFail`, `setFullChecks`, `frozen`, `json` and the schema helpers.
- [`i-regexp.ts`](i-regexp.ts) reads an I-Regexp ([RFC 9485](https://www.rfc-editor.org/rfc/rfc9485)), and matches a text in a time that grows only in line with its length.
- [`tz-version.ts`](tz-version.ts) holds `TZ_VERSION`, the pinned tz database version.
- [`time-zone-table.ts`](time-zone-table.ts) gives the text of `time-zone-data.generated.ts` from the offsets of each zone.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) holds the names, the offsets, the changes and the yearly rules of each zone, one zone per line.
- [`case-folding-table.ts`](case-folding-table.ts) gives the text of `case-folding.generated.ts` from the case folding file of the pinned Unicode version.
- [`case-folding.generated.ts`](case-folding.generated.ts) holds the Unicode License V3 notice and the simple case folding table of the pinned Unicode version, one pair of code points per line.
- [`yaml.ts`](yaml.ts) reads YAML text into a tree that keeps the source text of each number, and lists each number, each flow collection and each key that is a map or a list, for the commands.
