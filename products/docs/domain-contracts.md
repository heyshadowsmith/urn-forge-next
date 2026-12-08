# Domain Contracts

A domain contract describes one domain in a file named `<domain>.contract.yaml`.

For example, the `billing` domain lives in the file of that name.
URN Forge has a check of the file name, the five sections and the header so far.
The `validate` and `build` commands do not run this check yet.
They still read the capability domain contracts that [Getting started](getting-started.md) describes.

## Sections

The file holds five sections, each always present:

- `contract`: the header.
- `uses`: the parts of other contracts that this contract names.
- `definitions`: the values of the domain.
- `rules`: the rules that values and operations keep.
- `operations`: the requests that the domain answers.

The check refuses a missing section and a section that is not in this list.
It checks the shape of what each section holds.
It resolves the names in types, but it does not yet resolve the other names that one part uses to refer to another part.

## Style

A contract has one way to write each value.
Each map and each list is in block style, with one entry on each line.
An empty map or list is the word `none`, such as `uses: none`.
The rules of a map or a list still apply to `none`, so an object with `properties: none` breaks `min-entries`.

The check refuses flow style, such as `{bound: 0}` or `[object]`, under `urn:urn-forge:contract-language:rule:block-style`, and checks nothing else.

## Header

```yaml
contract:
  namespace: acme
  domain: billing
  version: 1.2.3
  description: The invoices of a customer
  intent: Bills each customer once for each order
  compatibility:
    callers: refuse-unknown
```

- `namespace` has 2 to 32 characters, and `domain` has at most 63.
- Each is in lowercase words joined by hyphens, and each word starts with a letter.
- `domain` is the `<domain>` part of the file name.
- `version` is `major.minor.patch`, with no suffix and no leading zero.
- `description` says what the domain is, and `intent` says why it exists, each in one line of text that is not blank.
- `compatibility` holds `callers`, which says what callers do with a property or an output that they do not know.
  `ignore-unknown` skips it, and `refuse-unknown` refuses it.

## Uses

The `uses` section lists the URN of each part of another contract that this contract names, each once.
A part is a definition, a rule or an operation, and its URN has the form `urn:<namespace>:<domain>:<definition|rule|operation>:<name>`.

```yaml
uses:
  - urn:urn-forge:core:operation:size
  - urn:urn-forge:standard:rule:minimum
```

A contract that names no other part writes `uses: none`.
The check does not yet resolve each URN to a part, or check that the contract names each part it lists.

## Definitions

The `definitions` section maps the name of each definition to the definition.
A definition name is a name that is not a kind and not one of `none`, `always`, `otherwise`, `function` and `any`.

```yaml
definitions:
  line:
    description: One line of an invoice
    intent: Bills one product once
    type: object
    type-parameters: none
    properties:
      label: string
      amount: decimal
    identifier: label
    rules: none
```

Each definition has `description`, `intent`, `type`, `type-parameters` and `rules`.

- `type` is a kind, or the name of a definition that this one narrows.
  The kinds are `boolean`, `decimal`, `string`, `object`, `array`, `map` and `union`.
- `type-parameters` maps the name of each type parameter to `any` or to a list of kinds.
  It is `none` when the definition has no type parameter.
- `rules` is the list of the rules that each value keeps.

Each kind has its structure, and no other kind has it:

- An `object` has `properties`, with at least one property, and may have an `identifier`.
- An `array` has `items`.
- A `map` has `keys` and `values`.
- A `union` has `variants`, with at least two variants, and may have a `tag`.

A contract writes a type in one of two forms:

- a name, such as `decimal` or `line`.
- a map of one entry for a generic definition with its type arguments, such as a list of decimals:

```yaml
type:
  list-of:
    t: decimal
```

A definition may also have `identifies`, the URN of another domain contract, and `deprecated`.

### Type names

The check resolves each name in a type.
A contract writes a type in these entries:

- the `type`, `items`, `keys`, `values`, `properties` and `variants` of a definition.
- the `input` and the output `value` of an operation.

Each name is one of these:

- a kind.
- a type parameter of the same definition or operation.
- a definition of this contract.
- the name at the end of a definition URN in `uses`.

When a name resolves to nothing, the check refuses it under `urn:urn-forge:contract-language:rule:known-type`.
It refuses the name of a used rule or a used operation under `urn:urn-forge:contract-language:rule:type-is-a-definition`.
`none` is a type only as the `value` of an output that holds nothing.

A generic definition of this contract takes one type argument for each of its type parameters, and no other.
A kind, a type parameter and a definition with no type parameter take no type argument.
The check refuses other arguments under `urn:urn-forge:contract-language:rule:type-arguments-match`.
It resolves the names in the arguments of a used definition.
It does not check those arguments against the type parameters of the used definition until contracts load each other.

A function type has two entries:

- `takes`: a map from the name of each input to the type of that input.
- `gives`: the type of the value that the function gives.


```yaml
run:
  function:
    takes:
      total: decimal
    gives: decimal
```

A type parameter cannot have the same name as a definition, a rule, an operation or a used part.
The check refuses this type parameter under `urn:urn-forge:contract-language:rule:one-meaning-per-name`.
The check resolves names only when the shape of the contract is right.
It does not yet resolve the types in a body.

