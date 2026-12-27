# The model of a domain contract

URN Smith turns each checked domain contract into a model, the input that each emitter reads.

The model is plain JSON, so an emitter in any language can read it.

## When URN Smith builds a model

URN Smith builds a model only from a set with no errors.
A set with only warnings, such as a deprecated part, also gives a model.
Each file that you give gets its own model.
The check adds the core contract to each set, but you do not give it, so the core contract gets no model.

A model holds only the parts of its own contract.
It names each part of a different contract by its URN, and `uses` gives the version of that contract.
To get such a part, an emitter reads the model of the other contract.

## Sections

A model has the same sections as its contract.

- `contract` holds the URN, the `namespace`, the `domain`, the `version`, the `description` and the `intent` of the contract.
- `uses` maps the URN of each other contract to its version, and is `{}` when the contract uses none.
- `definitions` maps the name of each definition to its model.
- `rules` maps the name of each rule to its model.
- `operations` maps the name of each operation to its model.
- `lifecycles` maps the name of each lifecycle to its model.
  The model has this section only when the contract has a lifecycle.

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
- `properties` maps each property of an object to its `type` and to `required`, which is `true` when the `required-properties` rule of the object names it.
- `items` is the type of each item of an array, and `keys` and `values` are the types of a map.
- `variants` maps each variant of a union to its `type`.
- `tag` is `kind` in each union.
- `identifier` and `identifies` are as the contract writes them.
  The model has each of these fields only when the contract has it.

Each rule use is an object with the URN of its `rule` and its `arguments`.
An argument written `none` is `{"list": []}` when the type of its parameter is a list, and `{"map": {}}` when it is a map.
For a parameter that is a text, `none` is the text `{"string": "none"}`.
A narrowing keeps only its own rules.
Thus, an emitter first checks a value against the definition that the narrowing narrows.
The `required-properties` rule of an object stays in its `rules`, and also shows in the `required` of each property.

## Values

Each value names its kind:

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

The `when` of an output is `always`, `otherwise`, or an object with the URN of its condition, such as `{"operation": "urn:acme:billing:operation:is-overpaid"}`.

## Lifecycles

`lifecycles` maps the name of each [lifecycle](domain-contracts.md#lifecycles) to its model.
The model of a lifecycle holds its `urn`, its `description` and its `intent`.
It also holds these fields:

- `subject` is the URN of the definition whose values have the states.
- `stateProperty` is the property that holds the state.
- `states` lists each choice of that property.
- `initial` and `final` list states, and `final` is `[]` when the contract writes `none`.
- `transitions` lists the transitions in order, each with the URN of its `operation` and its `from` and `to` states.
