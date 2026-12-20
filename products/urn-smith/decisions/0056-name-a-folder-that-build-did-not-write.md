# 0056: Name a folder that build did not write

Status: amended by 0070

Date: 2026-12-16

PR: [#204](https://github.com/heyshadowsmith/urn-forge-next/pull/204)

## Context

The `test` command runs the scenarios of a domain through the files that `build` writes beside its contract.
When those files were not there, `test` reported `core-missing` at the core file.
It also reported this problem for a domain with no hand code.
The fix of `core-missing` told the user to run `build` to write the stub of the core.
This fix helped only when `--out` named the folder of the contract.
The getting-started page built the examples into a different folder, so a new user who followed the fix got the same problem again.

## Options considered

- A new rule names a folder that build did not write into, apart from a core that is not written.
- core-missing keeps both cases, and its fix tells to build into the folder of the contract first.

## Decision

The scenario-checking contract has the rule `build-missing`.
The `test` command reports it at `<domain>.gen.ts` when that file or `runtime.ts` is not in the folder of the contract.
Its message is "Must have the files that build writes beside the contract".
Its fix is "Run urn-smith build with --out set to the folder of the contract".

The `check` command does not report it.
The `check` command also does not report `core-missing`.
`core-missing` now names only a core file that is not there or an operation that is not written yet.
This decision changes the problems of a run that [decision 0044](0044-grade-each-core-with-scenarios.md) lists.

## Consequences

Each problem that test reports gives a fix that ends the problem, so a new user never loops.

## Code

- [`products/urn-smith/src/scenarios/run.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/run.ts)
- [`products/urn-smith/src/contracts/scenario-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/scenario-checking.contract.yaml)
- [`products/urn-smith/src/cli-test.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/cli-test.test.ts)
