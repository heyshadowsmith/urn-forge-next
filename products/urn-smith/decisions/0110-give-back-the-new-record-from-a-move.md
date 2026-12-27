# 0110: Give back the new record from a move

Status: accepted

Date: 2026-12-27

PR: [#346](https://github.com/heyshadowsmith/urn-forge-next/pull/346)

## Context

A move is an operation that changes the state of a record, such as `suspend-account`.
In the examples, the `done` output of a move had no value, as [decision 0041](0041-keep-the-examples-outside-the-product.md) says.
A sentence in the description told the caller which state to write, and no check could read that sentence.
At the time of 0041, the examples had no implementation, so a move could not make the record.
Since [decision 0084](0084-keep-implementation-out-of-contracts.md) they have one.

The account contract also says that the fifth failed login must suspend an account, but no operation counted a failed login.

## Options considered

- Leaving the new state to the caller would keep it in a sentence that no check can read.
- Giving back only the new status would leave each other changed value to the caller.

## Decision

The `done` output of each move of the examples gives the whole new record.
The implementation makes the record, and the rules of the record check it.
The language of a contract does not change.

This shows two cases in which a move of an account could break a rule of the account:

- `restore-account` refuses an account whose email address is not verified, because an active account must have a verified one.
- `verify-email` sets `failed-login-attempts` to 0, because an active account must have fewer than 5.

The new move `record-failed-login` adds a failed login to an active account, and suspends the account on the fifth.

## Consequences

A caller now saves the record that a move gives, and no longer sets the state by hand.
An implementation must now make the record of each move, which is more code than before.

## Code

- [`examples/account-management.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/examples/account-management.contract.yaml)
- [`examples/account-management.implementation.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/examples/account-management.implementation.ts)
- [`products/urn-smith/src/examples.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/examples.test.ts)
