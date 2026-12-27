# Why Ledger

This directory contains the ledger of the answers of the human, and the checks that each why comes from it.

## Contents

- [`ledger.ts`](ledger.ts) turns the result of each question to the human into answers, and reads and appends the ledger.
- [`record.ts`](record.ts) is the Claude Code hook that writes each answer to the ledger after each question.
- [`check.ts`](check.ts) reads a commit message, a pull request title and the new lines of a decision record, and checks each through the why-ledger contract.
- [`branch.ts`](branch.ts) checks each new commit of a branch and the new lines of each decision record that it adds, changes or moves.
- [`guard.ts`](guard.ts) is the Claude Code hook that keeps the ledger and the commit hooks safe, checks pushes and new pull requests through its contract, and names the clause of each refusal.
- [`why-ledger.contract.yaml`](why-ledger.contract.yaml) is the domain contract `urn:urn-smith-tools:why-ledger` for commands that bypass the hooks or the ledger, pushes and branches, the titles of new pull requests, and each reason or title that the human did not pick.
- [`why-ledger.features/`](why-ledger.features/README.md) holds the scenarios that `urn-smith verify tools/why-ledger` runs against each operation of the why-ledger contract.
- [`why-ledger.generated.ts`](why-ledger.generated.ts) holds the boundary parsers and the functions of the operations that URN Smith builds from the why-ledger contract.
- [`why-ledger.implementation.ts`](why-ledger.implementation.ts) holds the implementation of each operation of the why-ledger contract, and the patterns of each way around the hooks.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `why-ledger.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `why-ledger.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the core that the `core.generated.ts` of the guard imports.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the core operations of the guard import.
- [`i-regexp.ts`](i-regexp.ts) is the copy of the pattern matcher that the core operations of the guard import.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) is the copy of the time zone data, with only UTC, that the core operations of the guard import.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the core operations of the guard import.
- [`answers.ts`](answers.ts) prints the latest options that the human picked.
- [`commitlint-plugin.ts`](commitlint-plugin.ts) holds the `why-from-human` rule of commitlint.
