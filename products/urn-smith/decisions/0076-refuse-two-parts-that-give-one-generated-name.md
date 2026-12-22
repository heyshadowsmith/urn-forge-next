# 0076: Refuse two parts that give one generated name

Status: accepted

Date: 2026-12-22

PR: [#289](https://github.com/heyshadowsmith/urn-forge-next/pull/289)

## Context

The `build` command makes more than one name from some parts.
An operation `tally` with two outputs gives the functions `tally` and `tallyOutputName`, and an object `line` gives the types `Line` and `LineFields`.
A second part can give one of these names too, such as an operation `tally-output-name`.
The commands `check` and `build` accepted such a contract.
When two functions had one name, the generated file did not load.
When two types had one name, the file did not type-check.
An operation `then` gave a function `then`, so JavaScript read the generated file as a promise, and `import()` could not load it.

## Options considered

- The check refuses the clash and names both parts, so the author picks the new name.
- The build renames one of the two, so the contract passes but its code has a name nobody chose.
- Nothing changes, so the clash shows only when the generated file fails to load.

## Decision

The contract-checking contract has one more set rule, `free-generated-name`.
It refuses a part whose own name in the generated file is also a name that another part or the domain gives.
The check reports the problem at the part whose own name is taken, and the message names the other part.
A type and a value can have the same name, because TypeScript keeps them apart.
The rule also refuses an operation named `then`.
The function `generatedNames` lists each name that a contract gives, and the check and the emitter read that list.

## Consequences

A contract that passed check with two clashing names now fails until one part is renamed.
The build and the check read one list of generated names, so they cannot drift apart.
No operation can be named then.

## Code

- [`products/urn-smith/src/emit/typescript/names.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/names.ts)
- [`products/urn-smith/src/contract/generated-names.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/generated-names.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
