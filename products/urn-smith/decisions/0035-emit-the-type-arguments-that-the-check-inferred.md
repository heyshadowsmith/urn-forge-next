# 0035: Emit the type arguments that the check inferred

Status: superseded by 0084

Date: 2026-12-10

PR: [#132](https://github.com/heyshadowsmith/urn-forge-next/pull/132)

## Context

The body check infers a type for each type parameter of each call to a generic operation ([decision 0018](0018-check-the-names-types-and-guards-of-each-body.md)).
The model kept the type of each node of a body, but not the type arguments of a call ([decision 0026](0026-keep-each-body-as-a-typed-tree.md)).
So the emitter wrote a call to a generic operation with no type arguments, and TypeScript inferred them from the first argument alone.
Each definition is a branded type ([decision 0029](0029-emit-each-definition-as-a-branded-schema-and-a-type.md)).
A call such as `at-most` on two differently named decimals thus gave two brands for one type parameter, and failed the strict TypeScript check.

An operation whose body is `none` runs hand code ([decision 0030](0030-compile-each-body-and-leave-the-rest-to-hand-code.md)).
When its one output held no value, the emitter wrote a call to `hand.<name>` with no import of the hand code, so the function threw.
The tool check of [decision 0034](0034-build-the-tools-with-the-public-command.md) compared the files that the public command writes, but did not run the TypeScript check on them.
No domain fixture had an example of these two problems.

The check already infers the type arguments.
Compilers such as TypeScript, Rust and Go keep the inferred type arguments with the code.
Thus the later steps of these compilers use the result of their check, and do not infer the types again.
A widening in the emitter would be a second, smaller type inference.
It would need new rules for `list-of`, maps and functions, and its result could become different from the result of the check.
A later Go or Rust emitter gets the same facts from the model.

## Options considered

- Widening to the shared base kind in the emitter would be a second type inference that could drift from the check.
- Treating a body-none operation whose outputs hold no value as hand code would make the author write code that does nothing.
- Landing the fixes in the pull request of the gh move would put the fixes and the move in one review.

## Decision

The body check records the type that it infers for each type parameter of each call to a generic operation.
The model keeps them on the call node as `typeArguments`, such as `{"t": {"kind": "decimal"}}` on a call to `at-most`.
The emitter writes them as explicit TypeScript type arguments, such as `core.atMost<rt.Decimal>(...)` or `core.reduce<LineFields, rt.Decimal>(...)`.
For an object definition, it writes the unbranded `<Name>Fields` type, so that a parsed value and the input of an operation fit.

[Decision 0050](0050-brand-a-type-argument-inside-a-list-or-a-map.md) changes this rule.
The emitter writes this type only when a property of the input has the type parameter itself as its type.
When the type parameter is only in a list, a map or another definition of the input, the emitter writes the branded type.

An operation whose body is `none` and whose outputs hold no value needs no hand code.
It has no member in the hand interface and no member in the stub.
With one output, it compiles to a function that returns nothing and calls no hand code.
Its parameter is `_input` when the function never reads it.

The tool check also runs the strict TypeScript check on what the public command writes.
It prints each type error with the path of the file in the tool folder.
The `limits` domain fixture holds a generic call on two named decimals.
It also holds an operation whose body is `none` and whose one output holds no value.
The strict build of the domain fixtures checks this fixture.

These fixes have their own pull request, which is the base of the pull request that moves the gh tool to a domain contract.

## Consequences

A call on two differently named values of one kind passes the strict TypeScript check.
The emitter copies the type arguments from the model and does not infer them again.
A later emitter for another language gets the same type arguments from the model.
The golden snapshot of the core holds the type arguments of each generic call, so a change to the inference shows in a pull request.
An author writes no hand code for an operation whose outputs hold no value.
A type error in the files of a tool fails the build script.

## Code

- [`src/contract/bodies.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/bodies.ts)
- [`src/model/model.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/model.ts)
- [`src/model/normalize.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/model/normalize.ts)
- [`src/emit/typescript/operations.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/emit/typescript/operations.ts)
- [`src/gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/gate.ts)
- [`fixtures/test-contract-set/limits.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/fixtures/test-contract-set/limits.contract.yaml)
