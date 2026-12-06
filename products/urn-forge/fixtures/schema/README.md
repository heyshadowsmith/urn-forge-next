# Schema Fixtures

This directory contains one failing contract for each keyword of the meta-schema that can reject a contract.

## Contents

- [`valid.domain-contract.yaml`](valid.domain-contract.yaml) matches the meta-schema, and each other fixture changes it in one place.
- [`additional-properties.domain-contract.yaml`](additional-properties.domain-contract.yaml) adds a property that the meta-schema does not allow, for `additionalProperties`.
- [`any-of.domain-contract.yaml`](any-of.domain-contract.yaml) gives an enum value that is neither a string nor an integer, for `anyOf`.
- [`const.domain-contract.yaml`](const.domain-contract.yaml) sets `pure` of a derivation to false, for `const`.
- [`dependent-schemas.domain-contract.yaml`](dependent-schemas.domain-contract.yaml) gives a `format` to an integer field, for `dependentSchemas`.
- [`enum.domain-contract.yaml`](enum.domain-contract.yaml) gives a shape field a type that is not in the list, for `enum`.
- [`if-then.domain-contract.yaml`](if-then.domain-contract.yaml) has a transition and no lifecycle, for `if` and `then`.
- [`min-items.domain-contract.yaml`](min-items.domain-contract.yaml) gives a shape field an empty enum, for `minItems`.
- [`min-length.domain-contract.yaml`](min-length.domain-contract.yaml) gives the contract an empty summary, for `minLength`.
- [`one-of.domain-contract.yaml`](one-of.domain-contract.yaml) gives a derivation an input that is neither a name nor a parameter, for `oneOf`.
- [`pattern.domain-contract.yaml`](pattern.domain-contract.yaml) gives a version that is not a semantic version, for `pattern`.
- [`property-names.domain-contract.yaml`](property-names.domain-contract.yaml) names a shape field with a capital letter, for `propertyNames`.
- [`required.domain-contract.yaml`](required.domain-contract.yaml) leaves out the reactions, for `required`.
- [`type.domain-contract.yaml`](type.domain-contract.yaml) gives a version that is a number, for `type`.
