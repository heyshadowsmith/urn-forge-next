# URN Forge Scenarios

This directory contains the code that reads the feature files of a domain and finds each problem that it can check without a core.

## Contents

- [`folder.ts`](folder.ts) reads the `<domain>.features/` folder beside each contract of a set that builds, and gives each problem as a `<file>:<line>` line and a `fix:` line.
- [`read.ts`](read.ts) reads one feature file into the `feature` value of the scenario-checking contract, and finds each problem in it.
