# The TypeScript of a Domain Contract

URN Forge turns the model of each domain contract into a TypeScript file that checks values and runs the operations of the contract.

## The files

Each contract becomes one file, `<domain>.gen.ts`, so the `billing` domain becomes billing.gen.ts.

Each generated file imports Valibot, and the one shared runtime module, [`runtime.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/src/emit/domain/runtime.ts), as `rt`.
It imports each other contract that it uses as one namespace, named by its domain, such as `import * as money from "./money.gen.ts"`.
When two contracts that it uses share a domain, the name of each namespace also includes the namespace of its contract, such as `acmeMoney`.

At this time, no command writes these files.

## Names

Each name in a generated file comes from the name of its part, with no prefix of its contract.

- A definition `order-line` gives the type `OrderLine` and the schema `OrderLineSchema`.
- A rule `minimum` gives the rule metadata `minimumRule`, in the file of the contract that holds the rule.

Each part has a doc comment with its description, its intent after `@intent`, and its URN after `@see`.
A deprecated part also has `@deprecated`.

## Definitions

Each definition gives a written-out type and a branded Valibot schema.
The brand of the type is the URN of the definition.
Thus, a value of one definition never passes as a value of a different definition.

```ts
export type Cents = money.Amount & v.Brand<"urn:acme:billing:definition:cents">;
```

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

## Failures

A run that fails throws an `rt.Failure`.
A run fails when a rule of its input or its output breaks, or when a value does not parse into its definition.
It also fails when a core primitive cannot give an answer, such as a division by 0.
A `Failure` holds three fields:

- `operation` is the URN of the operation that failed.
- `reason` says why it failed.
- `issues` lists each rule issue, when rules broke.
