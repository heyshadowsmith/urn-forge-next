# URN Smith Domain Contracts

This directory contains the code that reads a domain contract file.

## Contents

- [`bodies.ts`](bodies.ts) checks the forms, calls, paths, bound names, types and guarded reads of each body, and can give the type of each node.
- [`check-set.ts`](check-set.ts) checks each file of a set of contracts, and gives each contract it read and the severity and printed lines of each problem.
- [`conditions.ts`](conditions.ts) checks that each operation that a guard names takes the input of its own operation and gives one boolean.
- [`cycles.ts`](cycles.ts) refuses each part that reaches itself, and each definition with no finite value.
- [`generated-names.ts`](generated-names.ts) refuses each generated name that another part, the domain or the domain of a used contract gives, or that generated code cannot use.
- [`identity.ts`](identity.ts) checks the identifier of each object, the contract that each definition identifies, and the variants of each union.
- [`problem.ts`](problem.ts) holds the shape of a problem without its severity, the URN of contract checking, the word `none` and a test for a map value.
- [`read.ts`](read.ts) reads the YAML of a contract file, refuses flow style, and reads each number from its source text as a runtime `Decimal`.
- [`references.ts`](references.ts) resolves each URN in its own contract or in a loaded one, and checks `uses` and type arguments.
- [`rule-arguments.ts`](rule-arguments.ts) checks each rule use against its places, the input of its check and the words in its choices, and checks the parameters in messages.
- [`types.ts`](types.ts) gives each body node and each rule argument a type, and checks that one type fits another by kind.
