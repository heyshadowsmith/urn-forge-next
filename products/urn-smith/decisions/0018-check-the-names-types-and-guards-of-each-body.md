# 0018: Check the names, types and guards of each body

Status: superseded by 0084

Date: 2026-12-08

PR: [#108](https://github.com/heyshadowsmith/urn-forge-next/pull/108)

## Context

A body that calls a wrong operation or reads a missing property fails only when it runs.
The core contract holds bodies that no check read before.
Every target must compute a body alike, so each body must have one meaning.

## Options considered

- A names-only step would let wrong types pass until a later pull request.
- Giving every property would make each optional argument a guess.
- Strict narrowing would make bodies wrap each plain value in its definition.
- Letting an inner name hide an outer one would let one path mean two values.
- A new is-variant operation would add a primitive that equals and variant already give.
- One rule for each check would make a long list of problems that share one fix.

## Decision

The check reads each body and each guard of an output as a tree of calls, paths, literals, lets and functions.
[Decision 0081](0081-name-an-operation-in-each-guard.md) changes this: the guard of an output names an operation, and holds no body.
Each call names an operation by its URN, and gives each required property of its input and no other name.
Each path starts at `input` or at a name that an enclosing `let` or function binds, and each bound name is new.
Each name after the first name of a path is a property of the value that it reads.

The check gives each node a type and checks that it fits its place.
A value fits a type by its kind, so a narrowed definition and the type that it narrows fit each other.
An object or a union fits only its own definition.
A type parameter with a list of kinds takes only a type of those kinds.

A read of an optional property needs a `has` guard.
A read of a property of a union value needs an `equals` of `variant` and the variant name.
A guard protects the `then` of an `if` whose `condition` contains it, and the `right` of an `and` whose `left` contains it.

The check reports each problem under one of these rules: `body-form`, `call-arguments`, `bound-name`, `known-property`, `type-match` and `guarded-read`.
The full URN of each of these rules starts with `urn:urn-forge:contract-language:rule:`.

## Consequences

A plain value passed to a narrowed definition can still break its rules when the body runs.
A guard counts only in the forms that the check knows, so other conditions protect nothing.
The check knows make, apply, has and variant by their core URNs.
Every body in a test or an example must now type-check, not only parse.

## Code

- [`src/contract/bodies.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/bodies.ts)
- [`src/contract/references.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/references.ts)
