# 0079: Refuse a built file that does not load

Status: accepted

Date: 2026-12-22

PR: [#293](https://github.com/heyshadowsmith/urn-forge-next/pull/293)

## Context

The `check` command loads the files that `build` writes to check the values of each scenario.
When one of these files or the implementation did not load, `check` skipped these checks and reported nothing.
The `test` command reported a problem at the implementation, also when the generated file was the broken file.
It did not give the cause.

## Options considered

- The check fails with an error that names the file and the cause.
- The check warns about the file and still passes, so a script can miss it.

## Decision

The rule `built-files-load` refuses a `<domain>.generated.ts` file or a `runtime.ts` file that does not load.
The `check` and `test` commands report it as an error at that file, with the cause on a fourth line.
They look at the files of the domain and of each contract that it uses, directly or through other contracts.

An implementation that does not load breaks `implementation-returns`, and a missing implementation breaks `implementation-present`.
The `check` command now reports these two problems too, with the cause.

The `build` command prints `built-files-load` as a warning when it cannot load the files to fill a scenario stub.

When the built files are not there, `check` still skips the checks, and `test` still reports `built-files-present`.

## Consequences

A folder that passed check with a broken file now fails it until the author corrects the file.
An implementation that does not load now fails check, also before its author runs test.
Each later cause of a file that does not load shows at once, with no new code for it.

## Code

- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/scenarios/stubs.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/stubs.ts)
