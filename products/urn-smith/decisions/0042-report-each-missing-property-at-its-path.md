# 0042: Report each missing property at its path

Status: amended by 0073

Date: 2026-12-12

PR: [#152](https://github.com/heyshadowsmith/urn-forge-next/pull/152)

## Context

[Decision 0028](0028-share-one-runtime-among-the-generated-files.md) runs the rules of a value only when its parts have no errors.
The core rule `required` gave one issue at the object, and its message listed every required property.
The check of contracts gives a finding for each missing field, and a move of that check to the generated parse would drop it.

## Options considered

- One finding at the object would list every required field, even the fields that are there.
- Running required only when the other properties are valid would hide a missing field behind another error.

## Decision

The runtime reports `urn:urn-forge:core:rule:required` once for each missing property, at the path of that property, with the message `Must have <name>`.
The runtime runs this rule on an object even when a property of that object has an error.
This rule is the one exception to the line of decision 0028 on the rules of a value.
A value that is not an object gives only its type issue.

## Consequences

Each missing field gets its own finding at its own path.
A missing field shows up beside the errors of the other fields.
Each tool's copy of runtime.ts changes with the runtime.

## Code

- [`products/urn-smith/src/emit/domain/runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/domain/runtime.ts)
