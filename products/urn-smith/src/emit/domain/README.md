# URN Smith Domain Emitter

This directory contains the emitter that turns the model of each domain contract into TypeScript, and the runtime and the core that its files share.

## Contents

- [`build.ts`](build.ts) builds a set of domain contracts into a folder, with the shipped runtime and core files, and the stub of each missing implementation file.
- [`emit.ts`](emit.ts) writes the `<domain>.generated.ts` file and the stub `<domain>.implementation.ts` file of a contract, and the text of each `TOOL_FILES` file that the build checks.
- [`context.ts`](context.ts) writes the type, the schema, the value, the doc comment and the rule checks of each part that a file names.
- [`definitions.ts`](definitions.ts) writes a branded Valibot schema and a written-out type for each definition, and the metadata of each rule.
- [`operations.ts`](operations.ts) compiles each body and each `<name>OutputName` function, and writes the implementation interface for each operation with no body.
- [`names.ts`](names.ts) turns each name of a contract into a PascalCase or camelCase name, and splits each URN into its parts.
- [`runtime.ts`](runtime.ts) is the runtime module that each generated file imports: the exact `Decimal`, `Failure`, `parse`, `parseOrFail`, `checkOrFail` and the schema helpers.
- [`core.generated.ts`](core.generated.ts) is the file that the emitter writes from the core contract.
- [`core-contract.generated.ts`](core-contract.generated.ts) holds the core contract as a value, with each number as a `Decimal`, so that the check parses no YAML when it loads.
- [`core.implementation.ts`](core.implementation.ts) holds the implementation of the primitives of the core contract, such as `sha256`, `case-fold` and the zone operations.
- [`contract-checking.generated.ts`](contract-checking.generated.ts) is the file that the emitter writes from the contract-checking contract, whose parse checks the shape of each contract file.
- [`contract-checking.implementation.ts`](contract-checking.implementation.ts) holds the implementation of each set rule of the contract-checking contract, which fails only on a problem of that rule.
- [`scenario-checking.generated.ts`](scenario-checking.generated.ts) is the file that the emitter writes from the scenario-checking contract, whose parse checks each scenario of a feature file.
- [`scenario-checking.implementation.ts`](scenario-checking.implementation.ts) is the stub that the build writes for the implementation of each folder rule of the scenario-checking contract.
- [`tz-version.ts`](tz-version.ts) holds `TZ_VERSION`, the pinned tz database version, and `requireTzVersion`, which makes each zone operation fail with a different version.
- [`yaml.ts`](yaml.ts) reads YAML text into a tree that keeps the source text of each number and lists each flow collection, for the check.
- [`core.features/`](core.features/README.md) holds the scenarios of each primitive in `core.implementation.ts` with no function in its input.
- [`contract-checking.features/`](contract-checking.features/README.md) holds the scenarios of each rule of the contract-checking contract.
- [`case-folding-table.ts`](case-folding-table.ts) downloads the case folding file of the pinned Unicode version and writes `case-folding.generated.ts`.
- [`case-folding.generated.ts`](case-folding.generated.ts) holds the Unicode License V3 notice and the simple case folding table of the pinned Unicode version, one pair of code points per line.
- [`write.ts`](write.ts) writes only files with a `gen` marker, and writes an implementation file only when no file is at its path.
