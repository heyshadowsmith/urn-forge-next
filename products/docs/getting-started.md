# Getting Started

Welcome.

At this time, URN Smith can check a set of domain contracts and their feature files.
It can also build TypeScript from the set and test a core with the scenarios.
The `check` command checks the files and folders that it gets as one set, as [The check command](domain-contracts.md#the-check-command) tells.
The `build` command checks the contracts of the set as the `check` command does.
Then it writes the TypeScript files of the set into the folder that `--out` names, as [Build the files](domain-typescript.md#build-the-files) tells.

The `check` command also reports the problems of the feature files beside each contract and the [coverage](feature-files.md#coverage) problems.
The `test` command does what `check` does without `--strict`, and runs the scenarios against the core, as [The check and test commands](feature-files.md#the-check-and-test-commands) tells.
Each command reads domain contracts, in files named `<domain>.contract.yaml`.
Only `check` and `test` read the feature files, in a `<domain>.features/` folder beside each contract.

The [`examples/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/examples) folder at the root of the repository has three domain contracts.
They are the account example (`urn:acme:account-management`), the invoice example (`urn:acme:invoice-management`) and the shipment example (`urn:acme:shipment-management`).
You can use the `check` and `build` commands on them:

```sh
node products/urn-smith/src/cli.ts check examples/account-management.contract.yaml
node products/urn-smith/src/cli.ts build --strict --out generated examples/account-management.contract.yaml
```

Because the invoice example uses the account example, give the two files to each command:

```sh
node products/urn-smith/src/cli.ts check examples/invoice-management.contract.yaml examples/account-management.contract.yaml
node products/urn-smith/src/cli.ts build --strict --out generated examples/invoice-management.contract.yaml examples/account-management.contract.yaml
```

The shipment example uses the invoice example, and the invoice example uses the account example.
Thus, a command on the shipment example must have all three files.
To check or build all three examples, give the folder to each command:

```sh
node products/urn-smith/src/cli.ts check examples
node products/urn-smith/src/cli.ts build --strict --out generated examples
```

Each example has a `<domain>.features` folder.
This folder holds a feature file for each operation with a compiled body.
The Then steps of these scenarios hold the values that the descriptions of the operations give.
The `check` and `test` commands run these scenarios only when the files that `build` writes are beside the contracts.
[A pure compiled body](feature-files.md#a-pure-compiled-body) tells more.
Without these files, `check` skips the run, and `test` reports `build-missing` for each example.

These commands run the scenarios.
The first command copies the `examples` folder to `my-examples`.
The second command builds into `my-examples`, and the third command tests it:

```sh
cp -r examples my-examples
node products/urn-smith/src/cli.ts build --strict --out my-examples my-examples
node products/urn-smith/src/cli.ts test my-examples
```

The `test` command prints nothing and exits with 0, because the examples pass their scenarios.

The model of each example has a golden snapshot in `products/urn-smith/snapshots/examples`.
The models of the core contract, the contract-checking contract and the scenario-checking contract have theirs in `products/urn-smith/snapshots/domain`.
[Snapshots](domain-model.md#snapshots) tells how the build checks them and how to write them again.

The `local/no-comments` ESLint rule finds each comment in a TypeScript or YAML file that an agent writes.
The rule finds each comment through the code built from its own domain contract, `urn:urn-smith-tools:no-comments`, which is in the folder of the rule.

The GitHub helper decides each retry through the code built from its domain contract, `urn:urn-smith-tools:gh`, which is in the folder of the helper.
The why guard reads each command through the code built from its domain contract, `urn:urn-smith-tools:why-guard`, which is in the folder of the guard.
The doctor compares the versions of Node.js and Vale through the code built from its domain contract, `urn:urn-smith-tools:doctor`.
This contract is in the folder of the doctor.
The pr-prep checks read each commit and each command that makes a pull request through the code built from their domain contract, `urn:urn-smith-tools:pr-prep`.
This contract is in the folder of those checks.

The command in [Tool contracts](domain-typescript.md#tool-contracts) builds the files of the five tools again.
Run these five commands in the root folder of the repository:

```sh
node products/urn-smith/src/cli.ts build --strict --out tools/gh tools/gh
node products/urn-smith/src/cli.ts build --strict --out tools/doctor tools/doctor
node products/urn-smith/src/cli.ts build --strict --out tools/why tools/why
node products/urn-smith/src/cli.ts build --strict --out tools/pr-prep tools/pr-prep
node products/urn-smith/src/cli.ts build --strict --out tools/eslint-plugin-no-comments tools/eslint-plugin-no-comments
```

The folders of the GitHub helper, the doctor, the pr-prep checks, the why guard and the `local/no-comments` rule also hold a `<domain>.features` folder with scenarios.
To test these scenarios, run these five commands in the root folder of the repository:

```sh
node products/urn-smith/src/cli.ts test tools/gh
node products/urn-smith/src/cli.ts test tools/doctor
node products/urn-smith/src/cli.ts test tools/pr-prep
node products/urn-smith/src/cli.ts test tools/why
node products/urn-smith/src/cli.ts test tools/eslint-plugin-no-comments
```
