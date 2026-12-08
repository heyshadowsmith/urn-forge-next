# 0021: Name only parameters in rule messages

Status: accepted

Date: 2026-12-08

PR: [#113](https://github.com/heyshadowsmith/urn-forge-next/pull/113)

## Context

A message that names a missing parameter shows a placeholder to the person who reads it.
Each target fills in the message, so each name must have one value.

## Options considered

- Naming the checked value in a message could leak private data into logs.
- Free text with no check would break messages silently when a parameter is renamed.

## Decision

Each `{name}` in the `failure-message` and the `fix` of a rule names a parameter of the rule.
The reserved names of each place that `applies-to` lists are not parameters, so a message cannot name `{value}`, `{input}` or `{output}`.
When a name is not a parameter of the rule, the check refuses it under `urn:urn-forge:contract-language:rule:message-parameters`.

## Consequences

A message cannot show the value that broke the rule.
Renaming a parameter of a check means editing the messages of its rule.

## Code

- [`src/contract/rule-arguments.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/contract/rule-arguments.ts)
