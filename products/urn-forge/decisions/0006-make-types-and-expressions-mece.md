# 0006: Make types and expressions MECE

Status: accepted

Date: 2026-12-07

PR: [#93](https://github.com/heyshadowsmith/urn-forge-next/pull/93)

## Context

Version 1 of the meta-schema has six type names that overlap, such as `integer` and `number`.
Its expression language gives some meanings two constructs, and leaves rounding and missing values open.
A contract must mean the same thing in TypeScript, Go and Rust, so each value and each rule needs exactly one reading.
Version 2 of the meta-schema, `capability-domain-contract.meta.v2.json`, makes the type system and the expression language mutually exclusive and collectively exhaustive.

## Options considered

- Integer and number: A whole number would fit two kinds, so a value would have no single kind.
- Null and absent: Two missing states would give each rule two ways to ask whether a value is missing.
- Mirror operators: Two constructs would share each meaning, so the compiler could make them disagree.
- Fixed rounding: A rule could not say how money rounds, so targets could give different cents.

## Decision

Each type has exactly one of eight kinds: `boolean`, `decimal`, `string`, `list`, `record`, `map`, `variant` and `union`.
A whole number is a `decimal` with `scale: 0`.

Absent is the only missing state, and `null-when-absent: true` reads a JSON `null` as absent.
Each core construct has one meaning, and a mirror such as `>` or `!==` is a derived form with one exact rewrite into the core.
`div` and `sqrt` name their scale and one of six rounding modes.
Times stay string formats, read as exact decimals through `seconds`, `days`, `civil` and `fromCivil`.
A decimal holds at most 100000 digits, and a result that could hold more is an evaluation error in every target.

## Consequences

Every contract moves to version 2, and version 1 is retired once they all have.
Each target computes decimals exactly, so TypeScript, Go and Rust give the same result.
An API where null deletes a field lists the fields to delete in a field of its own.
A rule compares two times through seconds or days, never as strings.

## Code

- [`contracts/capability-domain-contract.meta.v2.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/contracts/capability-domain-contract.meta.v2.json)
- [`fixtures/v2/valid.domain-contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/fixtures/v2/valid.domain-contract.yaml)
