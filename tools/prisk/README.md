# prisk

`prisk` scores the risk of every pull request and routes it to `auto`, `review`, `elevated`, `blocked`, `split` or `invalid`.
It follows the PR Risk Classification and Auto-Merge Spec: each changed file gets a Severity, Occurrence and Detection score, and the pull request takes the highest product.

## Run it

```sh
node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination=coverage/lcov.info 'tools/**/*.test.ts'
node tools/prisk/cli.ts scan --base origin/main --head HEAD --coverage coverage/lcov.info --suite passed
```

The scan writes `prisk-report.json` and prints the pull request comment.
`risk-map.yml` at the root of the repository holds every rule and threshold.

## Rollout

`rollout` in `risk-map.yml` sets how strict the scan is:

- `shadow` reports the verdict and blocks nothing.
- `hygiene` blocks `invalid` and `split`.
- `bands` also blocks `blocked`, fails `elevated` without a `## Rollback` section, and clears approvals when the verdict rises.
- `auto` also turns on auto-merge for `auto`, with the risk trailers in the squash commit.

Required approvals come from branch rulesets that read the `risk:` labels.
Set those rulesets in the repository settings before `bands`.

## Where the spec is silent

- `instruction` is a Surface for files that steer agents: `CLAUDE.md`, `.claude/**/*.md` and the files `CLAUDE.md` imports.
  Its Severity is at least 4, its Detection is 3, and only `modify` and `remove` suit it.
- Scopes are banned, so a `chore` commit may declare `modify` or `remove` only when it touches nothing but dependency files.
- Only Effect claims on shipped Surfaces (`code`, `config`, `deps`, `schema`, `contract`) must be proven.
  Claims on `build` and `instruction` files are accepted, and an unproven claim is scored by its size.
- A file that passes the mechanical check counts as `none`, whatever its commit declared.
  That is how one commit holding a rename and a fix still fails the mixed-effect rule.
- Size and complexity raise Occurrence only for `modify`, `remove` and unproven claims.
  Hotspots and concurrency patterns raise it for every file.
- Two to five direct dependency changes give an Occurrence of 4.
- A file that no test run reports is 0% covered if it is code, and scores a Detection of 4 if it is not executable.
  A module of only types has no executable lines, so it counts as 100% covered.
- A data file that covered code imports, such as a JSON schema, scores a Detection of 3 when the suite passes and 5 when it fails.
- A workflow that runs on `pull_request` scores a Detection of 2, because a broken edit fails on the same pull request.
  A `pull_request_target` workflow runs the base version, so it gets no such credit.
- The risk map is read from the merge base, so a pull request cannot loosen its own rules.
  An edit to it scores a Detection of 2 when the new map validates and the suite passes.
- The scan uses the TypeScript compiler for the structural check, complexity and exports, so the mechanical check covers scripts, JSON and YAML.
- Schema and contract checks are adapters.
  None is configured here, so schema files score a Detection of 4 and `additive` contracts fail.
