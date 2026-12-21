# Why Ledger

This directory contains the ledger of the answers of the human, and the checks that each why comes from it.

## Contents

- [`ledger.ts`](ledger.ts) turns the result of each question to the human into answers, and reads and appends the ledger.
- [`record.ts`](record.ts) is the Claude Code hook that writes each answer to the ledger after each question.
- [`check.ts`](check.ts) checks a commit message, a pull request title and the new reasons in a decision record against the ledger, and lets a title of a branch that follows decision 0038 pass.
- [`branch.ts`](branch.ts) checks each new commit of a branch and the new lines of each decision record that it adds, changes or moves, and lists the messages of the commits of a branch.
- [`guard.ts`](guard.ts) is the Claude Code hook that keeps the ledger and the commit hooks safe, and checks pushes and new pull requests through its contract.
- [`why-ledger.contract.yaml`](why-ledger.contract.yaml) is the domain contract `urn:urn-smith-tools:why-ledger` for commands that bypass the hooks or the ledger, pushes and branches, and the titles of new pull requests.
- [`why-ledger.features/`](why-ledger.features/README.md) holds the scenarios that `urn-smith test tools/why-ledger` runs against each operation of the why-ledger contract.
- [`why-ledger.generated.ts`](why-ledger.generated.ts) holds the boundary parsers and the compiled operations that URN Smith builds from the why-ledger contract.
- [`why-ledger.implementation.ts`](why-ledger.implementation.ts) holds the implementation of `pushed-branch` and `title`, the two operations of the why-ledger contract with no body.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `why-ledger.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `why-ledger.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the primitives of the URN Smith core, such as the `matches` primitive that the guard uses.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the core primitives of the guard import.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the core primitives of the guard import.
- [`answers.ts`](answers.ts) prints the latest options that the human picked.
- [`commitlint-plugin.ts`](commitlint-plugin.ts) holds the `why-from-human` rule of commitlint.
