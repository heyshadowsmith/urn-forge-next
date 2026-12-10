# URN Forge Domain Contracts

This directory contains the code that reads a domain contract file.

## Contents

- [`bodies.ts`](bodies.ts) checks each body and each guard: its forms, its calls, its paths, its types and its guards, and can give the type of each node.
- [`check.ts`](check.ts) checks a value against a definition of the contract language, reads `none` as empty, and names each problem by its URN.
- [`core.contract.yaml`](core.contract.yaml) is the core contract that URN Forge ships in each set, with the operations of bodies, the standard rules and their definitions.
- [`cycles.ts`](cycles.ts) refuses each part that reaches itself, and each definition with no finite value.
- [`decimal.ts`](decimal.ts) holds the exact decimal that each number of a contract becomes.
- [`header.ts`](header.ts) checks the name, the shape, the pinned contracts and the references of each file in a set, gives each problem a severity, and gives each contract that it read.
- [`identity.ts`](identity.ts) checks the identifier of each object, the contract that each definition identifies, and the variants of each union.
- [`language.ts`](language.ts) holds the definitions and rules of the contract language that the checks know so far, rule uses and their bounds included.
- [`read.ts`](read.ts) reads the YAML of a contract file, refuses flow style, and reads each number as an exact decimal from its source text.
- [`references.ts`](references.ts) resolves each URN in its own contract or in a loaded one, and checks `uses` and type arguments.
- [`rule-arguments.ts`](rule-arguments.ts) checks the place and the arguments of each rule use against the input of the check of its rule, and the parameters that its messages name.
- [`types.ts`](types.ts) gives each body node and each rule argument a type, and checks that one type fits another by kind.
