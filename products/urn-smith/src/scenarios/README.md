# URN Smith Scenarios

This directory contains the code that writes the scenario stubs of a domain, and reads and runs its scenarios against the contract and the implementation.

## Contents

- [`changed.ts`](changed.ts) compares the texts of a domain now with its texts at a Git base, and gives the operations, the helper lines and the lines of each imported file that the mutation gate mutates.
- [`coverage.ts`](coverage.ts) reports each output and condition that lacks a filled scenario, and each rule that no scenario breaks.
- [`mutate.ts`](mutate.ts) parses an implementation with the TypeScript compiler, and gives each mutant with its line, function, change, occurrence and source.
- [`difference.ts`](difference.ts) finds the first difference of two values, and writes a value as flow YAML for a message.
- [`nearest.ts`](nearest.ts) finds the operations that use a line outside the `implementation` object, nearest first, and orders the scenarios of a mutant by them and by the scenario that failed last.
- [`purity.ts`](purity.ts) parses the texts of an implementation and its relative imports with the TypeScript compiler, gives each of these files to the mutation gate, and gives each line that breaks the pure subset to `test` as `pure-implementation`.
- [`read.ts`](read.ts) reads one feature file into the `feature` value of the scenario-checking contract, and finds each problem in it.
- [`stubs.ts`](stubs.ts) gives the text of a missing scenario stub for each operation and each rule, with a generated input or an example of one.
- [`waivers.ts`](waivers.ts) reads the waivers of the mutation gate from the text of `<domain>.waivers.yaml`, and matches each waiver with its mutant.
- [`domains.ts`](domains.ts) reads the features of each contract of a set that builds, and gives the problem lines of each feature file at `<file>:<line>`.
- [`judge.ts`](judge.ts) checks the values of each scenario against the contract, and judges what the implementation gives in the scenarios and the property run, through the functions that the shell gives it.
- [`mutant-jobs.ts`](mutant-jobs.ts) picks the mutants that the mutation gate runs, and gives the lines of each mutant that no scenario catches.
- [`sandbox-script.ts`](sandbox-script.ts) rewrites the imports and exports of a module into a script that the sandbox can run.
- [`told.ts`](told.ts) gives the problems of features and implementations their found text, allowed values, exact fix and example.
