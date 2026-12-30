# 0010: Make every rule complete and actionable

Status: amended by 0135

Date: 2026-12-08

PR: [#99](https://github.com/heyshadowsmith/urn-forge-next/pull/99)

## Context

A rule states a promise that each value or operation of a domain keeps.
A broken rule must tell its reader what it means, what to change and how much it matters, the same way in every tool.

## Options considered

- A rule written as an expression string would have a meaning only in the parser that reads it.
- An optional fix would leave some problems with no word on what to change.
- A severity set by each tool, not by the rule, would let two tools judge one problem two ways.

## Decision

The `rules` section maps the name of each rule to the rule.
A rule name is a name that is not a kind and not a reserved word.

Each rule has `description`, `intent`, `applies-to`, `check`, `failure-message`, `fix` and `severity`, and may have `deprecated`.

- `applies-to` lists the places where a contract may use the rule: a kind, `operation` or `output`, each once.
- `check` names the operation that checks the rule.
- `failure-message` says what a broken rule means, and `fix` says what to change, each in one line.
- `severity` is `error` or `warning`.

## Consequences

A rule may name a check that does not exist until the names are resolved.
A failure message may name a parameter that its check does not take until the parameters are resolved.
Each rule takes seven fields to write, even when its text is short.

## Code

- [`src/contracts/contract-checking.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contracts/contract-checking.contract.yaml)
