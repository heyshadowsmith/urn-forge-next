# URN Smith Scenarios

This directory contains the code that writes the scenario stubs of a domain, and reads and runs its scenarios against the contract and the implementation.

## Contents

- [`changed.ts`](changed.ts) compares a domain with a Git base, and gives the operations, the helper lines and the lines of each imported file that the mutation gate mutates.
- [`coverage.ts`](coverage.ts) reports each output and condition that lacks a filled scenario, and each rule that no scenario breaks.
- [`folder.ts`](folder.ts) reads the `<domain>.features/` folder beside each contract of a set that builds, and gives the problem lines of each feature file at `<file>:<line>`.
- [`mutate.ts`](mutate.ts) parses an implementation with the TypeScript compiler, and gives each mutant with its line, function, change, occurrence and source.
- [`difference.ts`](difference.ts) finds the first difference of two values, and writes a value as flow YAML for a message.
- [`nearest.ts`](nearest.ts) finds the operations that use a line outside the `implementation` object, nearest first, and orders the scenarios of a mutant by them.
- [`purity.ts`](purity.ts) parses an implementation and its relative imports with the TypeScript compiler, gives each of these files to the mutation gate, and gives each line that breaks the pure subset to `test` as `pure-implementation`.
- [`sandbox.ts`](sandbox.ts) runs each implementation with its runtime and generated files in a `node:vm` sandbox of pure globals, freezes its top-level values, notes which operation each `Failure` came out of, and loads it again for each scenario and each generated input.
- [`read.ts`](read.ts) reads one feature file into the `feature` value of the scenario-checking contract, and finds each problem in it.
- [`tally.ts`](tally.ts) holds the helpers that the tests of the stubs, the property run and the mutation gate share, with a filled copy of the `tally` fixture.
- [`stubs.ts`](stubs.ts) writes a missing scenario stub for each operation and each rule, with a generated input or an example of one.
- [`run.ts`](run.ts) checks the values of each scenario against the contract, and the `test` command also runs the scenarios, the property run and the mutation gate, with each call made two times.
- [`mutant-worker.ts`](mutant-worker.ts) is the worker thread that runs each mutant of the mutation gate, so that `run.ts` can stop a mutant at its time limit.
- [`waivers.ts`](waivers.ts) reads the waivers of the mutation gate from `<domain>.waivers.yaml`, and matches each waiver with its mutant.
