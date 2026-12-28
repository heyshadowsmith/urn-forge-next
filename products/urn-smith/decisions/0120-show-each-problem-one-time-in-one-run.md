# 0120: Show each problem one time in one run

Status: accepted

Date: 2026-12-28

PR: [#356](https://github.com/heyshadowsmith/urn-forge-next/pull/356)

## Context

In a trial, a contract had a list in flow style, and `check contract` reported only that list.
The other problems showed in later runs.
The other way around, `test inputs` printed one crash in a function under each operation that uses it.
An operation that was slow printed nothing for 90 seconds, because only the time to make its inputs had a limit.

## Options considered

- Stopping at the first list in flow style would hide each other problem until the next run.
- Printing a crash under each operation would bury the one line that tells what to fix.

## Decision

`check contract` still refuses flow style, but it also checks the rest of the file.
When one place has the two problems, only one of them shows.
This changes record [0013](0013-write-each-map-and-list-in-block-style.md), where the check stopped at flow style.

Each command prints a problem that occurs at many places one time, with an `also:` line for each other place.
Two problems are the same when all their lines but the place are equal.
For a crash, the input can also differ.

The implementation has 10 seconds to answer the generated inputs of each operation.
When it spends that time, `test inputs` reports that the operation breaks `inputs-in-time`.

## Consequences

Code that answers its generated inputs too slowly now fails test inputs, where it only took long.
A tool that reads the printed problems must also read the also lines to find each place.

## Code

- [`products/urn-smith/src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
- [`products/urn-smith/src/shell/commands.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/commands.ts)
- [`products/urn-smith/src/scenarios/judge.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/scenarios/judge.ts)
