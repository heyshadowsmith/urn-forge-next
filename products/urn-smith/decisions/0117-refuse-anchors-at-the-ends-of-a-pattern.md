# 0117: Refuse anchors at the ends of a pattern

Status: accepted

Date: 2026-12-28

PR: [#353](https://github.com/heyshadowsmith/urn-forge-next/pull/353)

## Context

[Decision 0091](0091-match-patterns-as-i-regexp.md) reads each pattern by the grammar of RFC 9485, in which `^` and `$` are plain characters.
An agent that knows other regular expressions writes `^[A-Z]{2}[0-9]{4}$`.
`check contract` accepted that pattern, and then the generated code refused `AB1234` and accepted `^AB1234$`.
In a trial, five of the first six agents made this mistake.

## Options considered

- Only the docs would tell it, and an agent that has only the commands does not read them.
- Reading ^ and $ as anchors would leave the standard, and no other language would agree.

## Decision

`check contract` refuses a pattern with a `^` at its start or a `$` at its end, under the rule `i-regexp-pattern`.
This changes only which patterns a contract can have.
The grammar and the matcher of decision 0091 stay as they are.

The fix gives the pattern in a form that passes the rule, such as `GC-[0-9]{8}` for `^GC-\d{8}$`.
When a part has no such form, such as `(?=`, the message names that part and gives no pattern.

## Consequences

A pattern that starts with a real ^ must write \^, and one that ends with a real $ must write [$].

## Code

- [`products/urn-smith/src/contract/patterns.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/patterns.ts)
- [`products/urn-smith/src/contract/rule-arguments.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/rule-arguments.ts)
- [`products/urn-smith/src/contract/advice.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/advice.ts)
