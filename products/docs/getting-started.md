# Getting started

Welcome.

URN Smith reads a set of domain contracts, in files named `<domain>.contract.yaml`.
It writes TypeScript from the set, and grades the code that you add with the feature files beside each contract.

## Install URN Smith

URN Smith needs [Node.js](https://nodejs.org/) 24 or newer.
In the folder of your project, install it with npm:

```sh
npm install valibot
npm install --save-dev urn-smith
```

The generated code imports [Valibot](https://valibot.dev/), so your project needs it when it runs.
Your project can use another version of TypeScript, because URN Smith brings its own.

To see which version you have, run `npx urn-smith --version`.

## The commands

Each command does one job.
Run them in this order:

1. `generate contract-stub` writes a small example of a contract, for you to turn into your own.
2. `check contract` tells if the contract is correct.
3. `generate code` writes the files that nobody edits, from the contract.
4. `generate implementation-stub` writes the file that you complete with your code.
5. `generate scenario-stubs` writes a first scenario for each part of the contract.
6. `check changes` tells if the contract and its scenarios got weaker since a Git commit.
7. `check scenarios` tells if each scenario is correct.
8. `check coverage` tells if each part of the contract has a scenario.
9. `check types` tells if the code fits the types, with no forced type.
10. `check purity` tells if the code uses only what a pure function can use, so no clock and no network.
11. `check waivers` tells if each waiver is complete.
12. `test scenarios` tells if the code gives the answer of each scenario.
13. `test inputs` tells if the code gives a correct value for generated inputs.
14. `challenge scenarios` changes the code on purpose, and tells if a scenario notices.

The four `generate` commands write files.
The other commands only read, and the `check` commands never run your code.

The `verify` command runs commands 2 and 6 to 14 in this order, and stops at the first command that fails.
When it passes, URN Smith has no error to report.
To start, run this command:

```sh
npx urn-smith --help
```

It prints one page that tells how to write a contract, the code and the scenarios, and what each command does.

[The check contract command](domain-contracts.md#the-check-contract-command), [Generate the files](domain-typescript.md#generate-the-files) and [The commands of a domain](feature-files.md#the-commands-of-a-domain) tell more.

## Try the examples

The [`examples/`](https://github.com/heyshadowsmith/urn-smith/tree/main/examples) folder at the root of the repository has three domain contracts.
They are the account example (`urn:acme:account-management`), the invoice example (`urn:acme:invoice-management`) and the shipment example (`urn:acme:shipment-management`).
To try them, clone the repository and install its packages:

```sh
git clone https://github.com/heyshadowsmith/urn-smith.git
cd urn-smith
npm ci
```

Then check an example and generate its code:

```sh
npx urn-smith check contract examples/account-management.contract.yaml
npx urn-smith generate code --out generated examples/account-management.contract.yaml
```

Because the invoice example uses the account example, give the two files to each command:

```sh
npx urn-smith check contract examples/invoice-management.contract.yaml examples/account-management.contract.yaml
npx urn-smith generate code --out generated examples/invoice-management.contract.yaml examples/account-management.contract.yaml
```

The shipment example uses the invoice example, and the invoice example uses the account example.
Thus, a command on the shipment example must have all three files.
To use all three examples, give the folder to each command:

```sh
npx urn-smith check contract examples
npx urn-smith generate code --out generated examples
```

Each example has a `<domain>.features` folder.
This folder holds a feature file for each operation and each rule.
Each example also has a `<domain>.implementation.ts` file, with the code for each operation that the contract does not decide.
The Then steps of these scenarios hold the outputs that the descriptions of the operations give, with their values.
The commands that judge the scenarios need the generated files beside the contracts.
Without these files, they report that each example breaks `generated-files-present`.

These commands run the scenarios.
The first command copies the `examples` folder to `my-examples`.
The second command writes the generated files into `my-examples`, and the third command grades it:

```sh
cp -r examples my-examples
npx urn-smith generate code --out my-examples my-examples
npx urn-smith verify my-examples
```

The `verify` command prints [one line](feature-files.md#the-verify-command) that starts with `passed:` and exits with 0, because the examples pass each command.
