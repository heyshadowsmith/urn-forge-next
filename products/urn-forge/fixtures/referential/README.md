# Referential Fixtures

This directory contains one failing contract for each referential check, and the valid contract they change.

## Contents

- [`valid.domain-contract.yaml`](valid.domain-contract.yaml) passes every check, and each other fixture changes it in one place.
- [`unique-rule-ids.domain-contract.yaml`](unique-rule-ids.domain-contract.yaml) gives two invariants the same ID, for check 1.
- [`guards-name-preconditions.domain-contract.yaml`](guards-name-preconditions.domain-contract.yaml) has a guard that names no precondition, for check 2.
- [`unique-commands.domain-contract.yaml`](unique-commands.domain-contract.yaml) gives two transitions the same command, for check 3.
- [`lifecycle.domain-contract.yaml`](lifecycle.domain-contract.yaml) has a state that no transition reaches, for check 4.
- [`derivation-inputs.domain-contract.yaml`](derivation-inputs.domain-contract.yaml) gives a derivation an input that is not a shape field, for check 5.
- [`emitted-events.domain-contract.yaml`](emitted-events.domain-contract.yaml) emits an event under the URN of another contract, for check 6.
- [`subscriptions.domain-contract.yaml`](subscriptions.domain-contract.yaml) correlates a subscription on a field that is not in the shape, for check 7.
- [`permanent-names.domain-contract.yaml`](permanent-names.domain-contract.yaml) gives two derivations the same name, for check 8.
- [`unknown-path.domain-contract.yaml`](unknown-path.domain-contract.yaml) reads an invariant from a field that is not in the shape, for check 9.
- [`type-mismatch.domain-contract.yaml`](type-mismatch.domain-contract.yaml) compares a string field with a number in an invariant, for check 9.
- [`non-boolean-result.domain-contract.yaml`](non-boolean-result.domain-contract.yaml) gives an invariant a result that is not a boolean, for check 9.
- [`wrong-case.domain-contract.yaml`](wrong-case.domain-contract.yaml) gives an invariant a case whose stated result is wrong, for check 10.
