# pr-prep Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:pr-prep`, with the scenarios that `urn-smith test tools/pr-prep` runs against the compiled bodies and the implementation.

## Contents

- [`base-branch.feature`](base-branch.feature) runs `base-branch` on a base field, a `--base` flag and a `-B` flag.
- [`can-use-standing-reason.feature`](can-use-standing-reason.feature) runs `can-use-standing-reason` on branches with and without the standing reason, with an `auto` score, a `review` score and no risk report.
- [`checks-of-commit.feature`](checks-of-commit.feature) runs `checks-of-commit` on commits with only Markdown files, in small and capital letters, and on commits with other files.
- [`code-paths.feature`](code-paths.feature) runs `code-paths` on Markdown, license files and other files.
- [`commit-type.feature`](commit-type.feature) runs `commit-type` on a subject with a type, and on one with a scope and a `!`.
- [`creates-pull-request.feature`](creates-pull-request.feature) runs `creates-pull-request` on each command that makes a pull request, and on reads and other commands that do not.
- [`has-base.feature`](has-base.feature) runs `has-base` on a base field, a `--base` flag, a `-B` flag and a command with no base.
- [`has-head.feature`](has-head.feature) runs `has-head` on a head field, a `--head` flag and a command with no head.
- [`has-repo.feature`](has-repo.feature) runs `has-repo` on a command with a pulls path and on one without.
- [`head-branch.feature`](head-branch.feature) runs `head-branch` on a head field and a `--head` flag.
- [`is-test-file.feature`](is-test-file.feature) runs `is-test-file` on tests in each folder that `npm test` runs, a source file and a test in a different folder.
- [`is-typed.feature`](is-typed.feature) runs `is-typed` on two typed subjects, a merge subject, a type with no colon and a colon with no type.
- [`markdown-in-code-commit.feature`](markdown-in-code-commit.feature) runs `markdown-in-code-commit` on code, docs and instruction commits, and on Markdown paths in capital and small letters.
- [`picked-tests.feature`](picked-tests.feature) runs `picked-tests` on a changed source file, a changed test, a change to docs alone and a change that runs the whole suite.
- [`repo.feature`](repo.feature) runs `repo` on a command with a pulls path.
- [`test-scope.feature`](test-scope.feature) runs `test-scope` on changes that run no test, the picked tests and the whole suite.
- [`unreached-paths.feature`](unreached-paths.feature) runs `unreached-paths` on a file that no test reaches, a changed test and files that are not TypeScript.
- [`untraced-paths.feature`](untraced-paths.feature) runs `untraced-paths` on files that are not TypeScript, and on Markdown.
