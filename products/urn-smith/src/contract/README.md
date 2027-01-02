# URN Smith Domain Contracts

This directory contains the code that reads a domain contract file.

## Contents

- [`argument-rules.ts`](argument-rules.ts) finds each part of a rule argument that breaks a standard rule of its type.
- [`chain.ts`](chain.ts) collects the standard rules of a definition and of each definition that it narrows, and checks a value against one of them.
- [`check-set.ts`](check-set.ts) checks each file of a set of contracts, and gives each contract it read and the severity of each problem.
- [`closest.ts`](closest.ts) finds the name that is nearest to a wrong name, or none when no name is near.
- [`conditions.ts`](conditions.ts) checks that each operation that a guard names takes the input of its own operation and gives one boolean, and that the check of each rule gives one boolean.
- [`contract-stub.ts`](contract-stub.ts) gives the text of the contract that `generate contract-stub` writes, a small example with empty descriptions and intents.
- [`cycles.ts`](cycles.ts) refuses each part that reaches itself, and each definition with no finite value.
- [`explain.ts`](explain.ts) tells in words what is wrong with a name, a structure, a guard or a body, and gives the nearest correct name.
- [`facts.ts`](facts.ts) gives each problem its found text, its allowed values and the nearest correct name, and drops each problem that only follows from another.
- [`forms.ts`](forms.ts) tells in words the form that each place of a contract takes.
- [`generated-names.ts`](generated-names.ts) refuses each generated name that another part, the domain or the domain of a used contract gives, or that generated code cannot use.
- [`identity.ts`](identity.ts) checks the identifier of each object, the contract that each definition identifies, and the variants of each union.
- [`lifecycles.ts`](lifecycles.ts) checks the subject, the states and the transitions of each lifecycle, and gives the states and the transitions to the model.
- [`patterns.ts`](patterns.ts) tells whether a contract can have a pattern, and writes a JavaScript pattern in the form that it can have.
- [`problem-lines.ts`](problem-lines.ts) writes the printed lines of a problem and the place of a problem in its file, and finds the lines of each problem in a print.
- [`problem.ts`](problem.ts) holds the shape of a problem without its severity, names a rule of contract checking, makes a problem of one, and holds the word `none` and a test for a map value.
- [`read.ts`](read.ts) reads the YAML of a contract file, refuses flow style, and reads each number from its source text as a runtime `Decimal`.
- [`references.ts`](references.ts) resolves each URN in its own contract or in a loaded one, and checks `uses` and type arguments.
- [`rule-arguments.ts`](rule-arguments.ts) checks each rule use against its places, the input of its check and the words in its choices, and checks the parameters in messages.
- [`satisfiable.ts`](satisfiable.ts) refuses each definition whose standard rules together refuse each value, and each required property that the object does not have.
- [`types.ts`](types.ts) gives the type of each type reference with its members, and names each argument of a rule use that does not fit its type.
- [`type-loops.ts`](type-loops.ts) refuses each definition that reaches itself through a narrowing or a union with a type parameter.
- [`tagged.ts`](tagged.ts) turns the YAML of a contract into tagged values, keeps the path that the author wrote, and tells what each place takes.
- [`found.ts`](found.ts) picks the contract files from the files of each path that a command gets, and tells of a folder with no contract and of a contract with another file name.
- [`vocabulary.ts`](vocabulary.ts) holds the fields of each section, and the words that writers use for a key, a type or a rule of the contract language.
