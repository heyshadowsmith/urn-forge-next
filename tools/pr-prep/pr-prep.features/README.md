# pr-prep Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:pr-prep`, with the scenarios that `urn-smith verify tools/pr-prep` runs against the implementation.

## Contents

- [`base-branch.feature`](base-branch.feature) runs `base-branch` on a base field, a `--base` flag, a `-B` flag and a command that names no base.
- [`checks-of-files.feature`](checks-of-files.feature) runs `checks-of-files` on changes with only Markdown files, in small and capital letters, and on changes with other files.
- [`commit-type.feature`](commit-type.feature) runs `commit-type` on a subject with a type, on one with a scope and a `!`, and on one with no type.
- [`creates-pull-request.feature`](creates-pull-request.feature) runs `creates-pull-request` on each command that makes a pull request, and on reads and other commands that do not.
- [`has-base.feature`](has-base.feature) runs `has-base` on a base field, a `--base` flag, a `-B` flag and a command with no base.
- [`has-description.feature`](has-description.feature) runs `has-description` on each way to give a new pull request a description, and on calls that leave it empty.
- [`has-head.feature`](has-head.feature) runs `has-head` on a head field, a `--head` flag and a command with no head.
- [`has-repo.feature`](has-repo.feature) runs `has-repo` on a command with a pulls path and on one without.
- [`has-variable-head.feature`](has-variable-head.feature) runs `has-variable-head` on a shell variable, a command in backticks, the name of a branch and a command with no head.
- [`head-branch.feature`](head-branch.feature) runs `head-branch` on a head field, a `--head` flag and a command that names no head.
- [`is-blocked.feature`](is-blocked.feature) runs `is-blocked` on each fact that blocks a pull request, and on pull requests that can open.
- [`is-typed.feature`](is-typed.feature) runs `is-typed` on two typed subjects, a merge subject, a type with no colon and a colon with no type.
- [`open-pull-request.feature`](open-pull-request.feature) runs `open-pull-request` on each refusal, with its full message, and on each pull request that it allows.
- [`repo.feature`](repo.feature) runs `repo` on a command with a pulls path and on one with no such path.
