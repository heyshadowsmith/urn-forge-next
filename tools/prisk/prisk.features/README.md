# Prisk Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:prisk`, with the scenarios that `urn-smith test tools/prisk` runs against the core.

## Contents

- [`parse-message.feature`](parse-message.feature) runs `parse-message` on headers with and without a type, scope and bang, on trailers and on lines that are not trailers.
- [`trailer-values.feature`](trailer-values.feature) runs `trailer-values` on a repeated key, a key in another case and a key that no trailer has.
- [`has-declared-effect.feature`](has-declared-effect.feature) runs `has-declared-effect` on each Effect, on no Effect, on two Effects and on an unknown Effect.
- [`declared-effect.feature`](declared-effect.feature) runs `declared-effect` on a clear Effect, a key in another case, and each message with no clear Effect.
- [`lint-trailers.feature`](lint-trailers.feature) runs `lint-trailers` on the Effect that each type allows, and on each form of the Flag, Reversible, Docs and Decision trailers.
- [`lint-footer.feature`](lint-footer.feature) runs `lint-footer` on each known trailer in any case, and on unknown trailers.
- [`lint-body.feature`](lint-body.feature) runs `lint-body` on a message with a body and on messages without one.
