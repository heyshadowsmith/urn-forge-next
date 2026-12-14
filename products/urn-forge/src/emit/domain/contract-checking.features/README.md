# Contract Checking Features

This directory contains the scenarios of each rule of `urn:urn-forge:contract-checking` that one contract file can break on its own, and `checker-scenarios.test.ts` runs them.

## Contents

- [`header.feature`](header.feature) checks the namespace, the domain, the version, the text, the callers and the sections of a contract.
- [`definition.feature`](definition.feature) checks the reserved names, the structure of each type, the variants, the properties and the type parameters of a definition.
- [`rule-declaration.feature`](rule-declaration.feature) checks each field of a rule, its name, its places, its check and its severity.
- [`operation.feature`](operation.feature) checks each field of an operation, its name, the guards of its outputs and its body.
- [`rule-uses.feature`](rule-uses.feature) checks a rule use, its arguments and the bounds that the rules of a part set.
- [`uses.feature`](uses.feature) checks the URN and the exact version of each contract that a contract uses.
