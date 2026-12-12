# Getting Started

Welcome.

At this time, URN Forge can validate a contract and build TypeScript from it.
The `validate` command reads each contract file in YAML or JSON, checks it against the meta-schema, and runs referential checks 1 to 8 on it.
It also runs checks 9 and 10 on each invariant: the expression must be sound, and each case must give the result it states.
It runs referential checks only on a contract that matches the meta-schema.
To check the invoice example, run this command in the root folder of the repository:

```sh
node products/urn-forge/src/cli.ts validate products/urn-forge/contracts/invoice.domain-contract.yaml
```

The command prints one line for each finding, with the file, the path in the contract, the rule and the message.
It exits with 0 when it finds nothing, 1 when it finds a problem, and 2 when it gets no file to check.

The `build` command validates each contract, then writes its TypeScript files into the folder that `--out` names:

```sh
node products/urn-forge/src/cli.ts build --out generated products/urn-forge/contracts/invoice.domain-contract.yaml
```

It prints one line for each file it writes, and writes a file only when its text changes, so a second build prints nothing.
For a contract with findings, it prints the findings like `validate`, writes nothing for that contract, and exits with 1.
It writes only files with `gen` in their name, and creates a core file only when no such file exists.
For all other paths, the same command builds domain contracts, as [Build the files](domain-typescript.md#build-the-files) describes.
The `validate` command reads only capability contracts.
For a domain contract, it gives a `load` finding.

The [`examples/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/examples) folder at the root of the repository has three domain contracts.
They are the account example (`urn:acme:account-management`), the invoice example (`urn:acme:invoice-management`) and the shipment example (`urn:acme:shipment-management`).
You can use the `check` and `build` commands on them:

```sh
node products/urn-forge/src/cli.ts check examples/account-management.contract.yaml
node products/urn-forge/src/cli.ts build --strict --out generated examples/account-management.contract.yaml
```

Because the invoice example uses the account example, give the two files to each command:

```sh
node products/urn-forge/src/cli.ts check examples/invoice-management.contract.yaml examples/account-management.contract.yaml
node products/urn-forge/src/cli.ts build --strict --out generated examples/invoice-management.contract.yaml examples/account-management.contract.yaml
```

The shipment example uses the invoice example, and the invoice example uses the account example.
Thus, a command on the shipment example must have all three files.
To check or build all three examples, give the folder to each command:

```sh
node products/urn-forge/src/cli.ts check examples
node products/urn-forge/src/cli.ts build --strict --out generated examples
```

The model of each example has a snapshot (refer to [Snapshots](domain-model.md#snapshots)).

The product ships [the meta-schema of a capability domain contract](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/contracts/capability-domain-contract.meta.v1.json).
It also ships three example contracts, for an account, an invoice and a shipment.

The product also ships the contracts of its own parser, `urn:domain:urnforge:parser`, and its ratchet, `urn:domain:urnforge:ratchet`.
`validate` checks them in CI with the three examples.
The loader runs through the boundary that URN Forge builds from the parser contract, so each check of a contract also checks URN Forge.
The snapshot check of these contracts runs through the boundary that URN Forge builds from the ratchet contract.

The `local/no-comments` ESLint rule finds each comment in a TypeScript or YAML file that an agent writes.
The rule finds each comment through the code built from its own domain contract, `urn:urn-forge:no-comments`, which is in the folder of the rule.

The GitHub helper decides each retry through the code built from its domain contract, `urn:urn-forge:gh`, which is in the folder of the helper.
The why guard reads each command through the code built from its domain contract, `urn:urn-forge:why-guard`, which is in the folder of the guard.
The doctor compares the versions of Node.js and Vale through the code built from its domain contract, `urn:urn-forge:doctor`.
This contract is in the folder of the doctor.
The pr-prep checks read each commit and each command that makes a pull request through the code built from their domain contract, `urn:urn-forge:pr-prep`.
This contract is in the folder of those checks.

After a change to the parser or ratchet contract, or to the compiler, run these commands in `products/urn-forge` to build their files again:

```sh
node src/cli.ts build --out src/load contracts/urnforge/parser.domain-contract.yaml
node src/cli.ts build --out src/ir contracts/urnforge/ratchet.domain-contract.yaml
```

The `build` script fails when a committed generated file differs from what the build writes.
The command in [Self-hosted contracts](domain-typescript.md#self-hosted-contracts) builds the files of the five tools again.
Run these five commands in the root folder of the repository:

```sh
node products/urn-forge/src/cli.ts build --strict --out tools/gh tools/gh
node products/urn-forge/src/cli.ts build --strict --out tools/doctor tools/doctor
node products/urn-forge/src/cli.ts build --strict --out tools/why tools/why
node products/urn-forge/src/cli.ts build --strict --out tools/pr-prep tools/pr-prep
node products/urn-forge/src/cli.ts build --strict --out tools/eslint-plugin-no-comments tools/eslint-plugin-no-comments
```

The [contracts folder](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-forge/contracts) holds all six files.

## Names in a contract

The meta-schema rejects a name that is not lowercase or that does not have hyphens between its words.
This rule applies to the names of shape fields, states, commands, derivations and events, such as `account-status` and `suspend-account`.
Keys follow the same rule, such as `domain-intent`, `agent-directives`, `state-field` and `correlate-on`.
An invariant ID starts with `inv-`, such as `inv-id-01`, and a precondition ID starts with `pre-`, such as `pre-id-01`.
The URN of an event is the URN of its contract, then `:event:`, then a last part that follows the same rule, such as `urn:domain:identity:account:event:suspended`.
But an expression reads a field by the lowerCamelCase spelling of its name, such as `account.accountStatus`.

## Expressions

`validate` checks the expressions of invariants, but not yet the expressions of preconditions.
An expression can join rules with `||` and `&&`, and compare values with `===`, `!==`, `<`, `<=`, `>` and `>=`.
It can use the operators `+`, `-`, `*` and `!`, and its one function is `sum`.
Every number in an expression is an exact decimal, so `0.1 + 0.2 === 0.3` holds, and `20 === 20.0` holds too.
A field that a record lacks is `null`, and an error anywhere in a rule makes the rule false.
`&&` and `||` stop as soon as they know the result, so put the guard first, as in `shipment.shippingStatus !== 'delivered' || shipment.weightKg > 0`.

URN Forge can also check that an expression is sound.
A sound expression reads only declared fields, gives each operator the right types, and gives a boolean.

## The normalized model

URN Forge turns a checked contract into one normalized model, `CapabilityDomainModel`, which every emitter reads.
The model holds the header (`urn`, `version` and the top-level `meta`), the shape and the invariants.
It sorts shape fields by name and gives each element its permanent URN, so the order of keys in a contract never changes the model.
A YAML copy and a JSON copy of the same contract give the same model.

## Golden snapshots

A golden snapshot locks the header, the shape and the invariants of each example contract and each `urn:domain:urnforge:*` contract.
The tests fail when a locked section differs from its snapshot, or when one of these contracts has no snapshot.
To change a locked section on purpose, change the contract, then run this command in the root folder of the repository:

```sh
node products/urn-forge/src/ir/update-snapshots.ts
```

Commit the new snapshot with the change, and say in the commit body why the locked section changes.

## Generated TypeScript

URN Forge can turn the normalized model of a contract into the text of a TypeScript file, `<name>.gen.ts`.
The file has a Valibot schema and a branded type for each shape field, such as `InvoiceSubtotalCents`.
The brand of each type is the URN of its field.
A doc comment on each schema carries the field's `summary`, `domain-intent` and `agent-directives`.
`parseInvoice()` and the other `parse<Capability>()` functions check an unknown value at the boundary and give back a typed record, or throw.

A record may leave out any field.
An `integer` field comes back as a `bigint`, so large values stay exact.

The parser also runs every invariant of the contract on the record.
When a record breaks invariants, the error lists each one by its URN and summary.
For example, `urn:domain:billing:invoice:invariant:inv-02: Subtotal must equal the exact sum of line item quantities times unit prices.`
The generated file holds the rules as TypeScript, so it imports nothing but Valibot.

## Core files

A contract with derivations also gets two more files.
`<name>.core.gen.ts` holds a function type for each derivation, such as `CalculateTotal`, with a doc comment from its `meta`.
`<name>.core.ts` holds the functions that an agent writes, one for each derivation.
Each function starts by throwing an error that says it is not written yet.

Each build rewrites every file with `gen` in its name, so a change to one of them goes in the contract or the compiler.
The build creates `<name>.core.ts` only when no such file exists, and never writes it again.
When a contract changes a signature, the type check of the core file fails until the agent updates it.
