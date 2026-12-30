# 0102: Tell the one change that fixes each problem

Status: amended by 0135

Date: 2026-12-24

PR: [#332](https://github.com/heyshadowsmith/urn-forge-next/pull/332)

## Context

An AI agent that writes a contract has only the messages of URN Smith to repair it.
Many messages told the rule but not what the contract had, or which change to make.
One mistake could also give many problems, and most of them told the agent to change a correct part.

A test gave 100 broken contracts to agents, and each agent had one try for each contract.
With the old messages, `check` accepted 85 of the 100 repaired contracts.

## Options considered

- Shorter messages would save tokens but would leave an agent to guess the correct form.
- A link to the docs would need one more step, and an agent can have no network.

## Decision

Each problem of `check`, `build` and `test` tells what must be true, and the fix tells one change.
The lines `found:` and `allowed:` give what the contract has and what the place takes.
When the form is wrong, `example:` gives correct YAML.
When a name is almost the name of a part that exists, the fix gives that name.

`check` leaves out a problem that only follows from another problem.
It never leaves out the last problem, so a broken contract is never accepted.

`check` now refuses three mistakes that it accepted before:

- A key that a map has two times.
- A second YAML document in the file.
- The type `object`, `array`, `map` or `union` at a place that cannot tell what is in it.

The test `message-standard.test.ts` holds this standard, and it fails when a rule has no message that meets it.
With the new messages, `check` accepted each of the 100 repaired contracts.

## Consequences

A change to a message must change the scenarios that show it.
A change to the message code makes the full check some minutes longer.

## Code

- [`products/urn-smith/src/contract/facts.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/facts.ts)
- [`products/urn-smith/src/contract/message-standard.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/message-standard.test.ts)
