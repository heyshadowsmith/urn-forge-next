# URN Forge Scenarios

This directory contains the code that reads the feature files of a domain and runs their scenarios against the contract and the core.

## Contents

- [`folder.ts`](folder.ts) reads the `<domain>.features/` folder beside each contract of a set that builds, and gives each problem as a `<file>:<line>` line and a `fix:` line.
- [`read.ts`](read.ts) reads one feature file into the `feature` value of the scenario-checking contract, and finds each problem in it.
- [`run.ts`](run.ts) checks the values of each `When I run` scenario against the contract and, for the `test` command, runs each of these scenarios against the core.
