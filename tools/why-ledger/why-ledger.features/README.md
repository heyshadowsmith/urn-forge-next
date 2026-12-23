# Why Ledger Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:why-ledger`, with the scenarios that `urn-smith test tools/why-ledger` runs against the compiled bodies and the implementation.

## Contents

- [`deletes-branch.feature`](deletes-branch.feature) runs `deletes-branch` on a push with `--delete` or `-d`, a push that keeps the branch, a `git branch -d` command and a `--deleted` flag.
- [`has-title.feature`](has-title.feature) runs `has-title` on a title field, a `--title` flag, an empty title, a body file and a flag with no value.
- [`is-push.feature`](is-push.feature) runs `is-push` on pushes with flags, on a second line and with no arguments, and on commands that only look like a push.
- [`message-problems.feature`](message-problems.feature) runs `message-problems` on picked, typed and made-up lines, an empty body, lines that follow a decision, and a merge commit.
- [`names-ledger.feature`](names-ledger.feature) runs `names-ledger` on commands that hold the name of the ledger file at the start, in a path, in a longer name and on a second line, and on commands that do not hold it.
- [`pushed-branch.feature`](pushed-branch.feature) runs `pushed-branch` on a push with flags, a flag with a value, a refspec to a full ref, a push with no arguments and a command that is not a push.
- [`reason-problems.feature`](reason-problems.feature) runs `reason-problems` on the two sections that hold reasons, on other sections, and on option names, colons and periods.
- [`tampering-reason.feature`](tampering-reason.feature) runs `tampering-reason` on each command that it must refuse and on commands that only look like one, and checks an empty ledger name.
- [`title.feature`](title.feature) runs `title` on titles in double quotes, in single quotes, with escaped quotes and after a `--title` flag, and on a command with no title.
- [`title-problems.feature`](title-problems.feature) runs `title-problems` on a picked title, a typed title, a title that nobody picked and one with more white space.
