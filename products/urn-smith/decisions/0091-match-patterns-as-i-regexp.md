# 0091: Match patterns as I-Regexp

Status: amended by 0117

Date: 2026-12-23

PR: [#316](https://github.com/heyshadowsmith/urn-forge-next/pull/316)

## Context

The docs say that a pattern is an I-Regexp ([RFC 9485](https://www.rfc-editor.org/rfc/rfc9485)).
But `check` accepted any text, and the core gave the text to the regular expressions of JavaScript.
Thus the pattern `(` passed `check`, and then no value was correct.
A lookahead passed too, and `^a$` matched `a`, although `^` and `$` are plain characters in the standard.

JavaScript tries each path through a pattern, one after the other.
So the correct pattern `(a+)+` took more than 5 seconds on 31 characters, and each more character made that time two times as long.

## Options considered

- Changing the docs to say JavaScript regular expression would tie each contract to one language.
- Refusing a repeat in a repeat would refuse good patterns, and other patterns could still be slow.
- A ready-made linear engine would add a dependency to each program that URN Smith builds.

## Decision

`check` reads each pattern by the grammar of RFC 9485, under the new rule `i-regexp-pattern`.
The rule applies to each argument whose parameter has the type `regex` of the core.

The core matches a pattern with the same reader and its own matcher, in the new file `i-regexp.ts`.
The matcher follows all the paths at the same time, so its time grows only in line with the length of the text.
It remembers the steps that it knows, up to a fixed amount of memory.

A pattern has at most 2000 steps, with each repeat written out, and at most 500 groups in each other.
Without these limits, a short pattern such as `(a{9999}){9999}` could fill the memory.

[Decision 0089](0089-check-each-core-operation-a-second-way.md) checks the core with a second version of each operation.
The core no longer uses the JavaScript engine for patterns, so that engine is now the second version.
The reference evaluator checks the grammar in its own way and changes the pattern into a JavaScript one with the same matches.

The comparison of the two found two more faults of the old core.
It accepted `a)(b`, and it refused the correct pattern `\-`.

## Consequences

A contract with a JavaScript shorthand such as `\d` or `\s` must write the class in full.
A pattern has at most 2000 steps, so a longer length needs `at-most-characters`.
Each build folder gets one more file, `i-regexp.ts`.

## Code

- [`products/urn-smith/src/contracts/i-regexp.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/i-regexp.ts)
- [`products/urn-smith/src/contract/rule-arguments.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/rule-arguments.ts)
- [`products/urn-smith/src/value-generator/second-pattern.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/second-pattern.ts)
