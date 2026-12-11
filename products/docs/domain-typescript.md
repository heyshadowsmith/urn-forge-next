# The TypeScript of a Domain Contract

URN Forge turns the model of each domain contract into a TypeScript file that checks values and runs the operations of the contract.

## The files

Each contract becomes one file, `<domain>.gen.ts`, so the `billing` domain becomes billing.gen.ts.

Each generated file imports Valibot, and the one shared runtime module, [`runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/runtime.ts), as `rt`.
It imports each other contract that it uses as one namespace, named by its domain, such as `import * as money from "./money.gen.ts"`.
When two contracts that it uses share a domain, the name of each namespace also includes the namespace of its contract, such as `acmeMoney`.

A contract with an operation whose body is `none` also needs a file that you write, `<domain>.core.ts`.
[Hand code](#hand-code) tells what it holds.

The `build` command writes these files, as [Build the files](#build-the-files) describes.

## Build the files

The `build` command reads `--out` with the out folder, and then the files and folders of the domain contracts:

```sh
node products/urn-forge/src/cli.ts build --out generated products/urn-forge/fixtures/domain
```

A folder adds each `<domain>.contract.yaml` file in it and in its subfolders.
When the name of a file ends with domain-contract and then .yaml or .json, the command does the capability build that [Getting started](getting-started.md) describes.

The command checks all the domain contracts as one set, as the `check` command does.
It prints each problem in the format of [the check command](domain-contracts.md#the-check-command).
When a problem is an error, the command writes nothing and exits with 1.
A warning does not stop the build, unless `--strict` comes first, as in `build --strict --out generated`.
With `--strict`, a warning also stops the build, and the command writes nothing and exits with 1.

The command writes these files into the out folder:

- the `<domain>.gen.ts` file of each contract of the set.
- a copy of `runtime.ts`, `core.gen.ts`, `core.core.ts` and `fold.gen.ts`, so the folder type-checks and runs with no file from outside it.
- a stub `<domain>.core.ts` file for each contract with an operation whose body is `none`, when the folder has no such file.

The command prints `wrote` and the path of each file that it writes.
It writes a file only when its text changes, so a second build of the same contracts writes nothing.
It never replaces a `<domain>.core.ts` file that is in the out folder.

## Names

Each name in a generated file comes from the name of its part, with no prefix of its contract.

- A definition `order-line` gives the type `OrderLine` and the schema `OrderLineSchema`.
- An operation `total-of` gives the function `totalOf`.
- A rule `minimum` gives the rule metadata `minimumRule`, in the file of the contract that holds the rule.

A name that is a reserved word of JavaScript, such as `default`, gets a trailing `_`, as in `default_`.

Each part has a doc comment with its description, its intent after `@intent`, and its URN after `@see`.
A deprecated part also has `@deprecated`.

## Definitions

Each definition gives a written-out type and a branded Valibot schema.
The brand of the type is the URN of the definition.
Thus, a value of one definition never passes as a value of a different definition.

```ts
export type Cents = money.Amount & v.Brand<"urn:acme:billing:definition:cents">;
```

An object definition also gives an unbranded type, `<Name>Fields`, with each property and no brand.
An operation uses the `<Name>Fields` type as the type of its input, so a caller can pass a plain object.

A generic definition gives a schema factory, such as `boxSchema(t)`, with one schema for each type parameter.
Its type has the same type parameters, such as `Box<T>`.

A file lists each definition after the definitions that it uses.
Only a reference in a cycle reads its schema through `v.lazy`.

The value of `callers` in the contract sets what an object does with a key that it does not list:

- `ignore-unknown` drops the key from the value.
- `refuse-unknown` gives an issue for the key.

A union with a `tag` picks its variant by the tag, and keeps the tag in the value.
A union with no tag picks its variant by the JSON type of the value.

## Parse a value

`rt.parse(schema, input)` checks a value against a schema, and never throws for a bad value.
It gives one of two results:

- `{ ok: true, value, warnings }` holds the parsed value, with its brand.
- `{ ok: false, issues, warnings }` lists each problem.

Each issue and each warning is an object of four fields:

- `rule` is the URN of the broken rule.
- `path` lists the keys and the indexes from the root of the value to the broken part.
- `message` is the failure message of the rule, with each parameter replaced by its argument.
- `fix` is the fix of the rule, with each parameter replaced by its argument.

```ts
{ rule: "urn:urn-forge:core:rule:minimum", path: ["amount"], message: "Must be at least 1.5", fix: "Use 1.5 or more" }
```

A rule with the severity `warning` never fails a parse.
Its issue goes in `warnings`, and the value stays in the result.

A value with an incorrect shape gives a core issue, not a rule issue:

- `urn:urn-forge:core:issue:type` is a value with an incorrect type, such as `Must be a string`.
- `urn:urn-forge:core:issue:unknown-key` is a key that a `refuse-unknown` object does not list, with the message `Must not be here`.

The rules of a value run only when its parts have no errors.
Thus, one bad property gives one issue, and not a second issue from a rule of the object that holds it.
A rule whose check throws a `Failure` is broken.

## Decimals

Each decimal is an exact `rt.Decimal`, never a JavaScript number.
A decimal holds an integer count of units and a scale, so `1.25` is 125 units at scale 2.
It always keeps its shortest form, so `2.50` and `2.5` are the same decimal, with the same text.
`toJSON` writes the shortest text of the decimal as a JSON string.

The schema of a decimal reads a JSON number, a plain decimal string such as `"0.1"`, or a `Decimal`.
`JSON.parse` turns each number into a binary float, which can round it.
`rt.readJson(text)` reads JSON text and makes each number a decimal from its digits in the text.
To keep each number exact, read JSON with `rt.readJson`.

## Operations

An operation with a body becomes a function with the input of the operation as its parameter, such as `total(input: OrderFields): rt.Decimal`.
Each function checks the rules of its input at each call, and the rules of its output before it returns.

The body of the operation compiles to TypeScript:

- Each `let` becomes a `const` line, or a function that the code calls immediately when the `let` is in an expression.
- A read of an optional property or of a variant, after its guard, becomes a cast read.
- The code parses each value that moves into a different definition, with the rules of that definition.
- The core operations `if`, `make`, `apply`, `has` and `variant` become inline code, not calls.
- A call to a generic operation names the type arguments that the check inferred, such as `core.atMost<rt.Decimal>(...)` or `core.reduce<LineFields, rt.Decimal>(...)`.
- A type argument for an object definition is its `<Name>Fields` type, which fits a parsed value and the input of an operation.

An operation with two or more outputs gives a result type, `<Name>Result`, with one member for each output:

```ts
export type ClassifyResult = { output: "discounted"; value: TotalAmount } | { output: "full" };
```

The function tries the guards in order, and gives the first output whose guard holds.
An output with no value gives only its name.

## Hand code

An operation whose body is `none` and that has an output with a value needs hand code.
It is a member of the interface `<Domain>Core` in the generated file, such as `OrdersCore`.
You write `<domain>.core.ts`, which exports the code of each member as `core`:

```ts
import type { OrdersCore } from "./orders.gen.ts";

export const core: OrdersCore = {
  settle: (input) => ...,
};
```

When the out folder has no such file, the build writes a stub of it.
In the stub, each member throws a `Failure` with the URN of its operation and the reason `is not written yet`.
Replace each member with your code.
The build never writes the file again.

The generated function checks the rules of the input, calls your code, and checks the rules of the output.
For an operation with two or more outputs, the generated code runs the guards.
Your code then has one function for each output with a value, such as `classify.discounted(input)`.

An operation whose body is `none` and whose outputs hold no value needs no hand code.
It has no member in the interface and no member in the stub.
With one output, its function checks the rules of its input and returns nothing.
Its parameter is `_input` when the function never reads the input.
[Decision 0035](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/decisions/0035-emit-the-type-arguments-that-the-check-inferred.md) tells why the code names the type arguments, and why this operation needs no hand code.

## Failures

A run that fails throws an `rt.Failure`.
A run fails when a rule of its input or its output breaks, or when a value does not parse into its definition.
It also fails when a core primitive cannot give an answer, such as a division by 0.
A `Failure` holds three fields:

- `operation` is the URN of the operation that failed.
- `reason` says why it failed.
- `issues` lists each rule issue, when rules broke.

## The core files

The core contract has two TypeScript files in [the folder of the domain emitter](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-forge/src/emit/domain).
The emitter writes `core.gen.ts`, and `core.core.ts` holds the hand code of the core primitives.

The build fails when the committed `core.gen.ts` is different from what the emitter writes.
After a change to the core contract or to the emitter, write it again with the command in [Snapshots](domain-model.md#snapshots).

The core primitives work as follows:

- Text operations work one code point at a time, and order strings by code point.
- `matches` reads an I-Regexp, in which a dot never matches a line break.
- `has-format` checks `date`, `date-time`, `time`, `uuid`, `email` and `uri` by the grammar of the RFC of each format.
- `sha256` uses `node:crypto`, so the files work only with Node.js.
- `descendants` walks the root and its children in pre-order, and walks the values of a map child in the code point order of their keys.

## Self-hosted contracts

URN Forge builds some domain contracts into code that its own tools and its own source use.

The tools in `tools/` are not part of URN Forge.
Each tool keeps its domain contract in the folder of its code, and builds it with the public command:

```sh
node products/urn-forge/src/cli.ts build --strict --out <tool folder> <tool folder>
```

The tool folder holds what the command writes, with its own copy of the four files that [the build](#build-the-files) copies.
`TOOLS` in [`gate.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/gate.ts) lists the tool folders.
For now it lists only [the folder of the GitHub helper](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/gh), whose contract is `urn:urn-forge:gh`.
The `build` script runs the same command into a scratch folder for each tool in the list.
It fails when a file that the command writes is different from the file in the tool folder.
It never compares the `<domain>.core.ts` hand file.
It fails when the tool folder lacks a hand file that the command writes.
It fails on each generated file in the tool folder that the command no longer writes.
It also fails with each problem that the command prints, or with what the command wrote to stderr when it printed no problem.
It runs the strict TypeScript check on what the command writes.
It fails with each type error and the path of its file in the tool folder.

