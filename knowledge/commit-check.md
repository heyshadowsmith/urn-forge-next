# Commit check

`check-commits` proves that the finished code of a branch installs, passes its checks and builds, and that each commit message keeps the rules.

It runs on this machine before each pull request, and no CI workflow runs it.
A pull request becomes one commit on `main`, so the check does not run the scripts for each commit of the branch.

## Run it

From the root of the repository, give the base and the head of the branch:

```sh
node tools/pr-prep/check-commits.ts origin/main HEAD
```

The report gives one row for each check of the head commit, and one row for each commit message.
After the tables, the report tells when the check used a result that it kept.

## What it runs

The check runs these steps:

1. It runs commitlint on each commit message, with the commitlint configuration of the checkout.
2. In a new worktree of the head commit, it runs `npm ci` and the scripts that the change needs.
   A change of only Markdown files runs `lint:markdown`, `lint:prose` and `build:sites`.
   This list includes the `build:sites` script, because the two VitePress sites build from Markdown.
   All other changes run `test`, `lint`, `lint:markdown`, `lint:prose`, `build` and `build:sites`.
   The root `lint` script runs ESLint, and then [the clause check](clause-check.md).
   The root `build` script runs the `build` script of the `urn-smith` workspace, which runs [the product build](product-build.md).
   The product build compares each model with its snapshot, builds the test contract set, and type-checks and lints the output.
   Then the root `build` script runs [the tool build check](tool-build.md).
   The root `build:sites` script runs the `build` script of the `knowledge` and `products/docs` workspaces, which build [the two sites](deployment.md).

## Coverage for the risk scan

When the check runs `test`, it runs the tests with coverage.
The check adds the coverage flags directly after `node --test` in the `test` script, so the tests and their files stay the same.
A `test` script that does not start with `node --test` runs without coverage.
The check writes the coverage to `pr-prep-cache/<tree>.lcov.info` in the Git directory, where `<tree>` is the tree of the head commit.
When the tests fail, the check removes the file.
[The risk scan](risk-scan.md#run-it) reads this file and does not run the tests again.

## Speed

The check keeps the result of each tree that passed every step, in `pr-prep-cache` in the Git directory.
It uses a result again in these two cases:

- The head has the same tree, the same Node.js major version and the same scripts as a tree that passed.
  Then the check makes no worktree.
  A new commit message does not change the tree.
- An earlier commit of the branch passed every script that the full change needs.
  Then the head runs only the scripts for the files that changed after that commit.
  Thus, a commit that only adds the link of a pull request to a decision record does not run the tests again.
  The check copies the coverage of the earlier commit to the tree of the head.

A result of the tests counts only when the cache also holds the coverage file of its tree.

With the environment variable `PR_PREP_NO_CACHE`, the check does not read or write the cache, and does not write the coverage file.
