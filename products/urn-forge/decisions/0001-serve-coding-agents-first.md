# 0001: Serve coding agents first, with a contract that a person owns

Status: accepted

Date: 2026-12-06

PR: [#47](https://github.com/heyshadowsmith/urn-forge-next/pull/47)

## Context

Coding agents now write much of the code in a project.
These problems follow:

- A type can say what shape an answer has, but not which business rule it must keep.
- An agent that writes the code also writes the tests, so passing tests prove little.
- People cannot read every line that agents write, so rules slip through review.
- A change can weaken a rule without anyone seeing it in the diff.

## Options considered

- People who code with agents come first: Agents run the commands and read the errors, so the tool must speak to them first.
- People who code with agents come first: A person reviews only the contract, so the rest of the tool is for the agent.
- The person owns the tests: URN Forge generates the tests of the contract, so a person does not write them.
- The person owns stricter TypeScript types: URN Forge generates the types from the contract, so a person does not write them.

## Decision

Coding agents are the main user of URN Forge, and people own only the contract.
The one thing that a person owns and reviews is a short contract of the rules.
URN Forge checks everything else against it.

URN Forge leaves these out:

- URN Forge checks the code but never writes the code that does the work.
- It is not a server, a runtime or a hosting service.
- It never touches a database, a network or a clock.
- It works with TypeScript only until a later decision adds more.

## Consequences

Every message of the tool must be clear enough for an agent to act on without a person.
A person reviews the contract and its changes, not every line of code.
A request to run code, store data or support another language needs a new decision first.
The proof that code keeps the contract must run in CI, where an agent cannot skip it.

## Code

- [`products/docs/what-urn-forge-is.md`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/docs/what-urn-forge-is.md)
