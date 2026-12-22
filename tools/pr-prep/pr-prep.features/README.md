# pr-prep Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:pr-prep`, with the scenarios that `urn-smith test tools/pr-prep` runs against the compiled bodies and the implementation.

## Contents

- [`base-branch.feature`](base-branch.feature) runs `base-branch` on a base field, a `--base` flag, a `-B` flag and a command that names no base.
- [`checks-of-commit.feature`](checks-of-commit.feature) runs `checks-of-commit` on commits with only Markdown files, in small and capital letters, and on commits with other files.
- [`commit-type.feature`](commit-type.feature) runs `commit-type` on a subject with a type, on one with a scope and a `!`, and on one with no type.
- [`creates-pull-request.feature`](creates-pull-request.feature) runs `creates-pull-request` on each command that makes a pull request, and on reads and other commands that do not.
- [`has-base.feature`](has-base.feature) runs `has-base` on a base field, a `--base` flag, a `-B` flag and a command with no base.
- [`has-head.feature`](has-head.feature) runs `has-head` on a head field, a `--head` flag and a command with no head.
- [`has-repo.feature`](has-repo.feature) runs `has-repo` on a command with a pulls path and on one without.
- [`head-branch.feature`](head-branch.feature) runs `head-branch` on a head field, a `--head` flag and a command that names no head.
- [`is-typed.feature`](is-typed.feature) runs `is-typed` on two typed subjects, a merge subject, a type with no colon and a colon with no type.
- [`markdown-in-code-commit.feature`](markdown-in-code-commit.feature) runs `markdown-in-code-commit` on code, docs and instruction commits, and on Markdown paths in capital and small letters.
- [`repo.feature`](repo.feature) runs `repo` on a command with a pulls path and on one with no such path.
