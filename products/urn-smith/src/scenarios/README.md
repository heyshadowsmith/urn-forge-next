# URN Smith Scenarios

This directory contains the code that writes the scenario stubs of a domain, and reads and runs its scenarios against the contract and the implementation.

## Contents

- [`cause.ts`](cause.ts) gives the `cause:` line of an error.
- [`changed.ts`](changed.ts) compares the texts of a domain now with its texts at a Git base, and gives the operations, the helper lines and the lines of each imported file that the mutation gate mutates.
- [`coverage.ts`](coverage.ts) reports each output and condition that lacks a filled scenario, and each rule that no scenario breaks.
- [`facts.ts`](facts.ts) declares the facts of a domain that the feature rules read in place of its contract, and gives the name in a URN and the path of the features folder.
- [`features.ts`](features.ts) gives each problem that the feature files of a domain have without a run.
- [`folder.ts`](folder.ts) gives the problem of a built file or an implementation that is missing, does not load or is not written.
- [`impure.ts`](impure.ts) gives the message and the fix of each construct that is not in the pure subset.
- [`numbers.ts`](numbers.ts) tells which number of a list is not written as digits.
- [`mutate.ts`](mutate.ts) parses an implementation with the TypeScript compiler, and gives each mutant with its line, function, change, occurrence and source.
- [`difference.ts`](difference.ts) finds the first difference of two values, and writes a value as flow YAML for a message.
- [`nearest.ts`](nearest.ts) finds the operations that use a line outside the `implementation` object, nearest first, and orders the scenarios of a mutant by them and by the scenario that failed last.
- [`purity.ts`](purity.ts) parses the texts of an implementation and its relative imports with the TypeScript compiler, gives each of these files to the mutation gate, and records each use in them that `uses.ts` judges.
- [`replay.ts`](replay.ts) judges a run from the facts of the scenario-checking contract, with the same functions as `test`.
- [`seen.ts`](seen.ts) declares what `test` sees in the run of a scenario and in the property run.
- [`survivors.ts`](survivors.ts) matches each waiver with its mutant, and gives the problem of each mutant that no scenario catches and of each waiver that is not needed.
- [`uses.ts`](uses.ts) tells which uses of a module, a name, a text or a construct are in the pure subset.
- [`verdict.ts`](verdict.ts) judges a scenario and a property run from what `test` saw, and gives the problem with its fix.
- [`read.ts`](read.ts) reads one feature file into the `feature` value of the scenario-checking contract, and finds each problem in it.
- [`stubs.ts`](stubs.ts) gives the text of a missing scenario stub for each operation and each rule, with a generated input or an example of one.
- [`waivers.ts`](waivers.ts) reads the waivers of the mutation gate from the text of `<domain>.waivers.yaml`.
- [`domains.ts`](domains.ts) reads the features of each contract of a set that builds, makes the facts of its domain, and gives the problem lines of each feature file at `<file>:<line>`.
- [`judge.ts`](judge.ts) checks the values of each scenario against the contract, and records what the implementation gives in the scenarios and the property run, through the functions that the shell gives it.
- [`mutant-jobs.ts`](mutant-jobs.ts) picks the mutants that the mutation gate runs, and gives the note of each waiver that accepts a mutant.
- [`sandbox-script.ts`](sandbox-script.ts) rewrites the imports and exports of a module into a script that the sandbox can run.
- [`told.ts`](told.ts) gives the problems of features and implementations their found text, allowed values, exact fix and example.
