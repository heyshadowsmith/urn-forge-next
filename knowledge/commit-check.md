# Commit check

`check-commits` proves that each commit of a branch installs, passes its checks and builds by itself.

It runs on this machine before each pull request, and no CI workflow runs it.

## Run it

From the root of the repository, give the base and the head of the branch:

```sh
node tools/pr-prep/check-commits.ts origin/main HEAD
```

The report gives one row for each commit and one column for each check.
A dash marks a script that the commit does not run.
After the table, a line tells how many commits had a tree that already passed.

## What it runs

For each commit, the check runs these steps:

1. It checks that only a `docs` or `instruction` commit changes Markdown.
2. It runs commitlint on the commit message, with the commitlint configuration of the checkout.
3. In a new worktree of the commit, it runs `npm ci` and the scripts of the commit.
   A commit that changes only Markdown files runs `lint:markdown`, `lint:prose` and `build:sites`.
   This list includes the `build:sites` script, because the two VitePress sites build from Markdown.
   All other commits run `test`, `lint`, `lint:markdown`, `lint:prose`, `build` and `build:sites`.
   `test` runs only the test files that the commit reaches, as [decision 0039](decisions/0039-score-each-pull-request-on-github-with-the-tests-it-reaches.md) tells.
   When the rules of that decision cannot tell which test files those are, `test` runs the whole suite.
   The root `build` script runs the `build` script of the `urn-smith` workspace, which runs [the product build](product-build.md).
   The product build compares each model with its snapshot, builds the test contract set, and type-checks and lints the output.
   Then the root `build` script runs [the tool build check](tool-build.md).
   The root `build:sites` script runs the `build` script of the `knowledge` and `products/docs` workspaces, which build [the two sites](deployment.md).

## Coverage for the risk scan

For the last commit of the branch that runs `test`, the check runs the tests with coverage.
The check adds the coverage flags directly after `node --test` in the test command of that commit, so the coverage run uses the same test files.
A `test` script that does not start with `node --test` runs without coverage.
The check writes the coverage to `pr-prep-cache/<tree>.lcov.info` in the Git directory, where `<tree>` is the tree of the head commit.
When the tests fail, the check removes the file.
[The risk scan](risk-scan.md#run-it) reads this file and does not run the tests again.

## Speed

Two features speed up the check:

- The check keeps the result of each tree that passed every step, in `pr-prep-cache` in the Git directory.
  A commit can have the same tree, the same Node.js major version, the same scripts and the same picked tests as a tree that passed.
  Then the check uses the old result and does not make a worktree.
  A new commit message does not change the tree, so a rebuilt stack reuses most results.
  The check uses the result of the commit that writes the coverage only when the cache also holds the coverage file of its tree.
- The check runs several worktrees at the same time.
  By default, it uses half of the processors of the machine.

Two environment variables change this behavior:

- `PR_PREP_JOBS` sets the number of worktrees that run at the same time.
- With `PR_PREP_NO_CACHE`, the check does not read or write the cache, and does not write the coverage file.
