# URN Smith Domain Contracts

This directory contains the code that reads a domain contract file.

## Contents

- [`bodies.ts`](bodies.ts) checks each body and each guard: its forms, its calls, its paths, its types and its guards, and can give the type of each node.
- [`check.ts`](check.ts) holds the shape of a problem, the URN prefixes of the checks, the word `none` and a test for a map value.
- [`contract-checking.contract.yaml`](contract-checking.contract.yaml) is the contract-checking contract, `urn:urn-smith:contract-checking`, with each definition of a domain contract file and each rule of the check.
- [`core.contract.yaml`](core.contract.yaml) is the core contract that URN Smith ships in each set, with the operations of bodies, the standard rules and their definitions.
- [`scenario-checking.contract.yaml`](scenario-checking.contract.yaml) is the scenario-checking contract, `urn:urn-smith:scenario-checking`, with each definition of a parsed feature file and each problem of a scenario or an implementation.
- [`cycles.ts`](cycles.ts) refuses each part that reaches itself, and each definition with no finite value.
- [`header.ts`](header.ts) checks the name, the shape with the generated parse of `domain-contract`, the pinned contracts and the references of each file in a set, gives each problem a severity, and gives each contract that it read.
- [`identity.ts`](identity.ts) checks the identifier of each object, the contract that each definition identifies, and the variants of each union.
- [`read.ts`](read.ts) reads the YAML of a contract file, refuses flow style, and reads each number from its source text as a runtime `Decimal`.
- [`references.ts`](references.ts) resolves each URN in its own contract or in a loaded one, and checks `uses` and type arguments.
- [`rule-arguments.ts`](rule-arguments.ts) checks the place and the arguments of each rule use against the input of the check of its rule, and the parameters that its messages name.
- [`types.ts`](types.ts) gives each body node and each rule argument a type, and checks that one type fits another by kind.
