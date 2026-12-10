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
