# The TypeScript of a domain contract

URN Smith turns the model of each domain contract into a TypeScript file that checks values and runs the operations of the contract.

## The files

Each contract becomes one file, `<domain>.generated.ts`, so the `billing` domain becomes billing.generated.ts.

Each generated file imports Valibot, and the one shared runtime module, `runtime.ts`, as `rt`.
It imports each other contract that it uses as one namespace, named by its domain, such as `import * as money from "./money.generated.ts"`.
[The check](domain-contracts.md#a-set-of-contracts) makes sure that no two contracts of a set share a domain.
Thus no two files or namespaces share a name.

A contract with an operation that gives a value also needs a file that you write, `<domain>.implementation.ts`.
[The implementation](#the-implementation) tells what it holds.

Three commands write these files, as [Generate the files](#generate-the-files) describes.

## Generate the files

Each file that URN Smith writes comes from one of three commands:

- `generate code` writes the files that nobody edits.
- `generate implementation-stub` writes the `<domain>.implementation.ts` file that you complete.
- `generate scenario-stubs` writes the [scenario stubs](feature-files.md#scenario-stubs) that you complete.

Run them in this order, because the scenario stubs need the other files.

Each command reads `--out` with the out folder, and then the files and folders of the domain contracts.
The out folder is usually the folder of the contract.
In this example, the out folder is `generated`:

```sh
npx urn-smith generate code --out generated shop
npx urn-smith generate implementation-stub --out generated shop
npx urn-smith generate scenario-stubs --out generated shop
```

A folder adds each `<domain>.contract.yaml` file in it and in its subfolders.
When you give the name of a file, the command reads that file as a domain contract.

Each command reads all the domain contracts as one set, as [`check contract`](domain-contracts.md#the-check-contract-command) does.
When a contract has an error, the command names it, writes nothing and exits with 1.
Run `check contract` to see the problem.
A warning does not stop these commands.
To stop at a warning, run `check contract --strict` first.

When an option is not in its place, the command prints the command to write.
When an option is unknown, it prints the options that it has.
In both cases, it writes no file and exits with 2.

The `generate code` command writes these files into the out folder:

- the `<domain>.generated.ts` file of each contract of the set.
- a copy of `runtime.ts`, `core.generated.ts`, `core.implementation.ts`, `case-folding.generated.ts`, `i-regexp.ts` and `tz-version.ts`, so the folder type-checks and runs with no file from outside it.
  They also pass with the options `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess`.
- `time-zone-data.generated.ts`, with [the data of the time zones](#pinned-data) or with only UTC.

The `generate implementation-stub` command writes a stub `<domain>.implementation.ts` file for each contract with an operation that gives a value.
It writes the file only when the folder has no such file, so it never replaces your code.

Each command prints `wrote` and the path of each file that it writes.
The `generate code` command writes a file only when its text changes, so a second run on the same contracts writes nothing.
On a terminal, `wrote` is green and the path is dim, as [Colors](domain-contracts.md#colors) tells.

## Names

Each name in a generated file comes from the name of its part, with no prefix of its contract.

- A definition `order-line` gives the type `OrderLine`, the schema `OrderLineSchema` and the unchecked type `UncheckedOrderLine`.
- An operation `total-of` gives the function `totalOf`.
- A rule `at-least-bound` gives the rule metadata `atLeastBoundRule`, in the file of the contract that holds the rule.

[The check refuses](domain-contracts.md#generated-names) some names that the generated code cannot use, such as `default` or `rt`.
An output can have a name that is a reserved word of JavaScript.
Its function in [the implementation](#the-implementation) then gets a trailing `_`, such as `default_` for the output `default`.

The schema parameter for a type parameter can equal another name in the file.
It gets a trailing `_` when it is one of these names:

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

An operation in the `transitions` of a [lifecycle](domain-contracts.md#lifecycles) and each condition of its guards have more lines:

```ts
/**
 * True when the account is not active
 *
 * @intent Tells a caller why suspend-account refuses an account
 * @see urn:acme:account-management:operation:cannot-suspend-account
 * @transition suspend-account: from active, to suspended
 * @refuse pending-verification, suspended, deactivated
 */
cannotSuspendAccount(input: AccountFields): boolean;
```

- `@transition` gives one entry of the operation in `transitions`.
- `@refuse` gives each state that no entry of the operation has in `from`.
  A condition has this line only when it is the only condition of the operation that picks an output that does not give the subject.
- `@initial` gives the initial states, above an operation that makes a new value of the subject.
  An operation that takes several values and has no transition has this line too.

When the contract has two or more lifecycles, each line also names the state property.

## Definitions

Each definition gives a written-out type and a branded Valibot schema.
The brand of the type is the URN of the definition.
Thus, a value of one definition never passes as a value of a different definition.
An object, a map and a union have the brand `rt.Checked`, which a changed copy such as `{ ...card, balance: zero }` loses.
Their properties are `readonly`, and each list is a `ReadonlyArray`, so TypeScript also refuses a change in place.
For example, it refuses `cards.push(card)` and `cards.sort()`.
A list with no rule of its own, and that narrows no list with a rule, has an optional brand.
Thus, your app can make such a list from checked items, such as `[...cards, card]`, and a list of a different definition still does not fit.
To change a checked object, call an operation that gives the new one.

A function of your app that takes such a list must say that it only reads the list, such as `(cards: readonly Card[])`.
Code that adds items one by one starts with a plain list, such as `const found: Card[] = []`, and gives it a generated type at the end.

```ts
export type Cents = money.Amount & v.Brand<"urn:acme:billing:definition:cents">;
```

An object definition also gives an unbranded type, `<Name>Fields`, with each property and no brand.
An operation uses the `<Name>Fields` type as the type of its input, so a caller can pass a plain object.

A definition can narrow an object and require more of its properties.
In its type, each of these properties is always there:

```ts
export type Adult = Person & Required<Pick<Person, "age">> & rt.Checked<"urn:acme:billing:definition:adult">;
```

A generic definition gives a schema factory, such as `boxSchema(t)`, with one schema for each type parameter.
Its type has the same type parameters, such as `Box<T>`.
The type of a generic list, map or object is an `interface`, so a different definition can reach itself through it.
For example, a `tree` object can have a `list-of` its own values as a property:

```ts
export interface ListOf<T> extends ReadonlyArray<T>, Partial<v.Brand<"urn:urn-smith:core:definition:list-of">> {}
export type TreeFields = {
  readonly children: core.ListOf<Tree>;
};
export type Tree = TreeFields & rt.Checked<"urn:acme:billing:definition:tree">;
```

TypeScript refuses a definition that reaches itself through a generic definition that is a union or narrows a different one.
`check contract` [refuses it first](domain-contracts.md#cycles-and-finite-values).

A file lists each definition after the definitions that it uses.
Only a reference in a cycle reads its schema through `v.lazy`.

Each object refuses a key that its definition does not list, and gives an issue for the key.

A union picks its variant by the tag `kind`, and keeps the tag in the value.
Thus, a test of `kind` tells TypeScript which properties the value has.

## Parse a value

`rt.parse(schema, input)` checks a value against a schema, and never throws for a bad value.
It gives one of two results:

- `{ ok: true, value, warnings }` holds the parsed value, with its brand.
- `{ ok: false, issues, warnings }` lists each problem.

Each issue and each warning is an object of three fields:

- `rule` is the URN of the broken rule.
- `path` lists the keys and the indexes from the root of the value to the broken part.
- `message` is the failure message of the rule, with each parameter replaced by its argument.

```ts
{ rule: "urn:urn-smith:core:rule:at-least-bound", path: ["amount"], message: "Must be at least 1.5" }
```

When the check of a rule is not written yet, the value breaks the rule, because nothing can show that it keeps the rule.
The `message` of the issue is then `Cannot be checked, because <operation> is not written yet`.
The issue has a fourth field, `unwritten`, with the URN of that operation.

A rule with the severity `warning` never fails a parse.
Its issue goes in `warnings`, and the value stays in the result.

A value with an incorrect shape gives a core issue, not a rule issue:

- `urn:urn-smith:core:rule:value-fits-type` is a value with an incorrect type, such as `Must be a string`.
- `urn:urn-smith:core:rule:known-key` is a key that the definition of an object does not list, with a message that names the keys of the object, such as `Must not be here, because the object has only id and amount`.

An object or a map must be a plain object, as `JSON.parse` makes it.
The parse refuses a `Map`, a `Set`, a `Date` and an instance of a class, because JSON cannot hold them.

A property or a key whose value is `undefined` counts as missing, as in `JSON.stringify`, and the parsed value does not have it.

A string must be valid text.
The parse refuses a string that holds half of a surrogate pair, such as `"\ud83d"`, with the message `Must be valid text, with no half of a surrogate pair`.
Such a half comes from a text that is cut in the middle of an emoji, and UTF-8 has no form for it.

When a key of a map breaks its type, the issue has the path of the key.
Its message starts with the key, such as `Key "abc": Must have 2 or fewer characters`.
When the value at that key breaks its type, the issue has the same path, but its message does not name the key.

A value that contains itself has no end, so the parse cannot finish it.
The parse then gives one `urn:urn-smith:core:rule:value-fits-type` issue, at the path where the value meets itself, with the message `Must not contain itself`.

A value can have at most 500 levels of lists and objects, such as a chain of 500 objects that each hold the next one.
A deeper value gives one `urn:urn-smith:core:rule:value-fits-type` issue, at the path of the first part that is too deep.
The limit is the same on each machine, and it is below the depth at which JavaScript stops with a `RangeError`.
Keep a long history or a long chain as a list, because the length of a list has no limit.

A map refuses the keys `constructor`, `prototype` and `__proto__`, because JavaScript objects have properties with these names.
When the type of the keys refuses such a key, the parse gives the issues of that type, as for each other key.
When that type accepts the key, the key gives a `urn:urn-smith:core:rule:value-fits-type` issue at its path, with the message `Must not use the key constructor, prototype or __proto__`.
The parse refuses the map, and does not drop the key.

The rules of a value run only when its parts have no errors.
Thus, one bad property gives one issue, and not a second issue from a rule of the object that holds it.
The rules of a definition that narrows a different one run only when the value passes that other definition.

When the parts have no errors, the parse runs each rule of the definition and gives an issue for each one that breaks.
For example, `abcd` breaks both a pattern of three capital letters and a limit of three characters, so it gives two issues.
The issues are in the order of the rules in the contract, after any missing property.

The `urn:urn-smith:core:rule:required-properties` rule is the one exception: it runs even when a property of its object has an error.
It gives one issue for each missing property, at the path of that property, such as `Must have id` at `["id"]`.
It runs before the other rules of the object, wherever the contract lists it.
When a property is missing, those rules do not run, because the object is not complete.

When a list breaks `urn:urn-smith:core:rule:distinct-items`, the issue is at the first item that repeats an earlier one.
Its message gives the index of the earlier item, such as `Must not have an item two times: this item is also at index 1` at `[3]`.

A rule whose check throws a `Failure` is broken.
A check that throws a different error, such as a `TypeError`, stops the parse with that error.
But when an earlier rule of the definition broke, the parse ignores that error, because it refuses the value anyway.

## Decimals

Each decimal is an exact `rt.Decimal`, never a JavaScript number.
A decimal holds an integer count of units and a scale, so `1.25` is 125 units at scale 2.
It always keeps its shortest form, so `2.50` and `2.5` are the same decimal, with the same text.
`toJSON` writes the shortest text of the decimal as a JSON string.

To write a fixed number of digits after the point, such as in a price, call `toFixed` with the digits and the rounding.
`Decimal.of("1.5").toFixed(2, "half-even")` gives the text `1.50`.
The rounding is one of `down`, `up`, `floor`, `ceiling`, `half-up` and `half-even`.
There is no default rounding, so the code always shows how it rounds a number with more digits.

The schema of a decimal reads a JSON number, a plain decimal string such as `"0.1"`, or a `Decimal`.
`JSON.parse` turns each number into a binary float, which can round it.
`rt.readJson(text)` reads JSON text and makes each number a decimal from its digits in the text.
To keep each number exact, read JSON with `rt.readJson`.

A small text can name a very large number, so three limits keep the work of a decimal small:

- `rt.readJson` refuses a number with an exponent of more than 10000 or less than -10000, such as `1e100000000`.
- `pow` refuses a result with more than 10000 digits, before it does the work.
- `rt.readJson` refuses JSON with more levels than JavaScript can read.

Each of the three throws a `Failure` that names the problem.

`rt.valueOf(record, key)` gives the own value of a key of a record, such as `rt.valueOf(file, "uses")`.
It gives `undefined` for any other key, such as `constructor` or `toString`, and for a value that is not a record.

## Operations

Each operation becomes a function with the input of the operation as its parameter, such as `total(input: OrderFields): rt.Decimal`.
Check the data that comes into your app with [`rt.parse`](#parse-a-value) and its schema, and then call the functions with the checked values.

In your app, each function does these steps:

1. It checks the rules of the input object and the rules of the operation.
2. It calls [the implementation](#the-implementation).
3. It checks the change of state, as [The states of an output](#the-states-of-an-output) tells.
4. It returns the value that the implementation gives.

A function throws a `Failure` with the URN of its operation when one of these checks refuses, as [Failures](#failures) tells.

The function does not check the values inside the input again, because TypeScript refuses a value that is not checked, and a changed copy of a checked one.
Thus, a value from plain JavaScript, a value with an `as` cast, a value of `JSON.parse` and the result of `Object.assign` are not safe as an input.
To change a list with a rule, call an operation that gives the new one.

The implementation gets the object that the caller gave, and not a copy.
To change a list or an object of the input, make a copy of it first, such as `[...input.lines]`.
The answer can hold the same lists and objects as the input, so a change in one of them can also change the other.

### Full checks

Each URN Smith command that runs your code also checks each value that goes into a function or comes out of it:

- The function parses its input.
  It refuses a wrong type, a key that the input does not list and a value that breaks a rule.
- The implementation gets a frozen copy of the input, so an implementation that changes its input throws a `TypeError`.
- The function parses the value that the implementation gives back, and checks the rules of the output.

The `test scenarios` and `test inputs` commands then make the same call in the way of your app, and [compare the two answers](feature-files.md#the-same-answer-in-your-app).

To get these checks in the tests of your app too, turn them on before the first call:

```ts
import { setFullChecks } from "./shop/runtime.ts";

setFullChecks(true);
```

The checks stay on for each function of that folder until you call `setFullChecks(false)`.
They are off when your app starts, and an implementation cannot use `setFullChecks`.

When the checks are on, a value of a type parameter parses as a JSON value of one of the types that the parameter lists.

With the full checks on, the generated code checks each value one time.
An operation that checks a rule or is a condition thus has a second function with a trailing `$`, such as `isWorn$`.
That function takes a checked input and does not check it again.
Only generated code calls a function with a trailing `$`.

An operation with two or more outputs gives a result type, `<Name>Result`, with one member for each output:

```ts
export type ClassifyResult = { output: "discounted"; value: TotalAmount } | { output: "full" };
```

The function calls the condition of each guard in order, such as `hasDiscount(input)`, and gives the first output whose condition gives `true`.
An output with no value gives only its name.

For an operation with two or more outputs or with its own rules, the file also holds a function `<name>OutputName`, such as `classifyOutputName(input)`.
It checks the input as the function of the operation does, and then gives the name of the output whose guard holds.
It calls the implementation only for the conditions of the operation.

### The states of an output

When the contract has a [lifecycle](domain-contracts.md#lifecycles), a function that gives the subject back also checks its state.
It does this in your app too:

- When the input holds the subject, the function compares the state before with the state after.
  The two must be in one entry of the operation in `transitions`.
- When no entry names the operation, the state must stay the same.
- When the input holds no subject, the value is new, so its state must be in `initial`.

An operation can also take the subject in another way, such as in a list.
The function cannot tell which of the values came before, so it accepts three kinds of state:

- a state in `initial`.
- a state that a value in the input has.
- a state to which the operation can move a value in the input.

Thus, a new value that starts in the state of another value in the input still passes.

A state that the lifecycle does not list makes the function throw a `Failure`, in your app as well as in the commands.
Its issue has the rule `urn:urn-smith:scenario-checking:rule:listed-transition`, and its `message` gives the states that the lifecycle lists.

## The implementation

An operation that has an output with a value needs an implementation.
It is a member of the interface `<Domain>Implementation` in the generated file, such as `OrdersImplementation`.
The comment above the interface tells how to add amounts, how to count days and what an implementation must not do.
You write `<domain>.implementation.ts`, which exports the code of each member as `implementation`:

```ts
import type { OrdersImplementation } from "./orders.generated.ts";

export const implementation: OrdersImplementation = {
  settle: (input) => ...,
};
```

When the out folder has no such file, `generate implementation-stub` writes the stub of the implementation.
When the file exists, the command does not change it, and prints a line that starts with `kept`.
In the stub of the implementation, each member throws a `Failure` with the URN of its operation and the reason `is not written yet`.
A member of an operation with `@transition`, `@refuse` or `@initial` lines shows them too, after the URN, as [Names](#names) tells.
Replace each member with your code.
The command never writes the file again.
Your code must use only the [pure subset](feature-files.md#a-pure-implementation), or `check purity` reports that your code breaks `pure-implementation`.
It must also keep [no state between calls](feature-files.md#no-state-between-calls), and have [types that fit](feature-files.md#types-that-fit).

Each member gives a value of an unchecked type, which is the type of a value before a check:

```ts
share(input: SplitFields): UncheckedCents;
```

Thus, your code gives a plain value, such as `total.divide(people, 0, "up")`, with no cast and no call of `parseOrFail`.
The generated function gives the value to its caller with the checked type `Cents`.
The commands check that the value keeps the rules of `Cents`, as [Full checks](#full-checks) tells.

An unchecked type accepts these values:

- a plain value, such as a `Decimal` for `UncheckedCents`.
- a checked value of the same definition, such as `Cents`.

TypeScript refuses a checked value of another definition, such as `People` for `UncheckedCents`.
The unchecked type of an object, a map or a union has no brand, but its properties and items keep the brands of their own types.
A definition that narrows another one has the unchecked type of that definition, and each property that it makes required.

When a helper gives a value that nothing checked, use the unchecked type as its result:

```ts
const line = (total: Decimal): UncheckedLine => ({ total });
```

A value that you give to a different operation must have the checked type, so check it with `parseOrFail` first.

The generated file imports `implementation` from `<domain>.implementation.ts`.
The generated function calls your code, as [Operations](#operations) tells.
For an operation with two or more outputs, the generated code calls the conditions.
Your code then has one function for each output with a value, such as `classify.discounted(input)`.

An operation whose outputs hold no value needs no implementation of its own.
When it has two or more outputs, its conditions select its answer, and each condition needs an implementation.
It has no member in the interface and no member in the stub of the implementation.
With one output, its function checks the rules of its input and the rules of the operation, and returns nothing.

## Failures

A run that fails throws an `rt.Failure`.
A run fails when a rule of the input object or a rule of the operation breaks.
It also fails when a lifecycle does not list the change of state.
With [`setFullChecks`](#full-checks) on, it fails too when a value of the input or of the output does not parse or breaks a rule.

A run also fails when a core operation cannot give an answer, such as `date` for a zone that does not exist.
A method of `Decimal` fails when it cannot give a number, such as `divide` with the divisor 0.
But `pow` throws a `RangeError` when the power is not a whole number of 0 or more.

A `Failure` holds three fields:

- `operation` is the URN of the operation that failed, or of the rule that a `Decimal` method breaks.
- `reason` says why it failed.
- `issues` lists each rule issue, when rules broke.

Two runtime functions throw such a `Failure` with the URN of an operation:

- `rt.parseOrFail(schema, value, operation)` parses a value as `rt.parse` does, and gives the parsed value, or throws when the value does not parse.
- `rt.checkOrFail(value, operation, ...checks)` runs the rule checks on a value, and gives the value, or throws when a check fails.

The two functions always check, also when `setFullChecks` is off.
Your implementation can import `parseOrFail` from `runtime.ts` to make a value for the input of a different operation, such as `parseOrFail(pairSchema(decimal()), value, operation)`.

When an operation fails on purpose for an input, your implementation can throw a `Failure` with the URN of that operation and a reason.
A scenario expects such a failure with the step `Then the run fails`, or `Then the run fails with the reason "<reason>"`, as [A run that fails](feature-files.md#a-run-that-fails) tells.

When your implementation calls a different operation and that operation refuses, you do not need to catch its `Failure`.
Let it through, so that the `Failure` keeps the name of the operation that refused:

```ts
relight: (input) => implementation.switchOn(input),
```

## The core files

The core contract has two TypeScript files, which [`generate code`](#generate-the-files) copies into each out folder.
The emitter writes `core.generated.ts`, and `core.implementation.ts` holds the implementation of the core operations.

The core operations work as follows:

- `at-least-characters-check` and `at-most-characters-check` count code points.
- `matches-pattern-check` reads [an I-Regexp](domain-contracts.md#patterns) with the matcher in `i-regexp.ts`, so no pattern can make a short text slow.
- `standard-format-check` checks `date`, `date-time`, `time`, `uuid`, `email` and `uri` by the grammar of the RFC of each format.
  A `date` and a `date-time` are in the years 0001 to 9999, because a timestamp has no year 0000.
- `sha256` computes the digest itself, so the files also run in a browser.

## Dates

Three operations of the core count with dates.
A date is a text, such as `2026-12-31`, and the operations use the calendar alone, with no time zone.
An implementation imports them from `core.generated.ts`:

```ts
daysBetween({ start: "2026-12-20", end: "2027-01-03" }); // 14, a Decimal
addDays({ date: "2026-12-20", days: Decimal.of("14") }); // "2027-01-03"
addMonths({ date: "2028-02-29", months: Decimal.of("12"), "missing-day": "last-day" }); // "2029-02-28"
```

- `days-between` does not count the end date itself, so it gives the nights of a stay.
  The number is below zero when the end is earlier than the start.
- `add-days` goes back when the number of days is below zero.
- `add-months` gives the same day in a different month, and 12 months are a year.
  Its input `missing-day` applies only when that month does not have the day, as [the table below](#a-day-that-the-month-does-not-have) shows.

Each operation fails on a text that is not a date.
`add-days` and `add-months` also fail on a part of a day or a month, and on a result outside the years 0001 to 9999.

To find a weekday, count the days from `0001-01-01`, which is a Monday, and divide by 7.
The remainder is 0 for a Monday and 6 for a Sunday.

To count the days of a range that are in a different range, use `days-between` on the ends of the two ranges.
Do not read a range one day at a time, because `test inputs` also tries ranges of many years.

### A day that the month does not have

One month after January 31, 2027 is a day that February does not have:

| `missing-day` | The result | The date |
| --- | --- | --- |
| `last-day` | The last day of that month | `2027-02-28` |
| `first-of-next-month` | The first day of the month after it | `2027-03-01` |
| `reject` | The operation fails | None |

## The contract-checking files

The [contract-checking contract](domain-contracts.md#the-contract-checking-contract) has two TypeScript files in URN Smith.
The emitter writes `contract-checking.generated.ts`, and the check parses each contract file with its `DomainContractSchema`.
`contract-checking.implementation.ts` holds the implementation of each check.
The check of a set rule holds unless the check of the whole set finds a problem of that rule.
The contract-checking contract belongs to URN Smith itself, so `generate code` never copies these two files into an out folder.

## The scenario-checking files

The [scenario-checking contract](domain-contracts.md#the-scenario-checking-contract) has two TypeScript files in URN Smith.
The emitter writes `scenario-checking.generated.ts`, whose `FeatureSchema` checks a parsed feature file and runs each scenario rule on each scenario.
`scenario-checking.implementation.ts` holds the implementation of each check.
A folder rule has no check, because [the commands](feature-files.md#the-commands-of-a-domain) enforce it.
URN Smith grades the checks and the other operations with its own scenarios and its own mutation gate.
The scenario-checking contract belongs to URN Smith itself, so `generate code` never copies these two files into an out folder.

## Pinned data

Some core operations use data that changes with time, so URN Smith pins the version of the data.

`case-fold` maps each code point by simple case folding from Unicode 17.0.0.
The table is in `case-folding.generated.ts`, which [`generate code`](#generate-the-files) copies into each out folder.

The zone operations `date`, `parts`, `from-parts`, `resolve-time`, `offset-at` and `format-time` read the time zones from `time-zone-data.generated.ts`.
The data is version `2026e` of the tz database, which `TZ_VERSION` in `tz-version.ts` names.
The operations never read the time zones of the machine, so they give the same answer in each browser and each Node.js version.

The data adds about 109 kB to a folder, so `generate code` writes it only into a folder that uses time zones.
A folder uses time zones when one of these is true:

- A contract names `urn:urn-smith:core:definition:zone` or `urn:urn-smith:core:definition:time-parts`.
- An implementation, or a module that it imports, calls a zone operation of the core.

In a different folder, the file holds only UTC, and a zone operation throws a `Failure` for each other named zone.
When an implementation gets its first call of a zone operation, run `generate code` again.
Until then, each command that needs the generated files reports that the file breaks `generated-files-current`.

A zone is an IANA name, such as `Europe/Paris`, or a fixed offset, such as `+02:00`.

- `date` gives the first instant of the day in the zone.
  This instant is not always midnight, because some zones skip midnight on the day that the clocks change.
  When midnight occurs two times, `date` gives the first one.
- `parts` gives the date, the clock time, the weekday and the day of the year of an instant in the zone.
- `from-parts` ignores the weekday and the day of the year.
  It fails on a local time that the zone skips, or that occurs two times in the zone.
- `resolve-time` also takes such a local time.
  It gives the instant in `at`, and `normal`, `skipped` or `repeated` in `status`.
  Its input `disambiguation` chooses the instant, as [the table below](#a-skipped-or-repeated-time) shows.
- `offset-at` gives the offset of the zone from UTC at an instant, as a duration.
  The offset is above zero to the east of UTC.
- `format-time` writes `Z` for an offset of 0, and fails when the offset of the zone has seconds.

### A skipped or repeated time

When the clocks go forward, some local times never occur, such as 02:30 in Prague on March 28, 2027.
When the clocks go back, some local times occur two times.
The values of `disambiguation` have the same names and the same results as in `Temporal` of JavaScript:

| `disambiguation` | A skipped time, such as 02:30 | A repeated time |
| --- | --- | --- |
| `earlier` | The time moves back by the length of the gap, to 01:30 | The first instant |
| `later` | The time moves forward by the length of the gap, to 03:30 | The second instant |
| `compatible` | The same as `later` | The same as `earlier` |
| `reject` | The operation fails | The operation fails |

A normal time gives its one instant for each value.
