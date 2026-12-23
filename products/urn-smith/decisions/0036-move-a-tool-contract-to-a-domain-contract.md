# 0036: Move a tool contract to a domain contract

Status: amended by 0084

Date: 2026-12-10

PR: [#133](https://github.com/heyshadowsmith/urn-forge-next/pull/133)

## Context

Each tool keeps a domain contract in the folder of its code, and builds it with the public command ([decision 0034](0034-build-the-tools-with-the-public-command.md)).
But the tool contracts still used the capability format, and sat in `contracts/urnforge/`.
A capability contract has a shape, a lifecycle, invariants, preconditions, transitions, derivations with cases, and events.
A domain contract has definitions, rules and operations ([decision 0006](0006-describe-each-domain-in-a-domain-contract.md)).
The domain language has no integer kind.
The `gh` tool is the first tool to move.

## Options considered

- All operations with `body: none` first, to compile the bodies later, would need hand code for each operation and a second change to each contract.
- All bodies, with the core extended first where it cannot state one, would hold back each move until the core gains the missing operations.
- Features in `<domain>.features/` now would have nothing to run them, so they could drift from the code with no check.
- Dropping the cases would lose the checks that ran the cases of each contract against the tool on every test run.
- Dropping the lifecycle parts, since no tool reads them at run time, would lose the limits that the invariants and preconditions state.
- Deciding per contract would give each tool its own mapping, so one move would not show how the next one goes.
- The examples first would move contracts that no code runs, before the tools whose code the new contract checks.
- The tools in one pull request would put every tool, with its own copy of the shipped files, in one review.
- The URN `urn:urnforge:<tool>`, closest to the old URN, would use a namespace that neither the core nor the language contract uses.
- The version 0.2.0, counting on from the old 0.1.0, would treat a contract in a new language as the next version of the old one.

## Decision

Each tool contract moves from the capability format to a domain contract in the folder of the tool, `<tool folder>/<tool>.contract.yaml`.
Its URN is `urn:urn-forge:<tool>`, like the core and the language contract, and its version is 1.0.0.

Each derivation becomes an operation.
When the core contract can state the body of the operation, the operation has a compiled body.
Otherwise, it has `body: none` and hand code.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: the implementation computes each operation.

An invariant on the values becomes a rule.
Each transition becomes an operation whose outputs say refused or done.
A guard or a precondition of a transition becomes the guard of the refused output of that operation.
The move removes the events.

The cases of each derivation and each invariant move into the Node test file of the tool, until URN Forge runs Gherkin features.
An integer becomes a decimal with the `scale` rule at 0 digits and a `minimum` rule.

The repository finds the folder of the tool by its contract, and checks its files with the public command ([decision 0037](0037-check-the-tool-files-from-the-repository.md)).
The old `SELF_HOSTED` map no longer names the contract of the tool.
The move removes the old contract in `contracts/urnforge/` and its snapshot in `snapshots/urnforge/`.

Each contract moves in its own stacked pull request.
The `gh` tool moves first, then the other tools, and then the three examples.

[Decision 0053](0053-keep-the-tool-contracts-in-their-own-namespace.md) moves each tool contract to the namespace `urn-smith-tools`.

## Consequences

A number with a fraction, or a number below its minimum, fails at the boundary of the tool.
A tool that needs a JavaScript number reads the text form of the decimal that an operation gives.
A tool keeps its own signature, and parses its arguments into the definitions of its contract at each call.
No check ties the cases in a test file to the contract, until URN Forge runs Gherkin features.
No tool emits an event of its contract any longer.
A change to a tool contract needs no snapshot update in the product.

`matches` checks the whole text, as an I-Regexp in which a dot never matches a line break, so `is-transient` matches `(.|\n|\r)*HTTP 4[0-9][0-9](.|\n|\r)*`.
A definition named `error` would give a type named `Error` that hides the built-in, so the `gh` definition is `error-output`.
The check of a rule on a definition gets the value as `value`, so the input of the `within-limit` check is `within-limit-input`.

## Code

- [`tools/github-retry/github-retry.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/github-retry/github-retry.contract.yaml)
- [`tools/github-retry/gh.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/github-retry/gh.ts)
- [`tools/github-retry/gh.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/github-retry/gh.test.ts)
- [`tools/tool-build/check.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/check.ts)
