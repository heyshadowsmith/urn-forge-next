# 0033: Build a set of domain contracts from the command line

Status: amended by 0084

Date: 2026-12-10

PR: [#129](https://github.com/heyshadowsmith/urn-forge-next/pull/129)

## Context

The emitter turns the model of each domain contract into a `<domain>.gen.ts` file.
Before this decision, no command wrote the files of a set of domain contracts.
The `build` command read only capability contracts, and the `validate` command read them too.
A generated file imports the runtime and the files of the core contract.
A contract with an operation whose body is `none` also needs an implementation file, `<domain>.implementation.ts`.

## Options considered

- Making validate an alias of check, or removing it, would break the capability contracts.
- A --domain flag would make each caller say what the suffix of the file already says.
- Writing only the gen files would leave each user to copy the runtime and the core by hand.
- Never writing a hand file would leave a set that does not type-check until the user writes one.
- Printing errors only would hide the warnings that check prints for the same set.
- Leaving the gate as it is would let a change to the domain emitter break the build unseen.

## Decision

`urn-forge build [--strict] --out <dir> <file or folder>...` picks the reader of each path by its suffix.
A path that ends with `.domain-contract.yaml` or `.domain-contract.json` goes to the capability build, as before.
All other paths go to the domain build, and a folder adds each `*.contract.yaml` file in it.
The domain build checks all its contracts as one set, as `check` does, and prints each problem in the format of `check`.
When a problem is an error, the build writes nothing.
When a problem is a warning, the build prints it and continues, unless `--strict` comes first.

The build writes the `<domain>.gen.ts` file of each contract of the set.
It copies `runtime.ts`, `core.gen.ts`, `core.implementation.ts` and `fold.gen.ts` into the out folder, so the folder type-checks and runs on its own.
For each contract with an operation whose body is `none`, it writes a stub `<domain>.implementation.ts` when the folder has none.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: the build writes the stub for each contract with an operation that gives a value.
Each member of the stub throws a `Failure` with the URN of its operation and the reason `is not written yet`.
The build never replaces an implementation file, and does not write a file again when its text has not changed.
It prints `wrote <path>` for each file it writes.

`validate` still reads only capability contracts.
For a `*.contract.yaml` file, it gives a `load` finding that says that `urn-forge check` checks a domain contract.

The `build` script builds the domain fixtures with `--strict` into the git-ignored `generated/domain-build/` folder, and runs `tsc` and ESLint on the output.

## Consequences

A domain build folder type-checks and runs with no file from outside it.
Each user gets a stub hand file that throws until they write each operation.
A path that ends in domain-contract still takes the capability build until those contracts move.
The build script fails when the emitter writes a domain fixture that tsc or ESLint rejects.

## Code

- [`src/cli.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/cli.ts)
- [`src/emit/typescript/build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/build.ts)
- [`src/emit/typescript/emit.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/emit.ts)
- [`src/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/gate.ts)
- [`src/check-build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/check-build.ts)