## Rule uses

The `rules` of a definition list the rules that each value keeps.
Each rule use is a map of one entry: the name of the rule, and a map of its arguments by name.
When a rule has no argument, its map of arguments is `none`, as for `unique-items` here.

```yaml
rules:
  - minimum:
      bound: 0
  - scale:
      digits: 2
  - unique-items: none
```

An argument is a string, a number, `true` or `false`, a list of arguments or a map of arguments.

The check refuses two bounds on one side of one measure, such as `minimum` with `exclusive-minimum`, or two `max-length` uses.
The measures are the value, by `minimum`, `exclusive-minimum`, `maximum` and `exclusive-maximum`, and the counts of `min-length` and `max-length`, `min-items` and `max-items`, and `min-entries` and `max-entries`.
It also refuses a lower bound above the upper bound of the same measure.
When either bound is exclusive, the lower bound must be below the upper bound.
So the check refuses an `exclusive-minimum` with a `maximum` that has the same `bound`.
When a measure has both bounds, each needs its number, or the check refuses the pair.

The check does not yet resolve the rule that a use names, or check its arguments against that rule.

## Rules

The `rules` section maps the name of each rule to the rule.
A rule name is a name that is not a kind and not a reserved word, as a definition name is.

```yaml
rules:
  total-matches:
    description: The total is the sum of the lines
    intent: Keeps each invoice honest
    applies-to:
      - object
    check: total-check
    failure-message: Must total the lines
    fix: Add up the lines again
    severity: error
```

Each rule has every one of these fields, and may also have `deprecated`:

- `description` says what the rule is, and `intent` says why it exists.
- `applies-to` lists the places where a contract may use the rule: a kind, `operation` or `output`, each once.
- `check` names the operation that checks the rule.
- `failure-message` says what a broken rule means, and `fix` says what to change.
- `severity` is `error`, which fails a build, or `warning`, which fails only a strict check.

The check does not yet resolve the operation that `check` names, or the parameters that a message names.

## Operations

The `operations` section maps the name of each operation to the operation.
An operation name is a name that is not a kind and not a reserved word.

```yaml
operations:
  pay:
    description: Pays an invoice
    intent: Settles what a customer owes
    type-parameters: none
    input: payment
    outputs:
      - refused:
          value: none
          rules: none
          when:
            greater-than:
              left:
                path: input.amount
              right:
                path: input.owed
      - paid:
          value: receipt
          rules: none
          when: otherwise
    rules: none
    body: none
```

Each operation has `description`, `intent`, `type-parameters`, `input`, `outputs`, `rules` and `body`, and may have `deprecated`.

- `input` is the type of what the operation takes.
- `outputs` lists the answers of the operation in order, each as a map of one entry.
  The entry maps the name of the output to its `value`, its `rules` and its guard, `when`.
  The `value` of an output that holds nothing is `none`.
- `body` is `none` when the core of the agent computes the operation, or a body that URN Forge compiles.

The guards say which output the operation gives:

- A single output has the guard `always`.
- With two or more outputs, each output but the last has a body as its guard, and the last has `otherwise`.
  The operation gives the first output whose guard holds.

An operation with a body has exactly one output, named `result`, with the guard `always`.

A body is a YAML tree, written as a map of one entry, such as this sum of 1 and the total:

```yaml
body:
  add:
    left:
      decimal: 1
    right:
      path: input.total
```

The check reads its shape only: each map has names as keys, and each leaf is a string, a number, `true` or `false`.
It does not yet check that each call names an operation and gives its input.

## Numbers

A contract writes each number as a plain decimal, such as `0`, `42`, `-3` or `0.25`, and URN Forge reads every digit exactly.
A plain decimal is digits, with an optional minus sign and an optional fraction, in its shortest form.

The check refuses each of these forms:

- an exponent, such as `1e5`.
- a hexadecimal or octal number, such as `0x1F` or `0o17`.
- a plus sign, such as `+5`.
- a fraction with no digit before the point, such as `.5`.
- `.inf`, `-.inf` and `.nan`.
- leading zeros, such as `007`.
- minus zero, `-0`.
- trailing zeros after the point, such as `1.50`.

A number holds at most 100000 digits.
When a number breaks this rule, the check reports it under `urn:urn-forge:contract-language:rule:plain-decimal`, and checks nothing else.
A number in quotes, such as `'007'`, is a string.

## Problems

Each problem has the path of the value, the URN of what it breaks, and a message.

A broken rule names the rule, such as `urn:urn-forge:standard:rule:pattern` for a version like `1.2.3-beta`.
A missing section or field names `urn:urn-forge:standard:rule:required`.
A key that a definition does not list, or a value of the wrong kind, names the definition, such as `urn:urn-forge:contract-language:definition:contract-header`.

A version of `1.2` without quotes is a number in YAML, so it names `urn:urn-forge:contract-language:definition:version`.
A file with any other name names `urn:urn-forge:contract-language:rule:contract-file-name`.
A `domain` that differs from the file name names `urn:urn-forge:contract-language:rule:domain-matches-file`.
