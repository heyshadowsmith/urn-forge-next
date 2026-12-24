# Risk scan

The risk scan scores the risk of each pull request and gives it one of these verdicts: `auto`, `review`, `elevated`, `blocked`, `split` or `invalid`.

Each changed file gets a Severity, Occurrence and Detection score, and the pull request gets the highest product.
[Decision 0011](decisions/0011-score-each-pull-request-by-its-risk.md) tells why the repository scores each pull request by its risk.
[Decision 0022](decisions/0022-score-product-tests-in-the-risk-scan.md) tells why the coverage run includes the product tests.
The [`risk-scan` README](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/risk-scan/README.md) lists the parts of the tool.

## Run it

Before each pull request, the `pr-prep` skill runs the scan on this machine, and no CI workflow runs it:

```sh
node tools/pr-prep/risk-scan.ts origin/main HEAD
```

The command runs the tests with coverage, then the scan.
When [`check-commits`](commit-check.md#coverage-for-the-risk-scan) wrote a coverage file for the tree of the head commit, the command reads that file and does not run the tests.
It writes the report to `pr-prep-risk/<commit>.json` in the Git directory.
The PR gate refuses a pull request whose head has no report.
`pr-summary` reads the same report to write the description of the pull request.
[Decision 0039](decisions/0039-write-only-the-summary-in-a-pull-request-description.md) tells why the description holds only that summary.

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
- `bands` also blocks `blocked` and clears approvals when the verdict becomes higher.
- `auto` also turns on auto-merge for `auto`, with the risk trailers in the squash commit.

Branch rulesets read the `risk:` labels and set the necessary approvals.
Before you use `bands`, set these rulesets in the repository settings.

## Rules for special conditions

- `instruction` is a Surface for files that steer agents: `AGENTS.md`, the Markdown in `.agents/` and `.claude/`, and the files that `AGENTS.md` imports.
  Its Severity is a minimum of 4, and its Detection is 3.
  A commit of the type `instruction` can declare only `modify` or `remove`.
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
- The copies of the core that the build writes into each tool are at tier 1, as [decision 0040](decisions/0040-score-the-copies-of-the-core-as-generated-files.md) explains.
  The other scripts of the risk scan stay at tier 5.
- A data file that covered code imports, such as a JSON schema, gets its Detection from the suite.
  It scores a Detection of 3 when the suite passes and 5 when it fails.
- A workflow that runs on `pull_request` scores a Detection of 2.
  A `pull_request_target` workflow runs the base version, so it gets no such credit.
- The scan reads the risk map from the merge base, so a pull request cannot loosen its own rules.
  An edit to it scores a Detection of 2 when the new map validates and the suite passes.
- Each reason of a score has one name in the risk-scan contract.
  The contract gives its text for the scan comment and its plain words for the pull request description.
- The scan uses the TypeScript compiler for the structural check, complexity and exports, so the mechanical check covers scripts, JSON and YAML.
- A schema check is an adapter.
  This repository configures no schema adapter, so schema files score a Detection of 4.
- The scan has no contract check, so `additive` contracts fail.

[Decision 0012](decisions/0012-credit-detection-only-for-real-checks.md) tells why a file gets Detection credit only from an actual check.
