# Tool build

Each tool builds its domain contract with the public command, and a check fails when the tool files are different from what the command writes.

## Tool contracts

The tools in `tools/` are not part of URN Smith.
Each tool keeps its domain contract in the folder of its code.
The code of the tool does its work through the code built from that contract.
Apart from the core contract, the contract-checking contract and the scenario-checking contract, URN Smith builds no domain contract for its own source.

[Decision 0034](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/decisions/0034-build-the-tools-with-the-public-command.md) tells how each tool builds its contract with the public command.
[Decision 0036](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/decisions/0036-move-a-tool-contract-to-a-domain-contract.md) tells how the contract of a tool moved from the earlier capability format to a domain contract.
[Decision 0038](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/decisions/0038-compute-a-value-that-the-contract-can-work-out.md) tells when an invariant of an earlier capability contract became an operation, and not a rule.

## Find the tools

Each folder directly in `tools/` that holds a `<domain>.contract.yaml` file is a tool.
No list names the tools.
These folders hold a contract:

- [The folder of the clause check](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/clause-check) holds `urn:urn-smith-tools:clause-check`, which finds each refusal that names no clause of a contract and each new decision in a script.
- [The folder of the docs check](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/docs-check) holds `urn:urn-smith-tools:docs-check`, which defines `docs-map.yml` and finds the problems in the docs of a pull request.
- [The folder of the GitHub retry helper](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/github-retry) holds `urn:urn-smith-tools:github-retry`, which sets if and when a tool tries a GitHub API request again.
- [The folder of the doctor](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/doctor) holds `urn:urn-smith-tools:doctor`, which compares the versions of Node.js and Vale.
- [The folder of the why ledger](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/why-ledger) holds `urn:urn-smith-tools:why-ledger`, which reads each command.
- [The folder of the pr-prep checks](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/pr-prep) holds `urn:urn-smith-tools:pr-prep`, which reads commit subjects, changed paths and each command that makes a pull request.
- [The folder of the `local/no-comments` ESLint rule](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/eslint-plugin-no-comments) holds `urn:urn-smith-tools:no-comments`.
  It finds each comment in a TypeScript or YAML file that an agent writes.
- [The folder of the PR summary](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/pr-summary) holds `urn:urn-smith-tools:pr-summary`, which writes the description of a pull request.
- [The folder of the risk scan](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/risk-scan) holds `urn:urn-smith-tools:risk-scan`, which defines `risk-map.yml` and scores each pull request by its risk.
- [The folder of the tool build check](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/tool-build) holds `urn:urn-smith-tools:tool-build`, which compares the files of each tool with the output of the build command.

Each of these folders also holds a `<domain>.features` folder with scenarios.

## Build and test a tool

Each tool builds its contract into its own folder with the public command:

```sh
node products/urn-smith/src/shell/cli.ts build --strict --out <tool folder> <tool folder>
```

