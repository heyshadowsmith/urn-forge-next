# 0143: Count a refusal as an answer

Status: accepted

Date: 2027-01-02

PR: [#400](https://github.com/heyshadowsmith/urn-smith/pull/400)

## Context

This record amends [decision 0131](0131-refuse-only-a-change-that-an-input-can-show.md).
A rule on an object can have its limit in the code of its check, such as `root <= 11`.
The challenge tried a change of that limit only on inputs that the rule accepts.
So each answer was the same, and the change was only a note, also when no scenario was near the limit.
In the port of a game, 59 of 61 rules on objects have their limit there.

## Options considered

- Trying only the inputs that the rule accepts can never show that its limit moved.

## Decision

For the check of such a rule, the challenge also tries up to 200 inputs that the rule refuses.
It starts from the values of the `When I check a` scenarios too.

A refusal counts as an answer.
When the code refuses an input and the changed code accepts it, or the other way round, the change is a problem.
The problem shows that input.

## Consequences

A project that passed can fail until its scenarios reach both sides of such a limit.

## Code

- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/src/scenarios/judge.ts)
