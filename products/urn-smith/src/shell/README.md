# URN Smith Shell

This directory contains all code of URN Smith that has effects, such as the code that reads files, runs Git, starts workers, reads the clock or prints.

## Contents

- [`full-checks.ts`](full-checks.ts) turns on the full checks for the code of URN Smith itself.
- [`cli.ts`](cli.ts) is the `urn-smith` command: it reads the words, runs the command that they name, prints what the command gives, and sets the exit code.
- [`commands.ts`](commands.ts) holds one function for each command, the checks that a command makes before it starts, and `verify`.
- [`contract-files.ts`](contract-files.ts) finds files in a folder, and reads the contract files of each path that a command gets.
- [`feature-files.ts`](feature-files.ts) reads the feature files beside each contract.
- [`implementation-files.ts`](implementation-files.ts) reads an implementation with each file that it imports, makes the TypeScript program that `check types` compares them with, and reads the waivers beside it.
- [`time-zone-files.ts`](time-zone-files.ts) tells whether a folder uses time zones, and whether a domain lacks the time zone data that it needs.
- [`build.ts`](build.ts) writes the generated files and the implementation stubs into a folder, with the copies of the files that each folder needs.
- [`generated-files.ts`](generated-files.ts) tells which generated files of a domain are missing, and which are not what `generate code` writes now.
- [`write.ts`](write.ts) writes only files with a `gen` marker, and writes an implementation file or a contract stub only when no file is at its path.
- [`stubs.ts`](stubs.ts) finds each missing scenario stub, loads the generated files and writes it.
- [`run.ts`](run.ts) loads and reads what the commands judge for one domain, and runs its mutation gate with a pool of workers for the mutants.
- [`mutant-worker.ts`](mutant-worker.ts) is the worker thread that runs each mutant, so that `run.ts` can stop a mutant at its time limit.
- [`sandbox.ts`](sandbox.ts) runs each implementation with its runtime and generated files in a `node:vm` sandbox of pure globals, and loads it again for each scenario and each generated input.
- [`git-base.ts`](git-base.ts) reads the files of a domain at a Git base, for `check changes` and the mutation gate.
- [`clock.ts`](clock.ts) gives a time limit that counts processor time, and holds the budget of 10 seconds for the inputs of each operation.
- [`own-contracts.ts`](own-contracts.ts) reads the own contracts of URN Smith, and gives the text of each file that the emitter writes from them.
- [`check-build.ts`](check-build.ts) runs the checks of `gate.ts` for the `build` script, or type-checks and lints a given folder.
- [`gate.ts`](gate.ts) holds the checks of the build output, of the committed generated files, of the types of the source and of the test contract set.
- [`snapshots.ts`](snapshots.ts) lists the models of the own contracts and of the example contracts, and reads their snapshots.
- [`update-snapshots.ts`](update-snapshots.ts) writes the snapshot of each model that `snapshots.ts` lists, and the generated file of each own contract.
- [`write-case-folding.ts`](write-case-folding.ts) downloads the case folding file of the pinned Unicode version and writes `case-folding.generated.ts`.
- [`write-package.ts`](write-package.ts) writes the folder of the npm package, with the compiled commands and the files that they copy.
- [`write-time-zones.ts`](write-time-zones.ts) reads each zone of the pinned tz database from Node.js and writes `time-zone-data.generated.ts`.
- [`time-zones.ts`](time-zones.ts) reads `tzdata.zi`, and gives it to the second versions of the time operations.
- [`agreement.ts`](agreement.ts) builds each contract set with the implementation of each fixture, and loads the emitted code, for the tests that compare it with the reference evaluator.
- [`every-command.ts`](every-command.ts) runs a group of commands in one process, for the tests that need the problems of each command.
- [`tally.ts`](tally.ts) holds the helpers that the tests of the stubs, the property run and the mutation gate share, with a filled copy of the `tally` fixture.
