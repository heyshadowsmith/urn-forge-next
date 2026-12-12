# The Model of a Domain Contract

URN Forge turns each checked domain contract into a model, the input that each emitter reads.

The model is plain JSON, so an emitter in any language can read it.

## When URN Forge builds a model

URN Forge builds a model only from a set with no errors.
A set with only warnings, such as a deprecated part, also gives a model.
Each file of the set gets its own model, and the core contract gets none.

A model holds only the parts of its own contract.
It names each part of a different contract by its URN, and `uses` gives the version of that contract.
To get such a part, an emitter reads the model of the other contract.

## Sections

A model has the same sections as its contract.

- `contract` holds the URN, the `namespace`, the `domain`, the `version`, the `description`, the `intent` and the `callers` of the contract.
- `uses` maps the URN of each other contract to its version, and is `{}` when the contract uses none.
- `definitions` maps the name of each definition to its model.
- `rules` maps the name of each rule to its model.
- `operations` maps the name of each operation to its model.

## Types

Each type in the model is one of these objects:

- `{"kind": "boolean"}`, `{"kind": "decimal"}` and `{"kind": "string"}` are the three simple types.
- `{"ref": "<urn>", "arguments": {}}` names a definition, with a type for each of its type parameters.
- `{"parameter": "t"}` names a type parameter of the part.
- `{"function": {"takes": {}, "gives": <type>}}` is a function.

## Definitions

The model of a definition holds its `urn`, its `description`, its `intent`, its `rules` and `deprecated`, which is `true` or `false`.
It also holds these fields:

- `kind` is the kind of the definition after each narrowing, such as `decimal` for a definition that narrows a decimal.
- `narrows` is the type that the definition narrows.
  A definition whose `type` is a kind has no `narrows`.
- `typeParameters` maps each type parameter to its list of kinds, or to `any`.
- `properties` maps each property of an object to its `type` and to `required`, which is `true` when the `required` rule of the object names it.
- `items` is the type of each item of an array, and `keys` and `values` are the types of a map.
- `variants` maps each variant of a union to its `type`.
  In a union with no `tag`, each variant also has `json`, its JSON type: `number`, `string`, `boolean`, `array` or `object`.
- `tag`, `identifier` and `identifies` are as the contract writes them.
  The model has each of these fields only when the contract has it.

Each rule use is an object with the URN of its `rule` and its `arguments`.
A narrowing keeps only its own rules.
Thus, an emitter first checks a value against the definition that the narrowing narrows.
The `required` rule of an object stays in its `rules`, and also shows in the `required` of each property.

## Values

Each value names its kind, as a literal of a body does in a contract:

- `{"decimal": "0.25"}` is a decimal, whose string holds all of its digits.
- `{"string": "draft"}` is a string.
- `{"boolean": true}` is a boolean.
- `{"list": [...]}` is a list of values.
- `{"map": {...}}` maps each name to a value.

So a reader can tell each value from its JSON alone, and no JSON reader rounds a decimal.
The check refuses a decimal that is not as short as possible, so equal decimals have the same string.

## Rules

`rules` maps the name of each rule to its model.
The model of a rule holds its `urn`, its `description`, its `intent`, its `check`, its `severity` and `deprecated`.
It also holds these fields:

- `appliesTo` lists the places where a contract can use the rule.
- `parameters` maps each parameter of the rule to its `type` and to `required`.
  The parameters are the properties of the input of its check, except the names that its places reserve.
- `failureMessage` and `fix` are lists of parts.
  A part is a string of text, or an object such as `{"parameter": "bound"}`.
  An emitter replaces each such object with the argument of its parameter.

## Operations

`operations` maps the name of each operation to its model.
The model of an operation holds its `urn`, its `description`, its `intent`, its `typeParameters`, its `input`, its `rules` and `deprecated`.
It also holds these fields:

- `outputs` lists the outputs in order.
  Each output has its `name`, its `rules`, its `when` and its `value`.
  An output with no value has no `value`.
- `body` is the tree of the body, or `none` when the core of the agent computes the operation.

The `when` of an output is `always`, `otherwise`, or the tree of its guard.

## Bodies

A body is a tree of nodes.
Each node has a `type`, the type that the check gave it.
The check gives a node its type by kind, so a path to a narrowed definition has the type of its kind.
Each node is one of these objects:

- `{"path": ["input", "lines"]}` reads the input or a bound name, and then each property in the order of the list.
- `{"literal": {"decimal": "0"}}` is a decimal, a string or a boolean.
- `{"value": ..., "definition": <type>}` is a literal value of a definition.
  A value written `none` is `{"list": []}` when the type of the node is a list, and `{"map": {}}` when it is a map.
- `{"let": "subtotal", "value": <node>, "in": <node>}` binds a name to a value for the node in `in`.
- `{"call": "<urn>", "with": {}}` calls an operation, with a node for each property of its input.
  A call to a generic operation also has `typeArguments`, with the type that the check inferred for each type parameter.
  For example, a call to `at-most` on two decimals has the `typeArguments` `{"t": {"kind": "decimal"}}`.
- `{"make": <type>, "properties": {}}` builds a value of an object definition from a node for each property.
- `{"apply": <node>, "with": {}}` calls the function that a node gives.
- `{"each": {"item": "line"}, "gives": <node>}` is a function, with the name that it binds to each value that it takes.

Because the check gives types by kind, a type in a body can also be one of these objects:

- `{"list": <type>}` is a list of values of the type.
- `{"map": <type>}` is a map of values of the type.
- `{"open": "any"}` is a type that the body does not set, with the kinds that it can take.

## Snapshots

The core contract has a golden snapshot of its model, in `products/urn-forge/snapshots/domain/core.ir.json`.
The contract-checking contract has one in `products/urn-forge/snapshots/domain/contract-checking.ir.json`.
The scenario-checking contract has one in `products/urn-forge/snapshots/domain/scenario-checking.ir.json`.
The contract of a tool has no snapshot in the product.

Each example contract in the root [`examples/`](https://github.com/heyshadowsmith/urn-forge-next/tree/main/examples) folder also has one, in `products/urn-forge/snapshots/examples/<name>.ir.json`, named by the file name of the contract.
Each snapshot locks all five sections, so a change to a part or a body shows in a pull request.
The build fails when the model is different from its snapshot.

After an intended change, write the snapshots again with this command:

```sh
node products/urn-forge/src/model/update-snapshots.ts
```

The command writes the snapshot of each of these models.
It also writes [`core.gen.ts`](domain-typescript.md#the-core-files), [`contract-checking.gen.ts`](domain-typescript.md#the-contract-checking-files) and [`scenario-checking.gen.ts`](domain-typescript.md#the-scenario-checking-files) again.
In the commit body, say why you made the change.
