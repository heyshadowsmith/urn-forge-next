# Product build

The product `build` script fails when a model is different from its snapshot, or a committed generated file is different from what the emitter writes.

## Run it

Run the script in the `products/urn-smith` folder:

```sh
npm run build
```

The script runs [`products/urn-smith/src/shell/check-build.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/shell/check-build.ts).
The root `build` script also runs it, through the `build` script of the `urn-smith` workspace.
The script prints one line for each problem, and exits with 1 when it prints a problem.

It runs four checks:

- It compares each [model snapshot](#snapshots) with the model of its contract.
- It compares each [committed generated file](#generated-files) with what the emitter writes.
- It runs the strict TypeScript check on the source of the product.
- It builds the [test contract set](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-smith/fixtures/test-contract-set) with `--strict`, and then type-checks and lints the files that the build writes.

## Snapshots

Each contract with a model snapshot has its golden snapshot in [`products/urn-smith/snapshots/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-smith/snapshots):

- The core contract has one in `products/urn-smith/snapshots/urn-smith/core.model.json`.
  A set of contracts gives no model of the core contract, so URN Smith builds this model separately for the snapshot.
- The contract-checking contract has one in `products/urn-smith/snapshots/urn-smith/contract-checking.model.json`.
- The scenario-checking contract has one in `products/urn-smith/snapshots/urn-smith/scenario-checking.model.json`.
- The command-line contract has one in `products/urn-smith/snapshots/urn-smith/command-line.model.json`.
- Each example contract in the root [`examples/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/examples) folder has one in `products/urn-smith/snapshots/examples/<name>.model.json`, named by the file name of the contract.

The contract of a tool has no snapshot in the product.

Each snapshot locks each section of its model, so a change to a part shows in a pull request.
The `build` script fails when a section of a model is different from its snapshot, or when a model has no snapshot.
[Decision 0027](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/decisions/0027-lock-the-models-with-golden-snapshots.md) tells why the models have snapshots.

After an intended change, write the snapshots again with this command, in the root folder of the repository:

```sh
node products/urn-smith/src/shell/update-snapshots.ts
```

The command writes the snapshot of each of these models.
It also writes each [generated file](#generated-files) of URN Smith again.
In the commit body, say why you made the change.

## Generated files

The core contract, the contract-checking contract, the scenario-checking contract and the command-line contract each have a generated file in [`products/urn-smith/src/contracts/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-smith/src/contracts).
The files are `core.generated.ts`, `contract-checking.generated.ts`, `scenario-checking.generated.ts` and `command-line.generated.ts`.
The build also writes the core contract into `core-contract.generated.ts` as the value that the contract reader gives, so the check reads no file.

The `build` script fails when a committed file is different from what the emitter writes.
After a change to one of these contracts or to the emitter, write the files again with the command in [Snapshots](#snapshots).

## The case folding table

`case-folding.generated.ts` holds the table of simple case folding that `case-fold` uses.
To move to a new Unicode version, change `UNICODE` in `case-folding-table.ts`.
Then, run this command in the root folder of the repository:

```sh
node products/urn-smith/src/shell/write-case-folding.ts
```

The command downloads the case folding data of that version from the Unicode website, and writes `case-folding.generated.ts` again.

## The npm package

People install URN Smith as the npm package `urn-smith`.
This command writes the folder of the package, in the `products/urn-smith` folder:

```sh
npm run package
```

The command prints the path of the folder, which Git ignores.
Node.js runs no TypeScript from an installed package, so the folder holds the compiled JavaScript of the commands.
It also holds the TypeScript files that `generate code` copies into the folder of a user.

The version comes from `products/urn-smith/package.json`.
That file has `"private": true`, so npm refuses to publish it by mistake, and the package leaves this line out.
Only a person publishes the package.
[Decision 0136](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/decisions/0136-publish-one-npm-package.md) tells what the package holds.

## The time zone source

The tests check the zone operations of the core against `tzdata.zi` in `products/urn-smith/src/value-generator/`.
This file is the source text of the pinned tz database, without a change.
When you change `TZ_VERSION`, replace the file with the `tzdata.zi` of the same version.
Then run `node products/urn-smith/src/shell/write-time-zones.ts` with a Node.js that has that version, which writes `time-zone-data.generated.ts` again.
The Python package [tzdata](https://pypi.org/project/tzdata/) contains it, next to the compiled zones.
A test fails when the two versions are different.
