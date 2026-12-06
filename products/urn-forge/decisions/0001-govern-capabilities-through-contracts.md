# 0001: Govern each capability through its contract, and compile the rest

Status: accepted

Date: 2026-12-06

PR: [#49](https://github.com/heyshadowsmith/urn-forge-next/pull/49)

## Context

Coding agents now write the code in a project.
Code is still the source of truth, and these problems follow:

- When code is the source of truth, agents guess at intent and weaken tests to make builds pass.
- When code is the source of truth, documentation rots and schemas drift from the code.
- Business rules trapped in one language make every move to a new platform a rewrite.

URN Forge answers with one rule: intent is the gold, the capability domain contract is how you structure it, and all code is disposable.

## Options considered

- Code stays the truth: Code stays the source of truth, and specs and tests follow it: this is the model that lets intent drift.
- Checker, not compiler: URN Forge only checks code against a contract: an agent would still write the boundaries, and they would drift.
- Generate everything: An agent writes the logic of a capability, and the tests grade it.

## Decision

URN Forge lets a person govern a capability through a short contract instead of reviewing its code.
A person owns and reviews short contracts of a capability.
Each contract has a permanent name, a URN such as `urn:domain:billing:invoice`.
URN Forge compiles the contract into the boundaries that check the data, empty functions for the core, and the tests that grade the core.
Coding agents are the main user of URN Forge: they write the core until the tests pass.
People govern short contracts instead of reviewing thousands of lines of glue code.

## Consequences

To correct a generated file, you change its contract or the compiler, never the file.
Any implementation can be thrown away and generated again from its contract.
Each part of a contract must say what it means, so that the compiler can pass that meaning to agents.
The core that an agent completes stays pure, with no I/O, no database, no network and no clock.

## Code

- [`products/docs/what-urn-forge-is.md`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/docs/what-urn-forge-is.md)
