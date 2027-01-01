# 0002: Give every element of a contract a permanent URN

Status: amended by 0015

Date: 2026-12-06

PR: [#63](https://github.com/heyshadowsmith/urn-smith/pull/63)

## Context

Decision 0001 says that everything in a contract has a permanent name.
Until now, only the contract itself had a URN, such as `urn:domain:billing:invoice`.
Its fields, states, rules, commands, derivations, events and subscriptions had no name that a tool or an agent could cite on its own.

## Options considered

- Contract URN only: Parts are named by their path, so moving a part loses its name.
- Fragment names: A urn#kind.name is not a URN, so other tools cannot resolve it.
- Kind segment URNs: Each element's URN is its contract's URN, its kind and its name.

## Decision

Each element of a contract has a URN of its own: the URN of its contract, then its kind, then its name.
For example, `urn:domain:billing:invoice:transition:issue-invoice` names a transition, and `urn:domain:billing:invoice:event:issued` names an event.
A nested shape field adds the name of each field on its path, such as `urn:domain:billing:invoice:shape:line-items:quantity`.
A subscription takes the name of its action.

## Consequences

Renaming an element changes its URN, so a rename is a breaking change.
Check 8 rejects a contract in which two elements share a permanent name.
A subscription is named by its action, so a contract has one subscription per command.
Every name is lowercase with hyphens, so it appears in its URN exactly as written.

## Code

- [`src/contract/references.ts`](../src/contract/references.ts)
