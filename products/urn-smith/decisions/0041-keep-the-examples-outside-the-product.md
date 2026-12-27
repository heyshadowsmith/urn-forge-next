# 0041: Keep the examples outside the product

Status: amended by 0110

Date: 2026-12-12

PR: [#145](https://github.com/heyshadowsmith/urn-forge-next/pull/145)

## Context

[Decision 0036](0036-move-a-tool-contract-to-a-domain-contract.md) moves the tools first, and then the three examples.
The examples are `account`, `invoice` and `shipment`, in the capability format in `contracts/`.
They are not tools, so the mapping of 0036 for a tool folder and a `urn:urn-forge:<tool>` URN does not fit them.
The account example is the first to move.
Its lifecycle runs in steps, so [decision 0040](0040-map-a-lifecycle-of-verdicts-to-guarded-outputs.md) makes each transition an operation with refused and done outputs.

## Options considered

- Keeping the examples in products/urn-forge/contracts would mix them with the source of the product.
- A test file in examples/ would need the test globs of package.json and two workflows to change.

## Decision

The examples move to the `examples/` folder at the root of the repository, outside the product.
Each example is a domain contract in the `acme` namespace, at version 1.0.0, such as `urn:acme:account-management`.

The test file `src/examples.test.ts` of the product builds the examples with `--strict` into a scratch folder.
It runs the test cases of the old derivations and invariants on the generated code.
The model ratchet locks each example in `snapshots/examples/`.

The done output of a transition carries no value.
The contract decides refused or done, and the description of the operation says which state the caller writes.
An invariant on the stored account becomes a rule on the account, as [decision 0038](0038-compute-a-value-that-the-contract-can-work-out.md) says.

## Consequences

The examples build with no hand code, so a reader sees a whole contract in one file.
The caller of a transition writes the new state, and the rules of the account check it.
A change to the language that changes an example fails the ratchet until its snapshot is updated.

## Code

- [`examples/account-management.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/examples/account-management.contract.yaml)
- [`products/urn-smith/src/examples.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/examples.test.ts)
- [`products/urn-smith/src/shell/snapshots.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/snapshots.ts)
