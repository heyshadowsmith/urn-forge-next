# Getting started

Welcome.

At this time, URN Smith can check a set of domain contracts and their feature files.
It can also build TypeScript from the set and test an implementation with the scenarios.
The `check` command checks the files and folders that it gets as one set, as [The check command](domain-contracts.md#the-check-command) tells.
The `build` command checks the contracts of the set as the `check` command does.
Then it writes the TypeScript files of the set into the folder that `--out` names, as [Build the files](domain-typescript.md#build-the-files) tells.

The `check` command also reports the problems of the feature files beside each contract and the [coverage](feature-files.md#coverage) problems.
The `test` command does what `check` does, and runs the scenarios against the implementation, as [The check and test commands](feature-files.md#the-check-and-test-commands) tells.
Each command reads domain contracts, in files named `<domain>.contract.yaml`.
Only `check` and `test` read the feature files, in a `<domain>.features/` folder beside each contract.

The [`examples/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/examples) folder at the root of the repository has three domain contracts.
They are the account example (`urn:acme:account-management`), the invoice example (`urn:acme:invoice-management`) and the shipment example (`urn:acme:shipment-management`).
You can use the `check` and `build` commands on them:

```sh
node products/urn-smith/src/shell/cli.ts check examples/account-management.contract.yaml
node products/urn-smith/src/shell/cli.ts build --strict --out generated examples/account-management.contract.yaml
```

Because the invoice example uses the account example, give the two files to each command:

```sh
node products/urn-smith/src/shell/cli.ts check examples/invoice-management.contract.yaml examples/account-management.contract.yaml
node products/urn-smith/src/shell/cli.ts build --strict --out generated examples/invoice-management.contract.yaml examples/account-management.contract.yaml
```

The shipment example uses the invoice example, and the invoice example uses the account example.
Thus, a command on the shipment example must have all three files.
To check or build all three examples, give the folder to each command:

```sh
node products/urn-smith/src/shell/cli.ts check examples
node products/urn-smith/src/shell/cli.ts build --strict --out generated examples
```

Each example has a `<domain>.features` folder.
This folder holds a feature file for each operation and each rule.
Each example also has a `<domain>.implementation.ts` file, with the code for each operation that the contract does not decide.
The Then steps of these scenarios hold the outputs that the descriptions of the operations give, with their values.
The `test` command runs these scenarios only when the files that `build` writes are beside the contracts.
Without these files, it reports that each example breaks `generated-files-present`.

These commands run the scenarios.
The first command copies the `examples` folder to `my-examples`.
The second command builds into `my-examples`, and the third command tests it:

```sh
cp -r examples my-examples
node products/urn-smith/src/shell/cli.ts build --strict --out my-examples my-examples
node products/urn-smith/src/shell/cli.ts test my-examples
```

The `test` command prints nothing and exits with 0, because the examples pass their scenarios, and a scenario catches each change to their implementations.
