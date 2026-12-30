# 0135: Give facts in each message, and no advice

Status: accepted

Date: 2026-12-30

PR: [#372](https://github.com/heyshadowsmith/urn-forge-next/pull/372)

## Context

[Decision 0102](0102-tell-the-one-change-that-fixes-each-problem.md) gave each problem one change to make, and often a YAML example.
Most problems have more than one possible change, and only the author of the domain knows which one is correct.
Advice in a message could send an agent to change the wrong part.

[Decision 0133](0133-give-only-the-facts-of-a-value-that-does-not-fit.md) took the advice out of the messages of one rule.

## Options considered

- An optional fix in each rule would let contracts keep advice that can be wrong.

## Decision

A message says what the command saw and where, and it never says what to do.
The lines `found:` and `allowed:` stay, and the new line `nearest:` gives the correct name or value that is nearest to the wrong one.
No message has an `example:` line.

A message has a `fix:` line only when just one change is possible, such as a command to run.
The code of URN Smith gives that line, and no contract does.
Thus, the field `fix` leaves the rules of the contract language, the domain model and the issues of a parse.

This record changes [decision 0010](0010-make-every-rule-complete-and-actionable.md), [decision 0057](0057-give-each-problem-a-rule-and-a-fix.md), [decision 0071](0071-say-that-each-problem-breaks-its-rule.md) and decision 0102.
Their other parts stay.

## Consequences

Each contract with a fix line must drop it before it loads again.

## Code

- [`products/urn-smith/src/contract/facts.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/facts.ts)
- [`products/urn-smith/src/contract/message-standard.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/message-standard.test.ts)
- [`products/urn-smith/src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
