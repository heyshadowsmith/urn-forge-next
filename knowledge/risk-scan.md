# Risk scan

The risk scan scores the risk of each pull request and gives it one of these verdicts: `auto`, `review`, `elevated`, `blocked`, `split` or `invalid`.

Each changed file gets a Severity, Occurrence and Detection score, and the pull request gets the highest product.
[Decision 0011](decisions/0011-score-each-pull-request-by-its-risk.md) tells why the repository scores each pull request by its risk.
[Decision 0022](decisions/0022-score-product-tests-in-the-risk-scan.md) tells why the coverage run includes the product tests.
The [`risk-scan` README](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/risk-scan/README.md) lists the parts of the tool.

## Run it

The `Risk` workflow scores each pull request on GitHub, as [decision 0039](decisions/0039-score-each-pull-request-on-github-with-the-tests-it-reaches.md) tells.
It runs the test files that the change reaches, with coverage.
Then it runs the scan of the base on the commits of the head, and posts the comment, the `risk:` label and the `risk-scan` status.
With `rollout: auto`, it turns on auto-merge for a pull request that scores `auto`.
Then `pr-summary` writes the description of the pull request from the same report.

To score a branch on this machine before the push:

```sh
node tools/pr-prep/risk-scan.ts origin/main HEAD
```

The command runs the tests with coverage, then the scan.
When [`check-commits`](commit-check.md#coverage-for-the-risk-scan) wrote a coverage file for the tree of the head commit, the command reads that file and does not run the tests.
It writes the report to `pr-prep-risk/<commit>.json` in the Git directory.

To run the two steps by hand:

```sh
node --test --experimental-test-coverage --test-coverage-exclude='**/node_modules/**' --test-reporter=lcov --test-reporter-destination=coverage/lcov.info 'tools/**/*.test.ts' 'products/urn-smith/**/*.test.ts'
node tools/risk-scan/cli.ts scan --base origin/main --head HEAD --coverage coverage/lcov.info --suite passed
```

The scan writes `risk-scan-report.json` and prints the pull request comment.
[`risk-map.yml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/risk-map.yml) at the root of the repository holds all the rules and thresholds.

## Rollout

`rollout` in `risk-map.yml` sets how strict the scan is:

- `shadow` reports the verdict and blocks nothing.
- `hygiene` blocks `invalid` and `split`.
- `bands` also blocks `blocked`, fails `elevated` without a `## Rollback` section, and clears approvals when the verdict becomes higher.
- `auto` also turns on auto-merge for `auto`, with a merge commit that keeps each commit of the pull request and holds the risk trailers.
  In the repository settings, allow auto-merge and merge commits, and keep squash merging off.

At each setting, the `risk-scan` status fails when a commit follows [decision 0038](decisions/0038-let-one-standing-reason-cover-a-fix-that-scores-auto.md) and the pull request does not score `auto`.

Branch rulesets read the `risk:` labels and set the necessary approvals.
Before you use `bands`, set these rulesets in the repository settings.

## Rules for special conditions

- `instruction` is a Surface for files that steer agents: `AGENTS.md`, the Markdown in `.agents/` and `.claude/`, and the files that `AGENTS.md` imports.
  Its Severity is a minimum of 4, its Detection is 3, and only `modify` and `remove` are correct for it.
- commitlint bans scopes, so a `chore` commit can declare `modify` or `remove` only when it changes only dependency files.
- Only Effect claims on shipped Surfaces (`code`, `config`, `deps`, `schema`, `contract`) must have proof.
  The scan accepts claims on `build` and `instruction` files, and scores an unproven claim by its size.
- A file that passes the mechanical check counts as `none`, whatever its commit declared.
  Thus, a commit that holds a rename and a fix fails the mixed-effect rule.
- The mixed-effect rule skips a file that moves with no change to its content, unless the file is `code`, `config`, `deps`, `schema` or `contract`.
  So a pull request can move instruction, build, test or docs files and update the files that name them, as [decision 0015](decisions/0015-move-files-with-their-references.md) explains.
- Size and complexity increase Occurrence only for `modify`, `remove` and unproven claims.
  Hotspots and concurrency patterns increase it for each file.
- Two to five direct dependency changes give an Occurrence of 4.
  One change that adds a package or goes to a new major version also gives an Occurrence of 4.
  More than five changes give an Occurrence of 5.
- A file that no test run reports is 0% covered if it is code, and scores a Detection of 4 if it is not executable.
  A module of only types has no executable lines, so it counts as 100% covered.
- The fixtures in `products/urn-smith/fixtures/` are on the `test` Surface, as [decision 0023](decisions/0023-score-product-fixtures-as-tests.md) explains.
  The contracts that the product ships stay on the `code` Surface.
- The golden model snapshots of the product are on the `test` Surface too, as [decision 0024](decisions/0024-score-golden-snapshots-as-tests.md) explains.
- The test files and the feature files of the product are also on the `test` Surface, as [decision 0029](decisions/0029-score-the-product-tests-as-tests.md) explains.
- A data file that covered code imports, such as a JSON schema, gets its Detection from the suite.
  It scores a Detection of 3 when the suite passes and 5 when it fails.
- A workflow that runs on `pull_request` scores a Detection of 2.
  A `pull_request_target` workflow runs the base version, so it gets no such credit.
- A docs or test file on a path of tier 4 or 5 takes a Severity of 4, so a change to the contracts of the language, their scenarios, the docs or the decision records scores at least `review`.
- A `modify` of code gets a Detection of 1 when its pull request adds a test file, edits no existing test, passes the suite and covers at least `d2_min_coverage` of the changed lines, as [decision 0038](decisions/0038-let-one-standing-reason-cover-a-fix-that-scores-auto.md) explains.
- The scan reads the risk map from the merge base, so a pull request cannot loosen its own rules.
  An edit to it scores a Detection of 2 when the new map validates and the suite passes.
- The scan uses the TypeScript compiler for the structural check, complexity and exports, so the mechanical check covers scripts, JSON and YAML.
- A schema check is an adapter.
  This repository configures no schema adapter, so schema files score a Detection of 4.
- The scan has no contract check, so `additive` contracts fail.

[Decision 0012](decisions/0012-credit-detection-only-for-real-checks.md) tells why a file gets Detection credit only from an actual check.
