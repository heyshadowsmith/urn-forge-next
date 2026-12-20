# URN Smith Scenarios

This directory contains the code that writes the scenario stubs of a domain, and reads and runs its scenarios against the contract and the implementation.

## Contents

- [`changed.ts`](changed.ts) compares a domain with a Git base, and gives the operations and the helper lines that the mutation gate mutates.
- [`coverage.ts`](coverage.ts) reports each output and compiled body of each domain operation that no filled `When I run` scenario covers, and skips the checks of rules.
- [`folder.ts`](folder.ts) reads the `<domain>.features/` folder beside each contract of a set that builds, and gives the problem lines of each feature file at `<file>:<line>`.
- [`mutate.ts`](mutate.ts) parses an implementation with the TypeScript compiler, gives each mutant with its line, change and source, and gives the lines of each operation.
- [`purity.ts`](purity.ts) parses an implementation and its relative imports with the TypeScript compiler, and gives each line that breaks the pure subset to `test` as `pure-implementation`.
- [`sandbox.ts`](sandbox.ts) runs each implementation with its runtime and generated files in a `node:vm` sandbox of pure globals, and loads the implementation again for each call.
- [`read.ts`](read.ts) reads one feature file into the `feature` value of the scenario-checking contract, and finds each problem in it.
- [`stubs.ts`](stubs.ts) writes a missing scenario stub for each operation that has an output with a value and is not the check of a rule.
- [`run.ts`](run.ts) checks the values of each scenario against the contract, and the `test` command also runs the scenarios, the property run and the mutation gate.
- [`mutant-worker.ts`](mutant-worker.ts) is the worker thread that runs each mutant of the mutation gate, so that `run.ts` can stop a mutant at its time limit.
