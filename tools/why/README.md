# why

This directory contains the ledger of the answers of the human, and the checks that each why comes from it.

## Contents

- [`ledger.ts`](ledger.ts) turns the result of each question to the human into answers, and reads and appends the ledger.
- [`record.ts`](record.ts) is the Claude Code hook that writes each answer to the ledger after each question.
- [`check.ts`](check.ts) checks a commit message, a pull request title and the new reasons in a decision record against the ledger.
- [`branch.ts`](branch.ts) checks each new commit of a branch and the decision records that it changes.
- [`guard.ts`](guard.ts) is the Claude Code hook that protects the ledger and the commit hooks, and checks each push and each new pull request.
- [`answers.ts`](answers.ts) prints the latest options that the human picked.
- [`commitlint-plugin.ts`](commitlint-plugin.ts) holds the `why-from-human` rule of commitlint.
