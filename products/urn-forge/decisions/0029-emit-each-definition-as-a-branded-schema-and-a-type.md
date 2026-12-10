# 0029: Emit each definition as a branded schema and a type

Status: accepted

Date: 2026-12-10

PR: [#122](https://github.com/heyshadowsmith/urn-forge-next/pull/122)

## Context

A definition of a domain contract can narrow a different definition, have type parameters, or name a part of a different contract.
Two definitions can have the same structure and a different meaning.
A reader of the code must have the words of the contract near the code.

## Options considered

- Unbranded types would let a value of one definition pass as another of the same shape.
- Types inferred from the schemas would hide the shape of each type in an editor.
- A contract prefix on each name would repeat what the namespace import already says.

## Decision

Each definition gives a written-out type and a Valibot schema.
The two have the URN of the definition as their brand.
An object definition also gives an unbranded `<Name>Fields` type, which each operation uses as the type of its input.
A generic definition gives a schema factory, such as `listOfSchema(t)`, with one schema for each type parameter.

Each export name is the name of its part in PascalCase or camelCase, with no prefix of its contract.
A file imports each other contract that it uses as one namespace, named by its domain.
The file of the contract that holds a rule exports its metadata as `<name>Rule`.
A file lists each definition after the ones that it uses, and only a reference in a cycle uses `v.lazy`.
Each part has a doc comment with its description, `@intent`, `@see` with its URN, and `@deprecated` for a deprecated part.

## Consequences

A caller parses a value before it can use it as the type of a definition.
An operation takes a plain object as input, since it takes the `<Name>Fields` type.
Renaming a definition renames its exported type and schema.

## Code

- [`src/emit/domain/definitions.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/definitions.ts)
- [`src/emit/domain/context.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/context.ts)
- [`src/emit/domain/names.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/names.ts)
- [`src/emit/domain/emit.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/emit.ts)
