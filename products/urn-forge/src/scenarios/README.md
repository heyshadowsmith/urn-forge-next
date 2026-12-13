# URN Forge Scenarios

This directory contains the code that writes the scenario stubs of a domain, and reads and runs its scenarios against the contract and the core.

## Contents

- [`coverage.ts`](coverage.ts) reports each output and each compiled body of a domain that no filled `When I run` scenario covers, and skips the checks of rules.
- [`folder.ts`](folder.ts) reads the `<domain>.features/` folder beside each contract of a set that builds, and gives each problem as a `<file>:<line>` line and a `fix:` line.
- [`mutate.ts`](mutate.ts) parses a core with the TypeScript compiler and gives each mutant with its line, its change and its new source.
- [`read.ts`](read.ts) reads one feature file into the `feature` value of the scenario-checking contract, and finds each problem in it.
- [`stubs.ts`](stubs.ts) writes a missing scenario stub for each operation that has an output with a value and is not the check of a rule.
- [`run.ts`](run.ts) checks the values of each scenario against the contract, and `test` also runs the scenarios and the property run against the core.
