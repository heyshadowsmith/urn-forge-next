# The TypeScript of a domain contract

URN Smith turns the model of each domain contract into a TypeScript file that checks values and runs the operations of the contract.

## The files

Each contract becomes one file, `<domain>.generated.ts`, so the `billing` domain becomes billing.generated.ts.

Each generated file imports Valibot, and the one shared runtime module, `runtime.ts`, as `rt`.
It imports each other contract that it uses as one namespace, named by its domain, such as `import * as money from "./money.generated.ts"`.
[The check](domain-contracts.md#a-set-of-contracts) makes sure that no two contracts of a set share a domain.
Thus no two files or namespaces share a name.

A contract with an operation whose body is `none` also needs a file that you write, `<domain>.implementation.ts`.
[The implementation](#the-implementation) tells what it holds.

The `build` command writes these files, as [Build the files](#build-the-files) describes.

## Build the files

The `build` command reads `--out` with the out folder, and then the files and folders of the domain contracts.
The out folder is usually the folder of the contract.
In this example, the out folder is `generated`:

```sh
node products/urn-smith/src/cli.ts build --out generated products/urn-smith/fixtures/test-contract-set
```

A folder adds each `<domain>.contract.yaml` file in it and in its subfolders.
When you give the name of a file, the command reads that file as a domain contract.

The command checks all the domain contracts as one set, as the `check` command does.
It prints each problem in the format of [the check command](domain-contracts.md#the-check-command).
When a problem is an error, the command writes nothing and exits with 1.
A warning does not stop the build, unless `--strict` comes first, as in `build --strict --out generated`.
With `--strict`, a warning also stops the build, and the command writes nothing and exits with 1.

The command writes these files into the out folder:

- the `<domain>.generated.ts` file of each contract of the set.
- a copy of `runtime.ts`, `core.generated.ts`, `core.implementation.ts`, `case-folding.generated.ts` and `tz-version.ts`, so the folder type-checks and runs with no file from outside it.
- a stub `<domain>.implementation.ts` file for each contract with an operation whose body is `none`, when the folder has no such file.
- a [scenario stub](feature-files.md#scenario-stubs) for each operation and each rule, when the folder has no such file.

The command prints `wrote` and the path of each file that it writes.
It also prints a warning when it cannot make the input of a [scenario stub](feature-files.md#scenario-stubs), and `--strict` does not change this.
It writes a file only when its text changes, so a second build of the same contracts writes nothing.
It never replaces a `<domain>.implementation.ts` file that is in the out folder.
On a terminal, `wrote` is green and the path is dim, as [Colors](domain-contracts.md#colors) tells.

## Names

Each name in a generated file comes from the name of its part, with no prefix of its contract.

- A definition `order-line` gives the type `OrderLine` and the schema `OrderLineSchema`.
- An operation `total-of` gives the function `totalOf`.
- A rule `at-least-bound` gives the rule metadata `atLeastBoundRule`, in the file of the contract that holds the rule.

[The check refuses](domain-contracts.md#generated-names) some names that the generated code cannot use, such as `default` or `rt`.
An output can have a name that is a reserved word of JavaScript.
Its function in [the implementation](#the-implementation) then gets a trailing `_`, such as `default_` for the output `default`.

A `let` name, an `each` name and the schema parameter for a type parameter can equal another name in the file.
Each gets a trailing `_` when it is one of these names:

- a function, a schema factory or the metadata of a rule of the same file.
- the namespace of a contract in `uses`, such as `money`.

Some parts give a second name:

- An object `line` also gives the type `LineFields`.
- A generic definition `box` also gives the schema factory `boxSchema`.
- An operation `tally` with two or more outputs or with its own rules also gives the function `tallyOutputName`.
- An operation `classify` with two or more outputs also gives the type `ClassifyResult`.
- A domain `billing` with an implementation also gives the interface `BillingImplementation`.

[The check refuses](domain-contracts.md#generated-names) a definition or an operation whose own name is one of these names, or the name of the metadata of a rule.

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

Each object refuses a key that its definition does not list, and gives an issue for the key.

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
{ rule: "urn:urn-smith:core:rule:at-least-bound", path: ["amount"], message: "Must be at least 1.5", fix: "Use 1.5 or more" }
```

When the check of a rule is not written yet, the value breaks the rule, because nothing can show that it keeps the rule.
The `message` of the issue is then `Cannot be checked, because <operation> is not written yet`, and its `fix` tells you to write that operation.
The issue has a fifth field, `unwritten`, with the URN of that operation.

A rule with the severity `warning` never fails a parse.
Its issue goes in `warnings`, and the value stays in the result.

A value with an incorrect shape gives a core issue, not a rule issue:

- `urn:urn-smith:core:rule:value-fits-type` is a value with an incorrect type, such as `Must be a string`.
- `urn:urn-smith:core:rule:known-key` is a key that the definition of an object does not list, with the message `Must not be here`.

A value that contains itself has no end, so the parse cannot finish it.
The parse then gives one `urn:urn-smith:core:rule:value-fits-type` issue, at the path where the value meets itself, with the message `Must not contain itself`.

A map refuses the keys `constructor`, `prototype` and `__proto__`, because JavaScript objects have properties with these names.
When the type of the keys refuses such a key, the parse gives the issues of that type, at the path of the key.
When that type accepts the key, the key gives a `urn:urn-smith:core:rule:value-fits-type` issue at its path, with the message `Must not use the key constructor, prototype or __proto__`.
The parse refuses the map, and does not drop the key.

The rules of a value run only when its parts have no errors.
Thus, one bad property gives one issue, and not a second issue from a rule of the object that holds it.

The `urn:urn-smith:core:rule:required-properties` rule is the one exception: it runs even when a property of its object has an error.
It gives one issue for each missing property, at the path of that property, such as `Must have id` at `["id"]`.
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

`rt.valueOf(record, key)` gives the own value of a key of a record, such as `rt.valueOf(file, "uses")`.
It gives `undefined` for any other key, such as `constructor` or `toString`, and for a value that is not a record.

## Operations

An operation with a body becomes a function with the input of the operation as its parameter, such as `total(input: OrderFields): rt.Decimal`.
Each function checks the rules of its input at each call, and the rules of its output before it returns.
It checks them with `rt.checkOrFail`, as [Failures](#failures) tells.

The body of the operation compiles to TypeScript:

- Each `let` becomes a `const` line, or a function that the code calls immediately when the `let` is in an expression.
- A read of an optional property or of a variant, after its guard, becomes a cast read.
- The code parses each value that moves into a different definition, with the rules of that definition, through `rt.parseOrFail`.
- The core operations `if`, `make`, `apply`, `has` and `variant` become inline code, not calls.
- The core operations `and` and `or` become `&&` and `||`, so the right side runs only when the left side does not give the result.
- A call to a generic operation names the type arguments that the check inferred, such as `core.atMost<rt.Decimal>(...)` or `core.reduce<Line, rt.Decimal>(...)`.
- When a property of the input has the type parameter as its type, a type argument for an object definition is its `<Name>Fields` type.
  This type fits a plain value.
- When a type parameter is only in a list, a map or another definition of the input, it takes the branded type.
  The branded type fits the values that the list or the map holds.
- A type parameter that only the output of the operation names, as in `fail`, takes the branded type instead, such as `core.fail<Circle>(...)`.
- After a variant guard, a path that ends at the union value becomes a cast to the type of the variant, such as `(shape as Circle)`.

An operation with two or more outputs gives a result type, `<Name>Result`, with one member for each output:

```ts
export type ClassifyResult = { output: "discounted"; value: TotalAmount } | { output: "full" };
```

The function calls the condition of each guard in order, such as `hasDiscount(input)`, and gives the first output whose condition gives `true`.
An output with no value gives only its name.

For an operation with two or more outputs or with its own rules, the file also holds a function `<name>OutputName`, such as `classifyOutputName(input)`.
It checks the rules of the operation, and then gives the name of the output whose guard holds.
It calls the implementation only when the implementation computes a condition of the operation, as [Scenario stubs](feature-files.md#scenario-stubs) tells.

## The implementation

An operation whose body is `none` and that has an output with a value needs an implementation.
It is a member of the interface `<Domain>Implementation` in the generated file, such as `OrdersImplementation`.
You write `<domain>.implementation.ts`, which exports the code of each member as `implementation`:

```ts
import type { OrdersImplementation } from "./orders.generated.ts";

export const implementation: OrdersImplementation = {
  settle: (input) => ...,
};
```

When the out folder has no such file, the build writes the stub of the implementation.
In the stub of the implementation, each member throws a `Failure` with the URN of its operation and the reason `is not written yet`.
Replace each member with your code.
The build never writes the file again.
Your code must use only the [pure subset](feature-files.md#a-pure-implementation), or `test` reports that your code breaks `pure-implementation`.

The generated file imports `implementation` from `<domain>.implementation.ts`.
The generated function checks the rules of the input, calls your code, and checks the rules of the output.
For an operation with two or more outputs, the generated code calls the conditions.
Your code then has one function for each output with a value, such as `classify.discounted(input)`.

An operation whose body is `none` and whose outputs hold no value needs no implementation of its own.
When it has two or more outputs, its conditions select its answer, and a condition can need an implementation.
It has no member in the interface and no member in the stub of the implementation.
With one output, its function checks the rules of its input and returns nothing.
Its parameter is `_input` when the function never reads the input.

## Failures

A run that fails throws an `rt.Failure`.
A run fails when a rule of its input or its output breaks, or when a value does not parse into its definition.
It also fails when a core primitive cannot give an answer, such as a division by 0.
A `Failure` holds three fields:

- `operation` is the URN of the operation that failed.
- `reason` says why it failed.
- `issues` lists each rule issue, when rules broke.

Two runtime functions throw such a `Failure` with the URN of an operation:

- `rt.parseOrFail(schema, value, operation)` parses a value as `rt.parse` does, and gives the parsed value, or throws when the value does not parse.
- `rt.checkOrFail(value, operation, ...checks)` runs the rule checks on a value, and gives the value, or throws when a check fails.

The generated code calls the two functions.
Your implementation can import `parseOrFail` from `runtime.ts` to make a value of a definition, such as `parseOrFail(pairSchema(decimal()), value, operation)`.

When an operation fails on purpose for an input, your implementation can throw a `Failure` with the URN of that operation and a reason.
A scenario expects such a failure with the step `Then the run fails`, as [A run that fails](feature-files.md#a-run-that-fails) tells.

## The core files

The core contract has two TypeScript files, which [the build](#build-the-files) copies into each out folder.
The emitter writes `core.generated.ts`, and `core.implementation.ts` holds the implementation of the core primitives.

The core primitives work as follows:

- Text operations work one code point at a time, and order strings by code point.
- `matches` reads an I-Regexp, in which a dot never matches a line break.
- `has-format` checks `date`, `date-time`, `time`, `uuid`, `email` and `uri` by the grammar of the RFC of each format.
- `sha256` uses `node:crypto`, so the files work only with Node.js.
- `descendants` walks the root and its children in pre-order.
  It walks the values of each map child that `maps` names, in the code point order of their keys.
  It walks any other child as one value or a list of values.
  When a body has no `maps`, the emitter names each map property of the type of the root.

## The contract-checking files

The [contract-checking contract](domain-contracts.md#the-contract-checking-contract) has two TypeScript files in URN Smith.
The emitter writes `contract-checking.generated.ts`, and the check parses each contract file with its `DomainContractSchema`.
`contract-checking.implementation.ts` holds the implementation of each set rule.
The check of a set rule holds unless the check of the whole set finds a problem of that rule.
The contract-checking contract belongs to URN Smith itself, so the `build` command never copies these two files into an out folder.

## The scenario-checking files

The [scenario-checking contract](domain-contracts.md#the-scenario-checking-contract) has two TypeScript files in URN Smith.
The emitter writes `scenario-checking.generated.ts`, whose `FeatureSchema` checks a parsed feature file and runs each scenario rule on each scenario.
`scenario-checking.implementation.ts` holds the implementation of each folder rule.
So far, this file is the stub of the implementation that the build writes.
Because of this, the check of each folder rule fails with `is not written yet`.
The scenario-checking contract belongs to URN Smith itself, so the `build` command never copies these two files into an out folder.

## Pinned data

Two primitives use data that changes with time, so URN Smith pins the version of the data.

`case-fold` maps each code point by simple case folding from Unicode 17.0.0.
The table is in `case-folding.generated.ts`, which [the build](#build-the-files) copies into each out folder.

The zone operations `date`, `parts`, `from-parts` and `format-time` read the tz database of Node.js.
They work only with version `2026c` of the database, which `TZ_VERSION` in `tz-version.ts` pins.
Node.js 24.21.0 has this version.
With a different version, each zone operation throws a `Failure`.

A zone is an IANA name, such as `Europe/Paris`, or a fixed offset, such as `+02:00`.

- `date` gives the first instant of the day in the zone.
  This instant is not always midnight.
- `parts` gives the date, the clock time, the weekday and the day of the year of an instant in the zone.
- `from-parts` ignores the weekday and the day of the year.
  It fails on a local time that the zone skips, or that occurs two times in the zone.
- `format-time` writes `Z` for an offset of 0, and fails when the offset of the zone has seconds.
