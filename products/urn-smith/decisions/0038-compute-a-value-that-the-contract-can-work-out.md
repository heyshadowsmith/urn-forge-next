# 0038: Compute a value that the contract can work out

Status: amended by 0084

Date: 2026-12-11

PR: [#135](https://github.com/heyshadowsmith/urn-forge-next/pull/135)

## Context

[Decision 0036](0036-move-a-tool-contract-to-a-domain-contract.md) maps each part of a capability contract to a domain contract, and maps an invariant on the values to a rule.
The `doctor` tool is the second tool to move.
Its capability contract had two invariants: one on `node-ok` and one on `vale-ok`.
Before the move, the tool computed the two values itself.
The capability contract only checked these values again.

The `within-limit` invariant of `gh` constrains the attempt that a caller passes.
The core has no trim and no capture group, so the core cannot state the bodies of `major-of` and `vale-version-of`.

## Options considered

- Rules on a record that the tool fills, as the old contract had, would copy the tool logic to check it after the fact.
- Editing 0036 in place would change what a merged record decided.
- Superseding 0036 with a full record would repeat the whole mapping to change one line of it.
- No record would leave the next move with no rule for when an invariant becomes an operation.
- Extending the core with trim and a first match before this move would hold back the move until the core gains the operations.

## Decision

This record extends the mapping of decision 0036.
Decision 0036 stays accepted.

When an invariant moves, the move checks if the contract can compute the constrained value from the inputs of the contract.
When the contract can compute the value, the invariant becomes the operation that computes this value.
The invariant does not also become a rule.
When the value comes from outside the contract, the invariant becomes a rule.
Such a value can come from a caller, a file or the output of a command.

Thus `node-ok` and `vale-ok` of `doctor` become operations.
But the `within-limit` invariant of `gh` stays a rule.
A rule on a value that the tool computes is a second copy of the logic.
This second copy checks the first copy only after the tool computes the value.
With an operation, the contract holds the only copy of the logic, so the value is correct by construction.

The operations `major-of` and `vale-version-of` have `body: none`.
Their implementation is in `doctor.implementation.ts`.
Decision 0036 allows this when the core cannot state a body.
Later moves can show which text operations are necessary in the core.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: the implementation holds the only copy of the logic, and the contract holds the operation.
After these moves, the core can get these operations.

## Consequences

The tool calls `node-ok` and `vale-ok`, and no longer computes the verdicts itself.
The doctor contract has no rules, and the tool fills no record of verdicts for the contract to check.
The test file of the tool checks `node-ok` and `vale-ok` on inputs, in place of the cases of the old invariants.
Each later move sorts each invariant into an operation or a rule by where its value comes from.

## Code

- [`tools/doctor/doctor.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/doctor/doctor.contract.yaml)
- [`tools/doctor/doctor.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/doctor/doctor.implementation.ts)
- [`tools/doctor/doctor.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/doctor/doctor.ts)
- [`tools/doctor/doctor.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/doctor/doctor.test.ts)
- [`tools/github-retry/github-retry.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/github-retry/github-retry.contract.yaml)