The tool folder holds what the command writes, with its own copy of the five files that [the build](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/docs/domain-typescript.md#build-the-files) copies.
To build the files of the tools again, run these commands in the root folder of the repository:

```sh
node products/urn-smith/src/shell/cli.ts build --strict --out tools/clause-check tools/clause-check
node products/urn-smith/src/shell/cli.ts build --strict --out tools/docs-check tools/docs-check
node products/urn-smith/src/shell/cli.ts build --strict --out tools/doctor tools/doctor
node products/urn-smith/src/shell/cli.ts build --strict --out tools/eslint-plugin-no-comments tools/eslint-plugin-no-comments
node products/urn-smith/src/shell/cli.ts build --strict --out tools/github-retry tools/github-retry
node products/urn-smith/src/shell/cli.ts build --strict --out tools/pr-prep tools/pr-prep
node products/urn-smith/src/shell/cli.ts build --strict --out tools/pr-summary tools/pr-summary
node products/urn-smith/src/shell/cli.ts build --strict --out tools/risk-scan tools/risk-scan
node products/urn-smith/src/shell/cli.ts build --strict --out tools/tool-build tools/tool-build
node products/urn-smith/src/shell/cli.ts build --strict --out tools/why-ledger tools/why-ledger
```

To test the scenarios of the tools, run these commands in the root folder of the repository:

```sh
node products/urn-smith/src/shell/cli.ts test tools/clause-check
node products/urn-smith/src/shell/cli.ts test tools/docs-check
node products/urn-smith/src/shell/cli.ts test tools/doctor
node products/urn-smith/src/shell/cli.ts test tools/eslint-plugin-no-comments
node products/urn-smith/src/shell/cli.ts test tools/github-retry
node products/urn-smith/src/shell/cli.ts test tools/pr-prep
node products/urn-smith/src/shell/cli.ts test tools/pr-summary
node products/urn-smith/src/shell/cli.ts test tools/risk-scan
node products/urn-smith/src/shell/cli.ts test tools/tool-build
node products/urn-smith/src/shell/cli.ts test tools/why-ledger
```

Without `--base`, the mutation gate of `test` mutates only the changes that are not committed, as [Changed operations](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/docs/feature-files.md#changed-operations) tells.
To mutate each operation that a branch changed, add `--base origin/main` after `test`.

URN Smith itself does not check the tool folders.
The repository checks them with the tool build check.

### The scenario tests in npm test

`npm test` runs `test` on each tool that has a `<domain>.features` folder.
It also runs the scenarios, the property run and the mutation gate of the core and of the contract checker.
Each of these runs uses the merge base of `HEAD` and `origin/main` as its base.
Thus, the mutation gate mutates only the operations that the branch changed.

The test of the tools keeps a marker for each tool that passed, in `urn-smith-suites` in the Git directory.
It skips a tool when a marker has the same key.
The key comes from these parts:

- The files of the tool, without its test files.
- The tree of the tool at the base.
- The source of URN Smith, without its test files.
- `package-lock.json`.
- The major version of Node.js.

With `PR_PREP_NO_CACHE`, the test does not read or write the markers.

## The tool build check

For each tool, [`check.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/check.ts) runs the public command of [Build and test a tool](#build-and-test-a-tool) two times, each time with a different out folder:

1. It runs the command into an empty scratch folder.
   This gives the names of the files that the build writes.
   The check ignores the folders that the build writes, such as the folders of scenario stubs.
2. It runs the command into a copy of the tool folder.
   When the copy holds a `<domain>.implementation.ts` file, the build keeps that file, so the copy shows what the build changes.

The scratch folders are in `node_modules/.cache/tool-build/`, so that the built files can import packages such as Valibot.
The check removes them when it ends, and never changes the tool folder.

The shell of the check reads the files and runs the commands.
The operations of [the tool-build contract](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/tool-build.contract.yaml) find which folders are tools and which files are different.
These operations also write each problem line.

## Problems

The check prints one line for each problem:

- A file that the build writes and the tool folder lacks gives `is missing`.
- A file in the tool folder that is different from the same file in the copy gives `differs from what the build writes`.
- A `<name>.generated.ts` file in the tool folder that the build does not write gives `is not written by the build`.
- Each type error gives one line, with the path of its file in the tool folder.
  The strict TypeScript check finds these errors in the TypeScript files that the build writes.
  The tool build check reads these files from the copy, so the TypeScript check also checks the implementation file that the tool folder holds.

When the command fails, the check prints each problem line of the command.
When the command fails and prints no problem, the check prints what the command wrote to stderr.

## Type-check each tool file

The check also type-checks each TypeScript file in `tools/`.
This includes the files of the tools that have no contract.
The type check uses the strict TypeScript options of the product source, and also `erasableSyntaxOnly` and `verbatimModuleSyntax`.
Each type error gives one line, with the path of its file.

## Run it

The root `build` script runs the check after the `build` script of the `urn-smith` workspace:

```sh
npm run build
```

To run only the check, run `node tools/tool-build/cli.ts` in the root folder of the repository.
It exits with 1 when it prints a problem.
The test of the check, which `npm test` runs, also checks the tools in `tools/`.

[Decision 0037](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/decisions/0037-check-the-tool-files-from-the-repository.md) tells why the repository, not the product, runs this check.
