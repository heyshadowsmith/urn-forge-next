# URN Smith Scenarios

This directory contains the code that writes the scenario stubs of a domain, and reads and runs its scenarios against the contract and the implementation.

## Contents

- [`blame.ts`](blame.ts) reads which operations an implementation calls, and puts the problems of a called operation before those of its callers.
- [`bounds.ts`](bounds.ts) finds each least and each most number of a contract, and the places of the inputs that can have it.
- [`cause.ts`](cause.ts) gives the `cause:` line of an error.
- [`changed.ts`](changed.ts) compares the texts of a domain now with its texts at a Git base, and gives the operations, the helper lines and the lines of each imported file that the mutation gate mutates.
- [`coverage.ts`](coverage.ts) reports each output, condition, state and number limit that lacks a filled scenario, and each rule that no scenario breaks.
- [`facts.ts`](facts.ts) names the facts of a domain that the feature rules read in place of its contract, and gives the path of the features folder.
- [`features.ts`](features.ts) gives each problem that the feature files of a domain have without a run.
- [`impure.ts`](impure.ts) gives the message of each construct that is not in the pure subset.
- [`numbers.ts`](numbers.ts) tells which number of a list is not written as digits.
- [`mutate.ts`](mutate.ts) parses an implementation with the TypeScript compiler, and gives each mutant with its line, function, change, occurrence and source.
- [`difference.ts`](difference.ts) finds the first difference of two values, and writes a value as flow YAML for a message.
- [`finished-app.ts`](finished-app.ts) makes a call again in the way of the finished app, and compares the two answers.
- [`nearest.ts`](nearest.ts) finds the operations that use a line outside the `implementation` object, nearest first, and orders the scenarios of a mutant by them and by the scenario that failed last.
- [`purity.ts`](purity.ts) parses the texts of an implementation and its relative imports with the TypeScript compiler, gives each of these files to the mutation gate, and gives each line that breaks the pure subset to `check purity` as `pure-implementation`.
- [`read.ts`](read.ts) reads one feature file into the `feature` value of the scenario-checking contract, and finds each problem in it.
- [`slow.ts`](slow.ts) gives the `found:` text of a problem of time, with the type that took most of it.
- [`source-file.ts`](source-file.ts) parses a text with the TypeScript compiler, and finds its nodes, its lines and its `implementation`.
- [`states.ts`](states.ts) gives the state that a scenario starts from, and reports each scenario that expects a change of state that no lifecycle lists.
- [`stubs.ts`](stubs.ts) gives the text of a missing scenario stub for each operation and each rule, with inputs that lead to its outputs, and with one scenario for each `from` state of a transition.
- [`types.ts`](types.ts) gives each line of an implementation whose type does not fit the generated types, and each line that forces a type, with its message.
- [`waivers.ts`](waivers.ts) reads the waivers of the mutation gate from the text of `<domain>.waivers.yaml`.
- [`weaker.ts`](weaker.ts) compares a contract and its scenarios with an older copy, and gives each change that lets more through.
- [`domains.ts`](domains.ts) reads the features of each contract of a set with no errors, makes the facts of its domain, and gives the problem lines of each feature file at `<file>:<line>`.
- [`judge.ts`](judge.ts) checks the values of each scenario against the contract, and judges what the implementation gives in the scenarios and the property run, through the functions that the shell gives it.
- [`mutant-jobs.ts`](mutant-jobs.ts) picks the mutants that the mutation gate runs, matches each waiver with its mutant, and gives the lines of each mutant that no scenario catches.
- [`sandbox-script.ts`](sandbox-script.ts) rewrites the imports and exports of a module into a script that the sandbox can run.
- [`told.ts`](told.ts) gives the problems of features and implementations their found text, allowed values and nearest correct step.
