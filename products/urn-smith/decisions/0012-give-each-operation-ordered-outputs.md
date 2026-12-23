# 0012: Give each operation ordered outputs

Status: amended by 0084

Date: 2026-12-08

PR: [#101](https://github.com/heyshadowsmith/urn-forge-next/pull/101)

## Context

An operation is a request that a domain answers.
A contract must name each answer that an operation may give, a refusal included, and exactly one answer must fit each input.

## Options considered

- Unordered outputs would need a proof that no two guards hold at once.
- Refusals thrown as exceptions would hide answers that a caller must handle.
- A lifecycle with states and transitions would add a second way to say what an operation may do.

## Decision

The `operations` section maps the name of each operation to the operation.
Each operation has `description`, `intent`, `type-parameters`, `input`, `outputs`, `rules` and `body`, and may have `deprecated`.

`outputs` lists the answers in order, each as a map of one entry from its name to its `value`, its `rules` and its guard, `when`.
The `value` of an output that holds nothing is `none`.
A single output has the guard `always`.
With two or more, each output but the last has a body as its guard, and the last has `otherwise`.
[Decision 0081](0081-name-an-operation-in-each-guard.md) changes this: the guard of an output names an operation, and holds no body.
The operation gives the first output whose guard holds.

`body` is `none` when the core of the agent computes the operation, or a body that URN Forge compiles.
An operation with a body has exactly one output, named `result`, with the guard `always`.
A body is a YAML tree, written as a map of one entry, with no expression strings.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: an operation has no `body`, and the implementation computes it.

## Consequences

Moving an output changes which answer the operation gives.
A body may call an operation that does not exist until the bodies are type-checked.
The last of several outputs answers every input that no earlier guard takes.

## Code

- [`src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
