# URN Smith Domain Contracts

This directory contains the code that reads a domain contract file.

## Contents

- [`bodies.ts`](bodies.ts) checks each body and each guard: its forms, its calls, its paths, its types and its guards, and can give the type of each node.
- [`check-set.ts`](check-set.ts) checks each file of a set of contracts, and gives each contract it read and the severity and printed lines of each problem.
- [`cycles.ts`](cycles.ts) refuses each part that reaches itself, and each definition with no finite value.
- [`generated-names.ts`](generated-names.ts) refuses each part whose own generated name is also a name that another part or the domain gives, and an operation named `then`.
- [`identity.ts`](identity.ts) checks the identifier of each object, the contract that each definition identifies, and the variants of each union.
- [`problem.ts`](problem.ts) holds the shape of a problem without its severity, the URN of contract checking, the word `none` and a test for a map value.
- [`read.ts`](read.ts) reads the YAML of a contract file, refuses flow style, and reads each number from its source text as a runtime `Decimal`.
- [`references.ts`](references.ts) resolves each URN in its own contract or in a loaded one, and checks `uses` and type arguments.
- [`rule-arguments.ts`](rule-arguments.ts) checks the place and the arguments of each rule use against the input of the check of its rule, and the parameters that its messages name.
- [`types.ts`](types.ts) gives each body node and each rule argument a type, and checks that one type fits another by kind.