The contracts of URN Forge itself stay in the product.
`SELF_HOSTED_DOMAIN` in [`hosted.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/hosted.ts) maps the name of each one to the folder of its code, and is empty for now.
By convention, a name has a folder, such as `urnforge/linter`.
The check refuses only the name `core`, because `core` names the snapshot of the core contract.
The name of a contract gives its file, `products/urn-forge/contracts/<name>.contract.yaml`.
URN Forge checks these contracts as one set.
When the set has a problem, URN Forge writes none of their files, and a warning counts as a problem.
Each folder gets the `<domain>.gen.ts` file of its contract.
When the contract has hand code and the folder has no `<domain>.core.ts` file, the folder also gets a stub of that file.
Each generated file imports the runtime and the core from the folder of the domain emitter.
It imports each other contract of the set by its relative path.

The command in [Snapshots](domain-model.md#snapshots) writes these files, and exits with 1 when the set has a problem.
The `build` script fails when one of these files is different from what the command writes, and prints each problem of the set.

[Decision 0034](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/decisions/0034-build-the-tools-with-the-public-command.md) tells why URN Forge uses this layout.
[Decision 0036](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/decisions/0036-move-a-tool-contract-to-a-domain-contract.md) tells how the contract of a tool moves from the capability format to a domain contract.

## Pinned data

Two primitives use data that changes with time, so URN Forge pins the version of the data.

`fold` maps each code point by simple case folding from Unicode 17.0.0.
The table is in `fold.gen.ts`.
To move to a new Unicode version, change `UNICODE` in `fold-table.ts`.
Then, run this command in the root folder of the repository:

```sh
node products/urn-forge/src/emit/domain/fold-table.ts
```

The zone operations `date`, `parts`, `from-parts` and `format-time` read the tz database of Node.js.
They work only with version `2026c` of the database.
Node.js 24.21.0 has this version, and the repository pins this Node.js version.
With a different version, each zone operation throws a `Failure`.

A zone is an IANA name, such as `Europe/Paris`, or a fixed offset, such as `+02:00`.

- `date` gives the first instant of the day in the zone.
  This instant is not always midnight.
- `parts` gives the date, the clock time, the weekday and the day of the year of an instant in the zone.
- `from-parts` ignores the weekday and the day of the year.
  It fails on a local time that the zone skips, or that occurs two times in the zone.
- `format-time` writes `Z` for an offset of 0, and fails when the offset of the zone has seconds.
