# Domain contracts

A domain contract describes one domain in a file named `<domain>.contract.yaml`.

For example, the `billing` domain lives in the file of that name.
The `check contract` command checks a set of domain contracts, as [The check contract command](#the-check-contract-command) describes.
The `generate code` command writes the TypeScript of a set of domain contracts, as [Generate the files](domain-typescript.md#generate-the-files) describes.

## Start a contract

The `generate contract-stub` command writes the first contract of a new domain.
It takes a folder and the URN of the new contract:

```sh
npx urn-smith generate contract-stub --out shop urn:acme:billing
```

This command writes the file `billing.contract.yaml` into the folder `shop`, and makes the folder when it does not exist.
The file is a small example, an order that gets paid, with comments that tell how a contract works.
Replace each part of it with a part of your domain, and remove what you do not need.

Each `description` and `intent` in the file is empty.
So `check contract` fails until you write each of them, and an example cannot pass as your own contract.

The command never changes a file that exists.
When the URN has a name that a contract cannot have, the command writes nothing, prints the problem and exits with 1:

```text
urn:My_Org:billing error: breaks urn:urn-smith:core:rule:matches-pattern
  Must be lowercase words joined by hyphens, such as my-org
  found: My_Org
```

## The check contract command

The `check contract` command takes files and folders, and checks every `<domain>.contract.yaml` file in each folder and its subfolders as one set:

```sh
npx urn-smith check contract shop
```

The first line of each problem gives the file, the line, the path and the severity.
Then it says that the item at the path breaks a rule, and gives the URN of that rule.
The second line gives the message of the rule.
The message says what must be true and what is not, and it never says what to do.
Then a line for each of these labels gives one more fact, when there is one:

- `found:` gives what the contract has at the path.
- `allowed:` gives the values that the place takes.
- `nearest:` gives the correct name or value that is nearest to what the contract has.
- `fix:` gives a command to run or a word to write, only when no other change is possible.
- `also:` gives one more place with the same problem.

The command prints a problem that occurs at many places one time, with an `also:` line for each other place:

```text
billing.contract.yaml:7#/definitions/code/intent error: breaks urn:urn-smith:core:rule:required-properties
  Must have intent, because a definition needs it
  also: billing.contract.yaml:11#/definitions/status/intent
  also: billing.contract.yaml:18#/definitions/money/intent
```

Two problems are the same when all their lines but the place are equal.
The count of the places does not change the exit code.

When a name is almost the name of a part that exists, the `nearest:` line gives that part:

```text
billing.contract.yaml:13#/definitions/line/type error: breaks urn:urn-smith:contract-checking:rule:known-part
  Must be a type that exists
  found: urn:acme:catalog:definition:sku-cod
  nearest: urn:acme:catalog:definition:sku-code
```

The nearest name is not always the correct one, so read the contract before you use it.

When a part is not there, the message says why the place needs it:

```text
billing.contract.yaml:16#/definitions/notes error: breaks urn:urn-smith:contract-checking:rule:structure-of-an-array
  Must have items, because its type is array
```

One mistake gives one problem where it can.
For example, a field with a misspelled name does not also give a problem for the missing field.

A path that it cannot read breaks the rule `urn:urn-smith:contract-checking:rule:readable-path`.
For that problem, the last line starts with `  cause:` and gives the error of the read:

```text
nope.contract.yaml# error: breaks urn:urn-smith:contract-checking:rule:readable-path
  Must be a file or folder that can be read
  cause: ENOENT: no such file or directory, stat 'nope.contract.yaml'
```

A folder with no file named `<domain>.contract.yaml` breaks the rule `urn:urn-smith:contract-checking:rule:contract-in-folder`.
[The command that starts a contract](#start-a-contract) writes such a file.
When a folder also holds a contract in a YAML file with another name, such as `<domain>.yaml`, the command warns about that file.
The warning is under `urn:urn-smith:contract-checking:rule:contract-file-name`, and its message gives the correct name.
Each other command reads a folder in the same way.

When a contract has an error, each other command that reads it stops.
It names the contract under the rule `urn:urn-smith:scenario-checking:rule:earlier-command-passes`, with a `fix:` line that has the `check contract` command to run.
The `verify` command prints the problems of the contract in place of that line, because `check contract` is its first command.

The `check contract` command exits with 1 when a problem is an error, or when a problem is a warning and `--strict` comes first.
It exits with 2 when it gets no path, or when an option is unknown or not in its place.
It then prints what is wrong and the command to write.
Otherwise it exits with 0.

A word that starts with `--` is never a file or a folder.
To give a file with such a name, write `./` before it, such as `./--name`.
Write `--help` alone to print the page that has all that you need to start.
Write it after a word such as `check` to print one sentence for each of those commands.
Write it after a full command, such as `check contract`, to print the page of that command.
Each form exits with 0.

Write `--version` alone to print the version of URN Smith.

### Colors

On a terminal, the command shows its output in color.
The file and the path of a problem are dim.
The severity is bold, red for `error` and yellow for `warning`.
Each colon of a URN is green, except in the path of a problem.
The `found:`, `allowed:`, `nearest:`, `fix:`, `cause:`, `decided by:`, `uses:`, `change:` and `reason:` labels are bold.
The command uses the 16 colors of the terminal, so its output is clear on a light or a dark terminal.

When the command prints to a pipe or a file, it prints plain text without color.
It also prints plain text when the `NO_COLOR` environment variable holds a value that is not empty:

```sh
NO_COLOR=1 npx urn-smith check contract shop
```

The `check contract` command reads no feature file and no code.
[The commands of a domain](feature-files.md#the-commands-of-a-domain) grade them.

## Sections

The file holds these five sections, each always present:

- `contract`: the header.
- `uses`: the version of each other contract whose parts this contract names.
- `definitions`: the values of the domain.
- `rules`: the rules that values and operations keep.
- `operations`: the requests that the domain answers.

A file may also have a sixth section, [`lifecycles`](#lifecycles): the states of a value, and the operations that change them.

The check refuses a missing section of the five, and a section with any other name.
It checks the shape of what each section holds.
It resolves each reference in a type, in a rule use, in the `check` of a rule, in a guard and in a lifecycle.

## Style

A contract has one way to write each value.
Each map and each list is in block style, with one entry on each line.
An empty map or list is the word `none`, such as `uses: none`.
A contract writes `none` only in these places:

- each of the `uses`, `definitions`, `rules`, `operations` and `lifecycles` sections.
- the `final` of a lifecycle.
- the `type-parameters` of a definition or an operation.
- the `rules` of a definition, an operation or an output.
- the arguments of a rule use, and each argument whose parameter is a list or a map.
- the `value` of an output that holds nothing.

In each other place, the check refuses `none`, so an object definition with `properties: none` gives `urn:urn-smith:core:rule:value-fits-type`.
In one of these places, a word other than `none`, such as `uses: nothing`, breaks `urn:urn-smith:core:rule:value-fits-type`.

The check refuses flow style, such as `{bound: 0}` or `[object]`, under `urn:urn-smith:contract-checking:rule:block-style`.
It still checks the rest of the file, so the other problems show in the same run.
When the same place has a second problem, only one of the two shows.

Each key is text, and a number as a key is read as its text.
The check refuses a map or a list as a key under `urn:urn-smith:core:rule:value-fits-type`, and checks nothing else.

## Header

```yaml
contract:
  namespace: acme
  domain: billing
  version: 1.2.3
  description: The invoices of a customer
  intent: Bills each customer once for each order
```

- `namespace` has 2 to 32 characters, and `domain` has at most 63.
- Each is in lowercase words joined by hyphens, and each word starts with a letter.
  For a name with another form, such as `my_pair`, the message gives `my-pair`.
- `namespace` and `domain` do not hold `constructor` or `prototype`, as [Words of JavaScript objects](#words-of-javascript-objects) tells.
- `domain` is the `<domain>` part of the file name, and is not a name that [Generated names](#generated-names) refuses.
- `version` is `major.minor.patch`, with no suffix and no leading zero.
- `description` says what the domain is, and `intent` says why it exists, each in one line of text that is not blank.
- The header has no other field, so a `compatibility` field in the header names `urn:urn-smith:core:rule:known-key`.

## References

A contract names each part by its full URN, and this includes its own parts.
So the file alone says what each name means.
A part URN has the form `urn:<namespace>:<domain>:<definition|rule|operation>:<name>`.
For example, the `line` definition of the `billing` domain of `acme` is `urn:acme:billing:definition:line`.

Only these names are bare words:

- a kind, such as `decimal`.
- a type parameter, such as `t`, inside the definition or operation that declares it.

Each reference must name a part of the correct section:

- a type names a definition.
- a rule use names a rule.
- the `check` of a rule names an operation.

The check refuses a URN of another section under `urn:urn-smith:contract-checking:rule:right-section`.
When a URN of this contract names a part that the contract does not hold, the check refuses it under `urn:urn-smith:contract-checking:rule:known-part`.
Under the same rule, the check refuses a bare word that is not a kind or a type parameter of its part.
Parts in different sections can share a name, because their URNs differ by section.

## Uses

The `uses` section is a map.
Each key is the URN of another contract whose parts this contract names.
Its value is the exact version of that contract.
A contract lists the core contract as it lists each other contract.

```yaml
uses:
  urn:acme:catalog: 2.1.0
  urn:urn-smith:core: 0.1.0
```

When a contract names no part of another contract, it writes `uses: none`.
The check refuses these problems:

- a part URN of another contract that is not in `uses`, under `urn:urn-smith:contract-checking:rule:listed-contract`.
- an entry for a contract that no URN in the file names, or for this contract, under `urn:urn-smith:contract-checking:rule:named-contract`.

The check loads each contract in `uses` from the set of contract files that it checks.
[A set of contracts](#a-set-of-contracts) gives more information.

## A set of contracts

The input of the check is a set of contract files.
The check finds each contract by the URN of its header.
The URN of a contract is `urn:<namespace>:<domain>`, such as `urn:acme:catalog`.
The check examines each file of the set, and gives one list of problems for each file.

The check refuses these problems:

- a contract in `uses` that is not in the set, under `urn:urn-smith:contract-checking:rule:loaded-contract`.
- a contract in `uses` whose version in the set is not the pinned version, under `urn:urn-smith:contract-checking:rule:pinned-version`.
- a second file with the URN of a contract, at `/contract` of that file, under `urn:urn-smith:contract-checking:rule:one-file-per-contract`.
- a second contract with the domain of a different contract of the set, at `/contract/domain`, under `urn:urn-smith:contract-checking:rule:unique-domain`.
  Two such contracts write their files to the same names, also when their namespaces are different, so rename one of the domains.
- a domain named like a file that URN Smith ships, `core`, `case-folding` or `time-zone-data`, at `/contract/domain`, under `urn:urn-smith:contract-checking:rule:free-domain-name`.
- an entry in `uses` that starts a chain of `uses` through other contracts to this contract, under `urn:urn-smith:contract-checking:rule:acyclic-uses`.

The check reports each problem in `uses` at the entry, such as `/uses/urn:acme:catalog`.
The check reports a cycle in each contract of that cycle.

When a contract in `uses` has the pinned version and the right shape, the check resolves each URN that names one of its parts.
When a URN names a part that the contract does not hold, the check refuses it under `urn:urn-smith:contract-checking:rule:known-part`.
The check refuses a URN of an incorrect section under `urn:urn-smith:contract-checking:rule:right-section`.
The type arguments of a generic definition from a contract in `uses` must name each of its type parameters one time.

When a contract in `uses` does not have the right shape, the check reports its problems in its own file.
The check does not resolve the URNs that name its parts.
Thus, the check reports no problems for these URNs in the contract that uses it.

The check of one file is the check of a set of one file.
Thus, each contract in the `uses` of that file is not in the set, except the core contract.
The check refuses each of these contracts under `urn:urn-smith:contract-checking:rule:loaded-contract`.
Each set also holds the core contract that URN Smith ships.
Refer to [The core contract](#the-core-contract).

## The core contract

URN Smith ships the core contract, `urn:urn-smith:core`, at version 0.1.0.
It holds the standard rules, the operations that check them, and the definitions that these operations use.
It also holds the operations that an implementation cannot write in the [pure subset](feature-files.md#a-pure-implementation), such as `sha256`, `case-fold` and the [zone operations](domain-typescript.md#pinned-data).
Each standard rule has an operation that checks it, such as `urn:urn-smith:core:operation:at-least-bound-check` for `urn:urn-smith:core:rule:at-least-bound`.
The standard rules are these:

- `one-of-choices`
- `at-least-bound`
- `more-than-bound`
- `at-most-bound`
- `less-than-bound`
- `at-most-fraction-digits`
- `multiple-of-factor`
- `at-least-characters`
- `at-most-characters`
- `matches-pattern`
- `standard-format`
- `at-least-items`
- `at-most-items`
- `distinct-items`
- `at-least-entries`
- `at-most-entries`
- `required-properties`

Each set that the check gets holds the core contract.
Thus, a contract can name the parts of the core contract with no other file in the set.
A contract that names a part of the core contract pins its version in `uses`:

```yaml
uses:
  urn:urn-smith:core: 0.1.0
```

When a given file of a set is also `urn:urn-smith:core`, the check refuses it under `urn:urn-smith:contract-checking:rule:one-file-per-contract`.
So the core contract means the same thing in each set.

## Generated names

Two parts of one contract cannot give the same [name in the generated file](domain-typescript.md#names).
For example, an operation `tally` with two outputs gives the function `tallyOutputName`, which an operation `tally-output-name` also gives.
The check refuses the operation `tally-output-name` under `urn:urn-smith:contract-checking:rule:free-generated-name`.
The problem is at the operation `tally-output-name`, and its message names the operation `tally`.
A type and a function can have the same name, because TypeScript keeps types and values apart.

A type parameter cannot give the name of a type in the file.
For example, a contract with a definition `line` gives the type `Line`, so none of its type parameters can have the name `line`.
This also applies to a [second name](domain-typescript.md#names) that is a type, such as `LineFields` or `UncheckedLine`.
In TypeScript, the type parameter would hide the type.

A generated file imports each contract in `uses` under the name of its domain.
So an operation, a generic definition or a rule cannot give that name either.
For example, a contract that uses the domain `money` cannot have an operation `money`.

Under this rule, the check also refuses these names for a domain, an operation or a type parameter:

- each reserved word of JavaScript, such as `class` or `delete`, and `arguments` and `eval`.
- the type operators `infer`, `keyof`, `readonly` and `unique` of TypeScript.
- `core`, `implementation`, `input`, `rt` and `v`, which generated files already use.
- `then`, because JavaScript reads a file with a function `then` as a promise, so `import()` cannot load the generated file.

A domain `core` breaks another rule, `free-domain-name`, as [A set of contracts](#a-set-of-contracts) tells.

A definition or a rule can have one of these names.
A property or an output can have each of them.

## Words of JavaScript objects

Each JavaScript object has the properties `constructor` and `__proto__`, and a function can also have `prototype`.
[The pure subset](feature-files.md#a-pure-implementation) refuses each text in an implementation that holds one of these words.
The check refuses these words, and each longer text that holds one, such as `prototype-lab`, in these places:

- the name of a namespace, a domain or an operation, because an implementation fails with the URN of its operation.
- the name of a property, a variant or an output.
- a choice of `one-of-choices`, because an implementation can give each choice.

Each problem is under `urn:urn-smith:contract-checking:rule:free-key`.
A name that holds `__proto__` also breaks `urn:urn-smith:core:rule:matches-pattern`, because a name has no `_`.

A definition and a rule can have a longer name that holds `constructor` or `prototype`, such as `prototype-box`.
But a definition or a rule with the exact name `constructor` or `prototype` breaks `urn:urn-smith:core:rule:value-fits-type`.
[Each map](domain-typescript.md#parse-a-value) refuses these keys.

## The contract-checking contract

URN Smith describes the contract language itself in a domain contract, `urn:urn-smith:contract-checking`, at version 0.1.0.
It declares each definition of a contract file, such as `domain-contract`, `definition` and `rule-use`, and each rule that a contract file must follow.
The check reads the shape of each file with the parse of the `domain-contract` definition.
So a problem of shape is a problem of [parse](domain-typescript.md#parse-a-value), such as `urn:urn-smith:core:rule:value-fits-type` or `urn:urn-smith:core:rule:required-properties`.

The rules of this contract are of three sorts:

- A value rule checks one value of a file, and the parse of that value runs its check.
  The value rules are `bounds-in-order`, `free-key`, [`guards-in-order`](#operations), `not-reserved`, `one-bound-per-side`, `one-entry`, `structure-of-a-map`, `structure-of-a-union`, `structure-of-an-array` and `structure-of-an-object`.
- A set rule, such as `known-part` or `acyclic-parts`, needs the whole set of files.
  [The implementation](domain-typescript.md#the-contract-checking-files) of its check runs the check of the whole set.
- The read rules check each path that the command gets, before the command adds a file to the set.
  They are `readable-path` and `contract-in-folder`.
  The check of `readable-path` gets the path and the error of the read, and holds when the error is empty, as [The check contract command](#the-check-contract-command) shows.

The URN of each rule starts with `urn:urn-smith:contract-checking:rule:`.
Unlike the core contract, a set does not hold this contract.

## The scenario-checking contract

The scenarios of a domain have their own domain contract, `urn:urn-smith:scenario-checking`, at version 0.1.0.
It declares each definition of a parsed feature file, such as `feature`, `scenario` and `when-step`.
It also declares each rule that a scenario or an implementation can break.
[Feature files](feature-files.md) tells how scenarios grade an implementation, and what each problem means.

The rules of this contract are of four sorts:

- A scenario rule checks one scenario of a feature file.
  The scenario rules are `scenario-shape`, `filled-input` and `filled-scenario`.
  The parse of the `feature` definition runs them on each scenario.
- A feature rule checks all the feature files of a domain, and needs no run.
  The feature rules are `known-step`, `plain-number`, `covered-condition`, `covered-output`, `covered-transition`, `covered-state`, `covered-bound` and `covered-rule`.
  The input of its check has the lines of each feature file, and what the scenarios need from the contract, such as its operations and rules.
- The waiver rule `well-formed-waiver` checks the text of the [waivers](feature-files.md#waivers) file.
- A folder rule, such as `generated-files-load`, `enough-generated-inputs`, `inputs-in-time`, `killed-mutant` or `kept-promise`, needs the files of a domain folder or a run of the implementation.
  Each has `applies-to: none` and `check: none`, because no operation can run an implementation or read Git.
  [The commands of a domain](feature-files.md#the-commands-of-a-domain) find these problems.

Three more operations give what these checks read:

- `feature-in-text` gives the feature that a file holds.
- `problems-of-features` gives each problem that the feature files have without a run, with its message and its facts.
- `waivers-in-file` gives the waivers of a file, and the line of each entry with the wrong form.

The `check scenarios`, `check coverage` and `check waivers` commands read the files and find their problems with the same functions.
The URN of each rule starts with `urn:urn-smith:scenario-checking:rule:`.
Like the contract-checking contract, a set does not hold this contract.

## The command-line contract

The commands have their own domain contract, `urn:urn-smith:command-line`, at version 0.2.0.
It promises five things to each person, script and agent that runs the commands:

- `read-command` tells which words, options and paths each command takes, which commands the help tells about, and what is wrong in a command line.
- `is-command`, `asks-for-help` and `asks-for-version` tell when a command line is a command, and when it asks for help or for the version.
- `needs-earlier-command` and `next-command` tell if a command must wait for an earlier one, and which command comes next.
- `exit-code` tells which number a command ends with, and what `--strict` changes.
- `problem-lines` tells how a printed problem looks.

The contract does not tell how the commands work, as [decision 0105](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/decisions/0105-promise-the-commands-in-a-contract.md) says.
[Decision 0109](https://github.com/heyshadowsmith/urn-smith/blob/main/products/urn-smith/decisions/0109-give-each-command-one-job.md) tells why each command has one job.
A set does not hold this contract.

## Definitions

The `definitions` section maps the name of each definition to the definition.
A definition name is a name that is not a kind and not one of `none`, `always`, `otherwise` and `any`.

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
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - label
            - amount
```

Each definition has `description`, `intent`, `type`, `type-parameters` and `rules`.

- `type` is a kind, or the URN of a definition that this one narrows.
  The kinds are `boolean`, `decimal`, `string`, `object`, `array`, `map` and `union`.
  A definition that narrows another keeps its structure, so it cannot add a property, an item type or a variant.
- `type-parameters` maps the name of each type parameter to `any` or to a list of kinds.
  It is `none` when the definition has no type parameter.
  The check refuses some names of a type parameter, as [Generated names](#generated-names) tells.
- `rules` is the list of the rules that each value keeps.

Each kind has its structure, and no other kind has it:

- An `object` has `properties`, with at least one property, and may have an `identifier`.
- An `array` has `items`.
- A `map` has `keys` and `values`, and its [keys are strings](#map-keys).
- A `union` has `variants`, with at least two variants, and [each variant is an object](#unions).

A contract writes a type in one of two forms:

- a kind, a type parameter or the URN of a definition, such as `decimal` or `urn:acme:billing:definition:line`.
- a map of one entry for a generic definition with its type arguments, such as a list of decimals:

```yaml
type:
  urn:urn-smith:core:definition:list-of:
    t: decimal
```

A definition may also have `identifies`, the URN of another domain contract, and `deprecated`.

### Type arguments

A generic definition takes one type argument for each of its type parameters, and no other.
This rule also applies to a definition of a contract in `uses`, after the check loads that contract.
A kind, a type parameter and a definition with no type parameter take no type argument.
When a type parameter lists its kinds, such as `string`, its type argument has one of these kinds.
The check refuses other arguments under `urn:urn-smith:contract-checking:rule:type-arguments-match`.

The check resolves references only when the shape of the contract is right.

### Map keys

The `keys` of a map are `string`, or the URN of a definition that narrows a string.
The check refuses other keys, such as `decimal`, `boolean` or a type parameter, under `urn:urn-smith:contract-checking:rule:string-keys`.
A key of a JSON object is always a text, so `"1"` and `"1.0"` are two keys, although they are one decimal.
To map from numbers, write each number as a string, and use a definition with `matches-pattern` when each number must have one form.

### Identifiers

An object may name one property as its `identifier`, the value that tells its records apart.
The identifier is a required property whose kind is `string` or `decimal`.
The check refuses another identifier under `urn:urn-smith:contract-checking:rule:identifier-property`.

A definition may say that its value identifies a record of a contract, such as `identifies: urn:acme:customers`.
That contract is in `uses`, or it is this contract, and it has a definition with an identifier.
The check refuses another contract under `urn:urn-smith:contract-checking:rule:identified-contract`.

### Unions

A union writes the name of its variant in the property `kind`, which is the tag of the union.
The contract does not name the tag, because each union has the same one.

```yaml
entry:
  description: An amount or a note
  intent: Holds each line of the ledger
  type: union
  type-parameters: none
  variants:
    amount: urn:acme:ledger:definition:amount-entry
    note: urn:acme:ledger:definition:note-entry
  rules: none
```

When `amount-entry` has the property `value`, an amount of 5 is `{ "kind": "amount", "value": "5" }` in JSON.
A decimal and a string look the same in JSON, so only the tag tells an amount from a note.

Each variant is an object definition with no property `kind`.
A type parameter cannot be a variant, because its type can have the property `kind`.
To have a string, a decimal, a list, a map or another union as a variant, put it in a property of an object.
The check refuses another variant under `urn:urn-smith:contract-checking:rule:tagged-variants`.

The name of a variant is a part of the saved data.
Thus, after you give a variant a new name, the parse refuses the data that has the old name.

The contract-checking contract has the same unions, although a person writes `none` or the name of a type with no tag.
`check contract` reads the YAML of a contract into tagged values first, so `none` becomes an empty map or list, and `type: string` becomes `{ "kind": "named", "name": "string" }`.
The path of each problem is still the place in the YAML that the author wrote.

## Rule uses

The `rules` of a definition list the rules that each value keeps.
Each rule use is a map of one entry: the URN of the rule, and a map of its arguments by name.
When a rule has no argument, its map of arguments is `none`, as for the standard `distinct-items` rule here.

```yaml
rules:
  - urn:urn-smith:core:rule:at-least-bound:
      bound: 0
  - urn:urn-smith:core:rule:at-most-fraction-digits:
      digits: 2
  - urn:urn-smith:core:rule:distinct-items: none
```

An argument is a string, a number, `true` or `false`, a list of arguments or a map of arguments.

The check refuses two standard bounds on one side of one measure, such as `at-least-bound` with `more-than-bound`, or two `at-most-characters` uses.
The measures are these:

- the value, by `at-least-bound`, `more-than-bound`, `at-most-bound` and `less-than-bound`.
- the count of characters, by `at-least-characters` and `at-most-characters`.
- the count of items, by `at-least-items` and `at-most-items`.
- the count of entries, by `at-least-entries` and `at-most-entries`.

The check also refuses a lower bound above the upper bound of the same measure.
When the pair uses `more-than-bound` or `less-than-bound`, the lower bound must be below the upper bound.
So the check refuses a `more-than-bound` with an `at-most-bound` that has the same `bound`.
When a measure has both bounds, each needs its number, or the check refuses the pair.

### Rules that no value can keep

The standard rules of a definition can refuse each value together, such as `standard-format` of `uuid` with `at-most-characters` of 16.
The check refuses such a definition under `urn:urn-smith:contract-checking:rule:satisfiable-definition`, and the message names the rules:

```text
lab.contract.yaml:15#/definitions/id/rules error: breaks urn:urn-smith:contract-checking:rule:satisfiable-definition
  Must have a value, but standard-format uuid and at-most-characters 16 refuse each one
```

The check reads the rules of the definition and of each definition that it narrows, and refuses these cases:

- a lower bound above an upper bound, or no number between them with the digits or the factor that the rules ask for.
- a length that a text of the `standard-format` cannot have.
- a `one-of-choices` in which each choice breaks another standard rule.
- more `distinct-items`, or more entries of a map, than their type has values.

The check reports only what these rules prove.
It does not run the rules of a contract, and does not compare a pattern with a length.
So a definition that passes can still have no value.
When `generate scenario-stubs` finds no input for a [scenario stub](feature-files.md#scenario-stubs), the stub says so.

The `required-properties` of an object name only properties that the object has.

### Required properties

A property of an object is optional until the rule `required-properties` names it.
Each object states which properties it always has:

```yaml
rules:
  - urn:urn-smith:core:rule:required-properties:
      properties:
        - name
        - owner
```

An object whose properties can all be missing says so with `properties: none`.
An object without this rule gets a warning under `urn:urn-smith:contract-checking:rule:stated-required-properties`.
A definition that narrows an object needs no such rule, because the object has it.
The check refuses another name under `urn:urn-smith:contract-checking:rule:known-property`.

### Parameters

The parameters of a rule are the properties of the input of its check, except the names that its place reserves:

- on a definition, `value`, the value that the rule checks.
- on an output, `input` and `output`.
- on an operation, `input`.

For example, the input of `urn:urn-smith:core:operation:at-least-bound-check` has `value` and `bound`, so a use of `at-least-bound` gives `bound`.
A rule use gives each required parameter of the rule, and no other name.
Each argument is a literal of the type of its parameter.
When the check has a type parameter, the type of the place sets it, so `one-of-choices` on a string takes a list of strings.

Each argument also keeps the standard rules of the type of its parameter, and so does each item, key, value and property inside it.
For example, a `count` is a whole number of 0 or more, and a `factor` is more than 0.
The check refuses other arguments under `urn:urn-smith:contract-checking:rule:rule-arguments`.
It does not run the rules of a contract on an argument, and does not look inside a union.

A contract uses a rule only at a place that the `applies-to` of the rule lists.
On a definition, the place is the kind of the definition, after each narrowing.
The reserved inputs of the check must also take the values of the place, so the input of the check is always an object.
The check refuses another place under `urn:urn-smith:contract-checking:rule:listed-place`.

### Patterns

A pattern is an I-Regexp ([RFC 9485](https://www.rfc-editor.org/rfc/rfc9485)), a small form of regular expression that has the same meaning in each language.
It always matches the whole text, so it has no anchors.
A `^` at the start or a `$` at the end is an error, because it can only be an anchor from another language.
To start with a real `^`, write `\^`, and to end with a real `$`, write `[$]`.
At each other place, `^` and `$` are plain characters, except for a `^` at the start of a class.
A dot matches each character that is not a line break.

These parts of a JavaScript regular expression are not in the standard:

| JavaScript | I-Regexp |
| --- | --- |
| `^[a-z]+$` | `[a-z]+` |
| `\d` | `[0-9]` |
| `\w` | `[A-Za-z0-9_]` |
| `\s` | `[ \t\n\r]`, or `[\p{Z}\t\n\r]` for each Unicode space |
| `\$` | `[$]` |
| `(?:ab)` | `(ab)` |
| `a+?` and `(?=a)` | none |

A pattern has at most 2000 steps.
Each character and each class is a step, and a repeat adds its steps one time for each count.
For example, `[a-z]{2000}` has 2000 steps, and so does `[a-z]{0,1000}`, because an optional part is one step more.
An alternation such as `a|b` is also one step more, with two steps more for each of its branches.
To limit the length of a long text, use `at-most-characters`.

The check refuses other patterns under `urn:urn-smith:contract-checking:rule:i-regexp-pattern`.
The `nearest:` line gives the pattern in a correct form, when there is one.
This is true for each parameter of a rule whose type is `urn:urn-smith:core:definition:regex`.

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
    check: urn:acme:billing:operation:total-check
    failure-message: Must total the lines
    severity: error
```

Each rule has every one of these fields, and may also have `deprecated`:

- `description` says what the rule is, and `intent` says why it exists.
- `applies-to` lists the places where a contract may use the rule: a kind, `operation` or `output`, each once.
- `check` is the URN of the operation that checks the rule.
  Its only output is a boolean, or the check refuses the rule under `urn:urn-smith:contract-checking:rule:rule-check-gives-boolean`.
- `failure-message` says what a broken rule means.
  Write what must be true, and not what to do, because only the reader of the message can know which change is correct.
- `severity` is `error` or `warning`.
  With `error`, the parse refuses the value.
  With `warning`, the parse keeps the value and lists the problem in its `warnings`, and no command fails.

Each `{name}` in `failure-message` names a parameter of the rule, such as `{bound}` for `at-least-bound`.
The reserved names of each place that `applies-to` lists are not parameters, so a message cannot name `{value}`.
The check refuses another name under `urn:urn-smith:contract-checking:rule:message-parameters`.

The core contract holds two rules, `value-fits-type` and `known-key`, that no operation checks.
The parse of each type refuses a value that breaks one of them.
Each has `applies-to: none` and `check: none`, so no contract can use it.
A problem of shape names one of them, such as `urn:urn-smith:core:rule:value-fits-type`.
[The scenario-checking contract](#the-scenario-checking-contract) holds rules of this form too, because the commands enforce them.
In each other contract, the check refuses `none` in `applies-to` or `check` under `urn:urn-smith:contract-checking:rule:parse-rule-in-core`.

## Operations

The `operations` section maps the name of each operation to the operation.
Like a definition name, an operation name is a name that is not a kind and not a reserved word.
The check also refuses the names that [Generated names](#generated-names) lists.

```yaml
operations:
  pay:
    description: Pays an invoice
    intent: Settles what a customer owes
    type-parameters: none
    input: urn:acme:billing:definition:payment
    outputs:
      - refused:
          value: none
          rules: none
          when: urn:acme:billing:operation:is-overpaid
      - paid:
          value: urn:acme:billing:definition:receipt
          rules: none
          when: otherwise
    rules: none
  is-overpaid:
    description: True when the amount is more than what the customer owes
    intent: Tells a caller why pay refuses a payment
    type-parameters: none
    input: urn:acme:billing:definition:payment
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
```

Each operation has `description`, `intent`, `type-parameters`, `input`, `outputs` and `rules`, and may have `deprecated`.

- `input` is the type of what the operation takes.
- `outputs` lists the answers of the operation in order, each as a map of one entry.
  The entry maps the name of the output to its `value`, its `rules` and its guard, `when`.
  The `value` of an output that holds nothing is `none`, and `none` is a type nowhere else.

A contract holds no implementation, so an operation never says how to get its answer.
[The implementation](domain-typescript.md#the-implementation) that the agent writes does that, and [the scenarios](feature-files.md) grade it.
The check refuses a `body` on an operation under `urn:urn-smith:core:rule:known-key`.

The guards say which output the operation gives:

- A single output has the guard `always`.
- With two or more outputs, the guard of each output but the last is the URN of an operation, and the last has `otherwise`.
  The operation gives the first output whose guard holds.

These rules make exactly one output apply to each input.
When the guards of an operation break these rules, the check reports the error `urn:urn-smith:contract-checking:rule:guards-in-order`.

An operation that a guard names is a condition, such as `is-overpaid`.
Its guard holds when the condition gives `true`.
A condition takes the same input as the operation of the output, and its only output is a boolean.
When the operation has type parameters, the condition must accept each type that they can have.
The check refuses each other operation under `urn:urn-smith:contract-checking:rule:condition-fits-operation`.

A guard cannot hold logic, and the check refuses a guard that holds a map or a list under `urn:urn-smith:core:rule:value-fits-type`.
Write the logic in the condition, and give each condition [a scenario for each answer](feature-files.md#coverage).

## Lifecycles

The `lifecycles` section maps the name of each lifecycle to the lifecycle.
A lifecycle tells which states a value can have, and which operations lead from one state to another.
Leave out the section when no value of the domain has states.

This lifecycle tells that nothing leaves the state `paid`:

```yaml
lifecycles:
  order:
    description: The states of an order
    intent: Shows each way that an order can change
    subject: urn:acme:shop:definition:order
    state-property: status
    initial:
      - open
    final:
      - paid
    transitions:
      - urn:acme:shop:operation:pay:
          from:
            - open
          to:
            - paid
```

Each lifecycle has these fields:

- `description` and `intent` are as in each other part.
- `subject` is the URN of the object definition whose values have the states.
- `state-property` is the required property of the subject that holds the state.
  Its type is a string with the rule `one-of-choices`, and those choices are the states.
- `initial` lists the states that a new value can have.
- `final` lists the states that no transition leaves, and is `none` when there is no such state.
- `transitions` lists the operations that change the state, each with the states that it can start `from` and can lead `to`.

An entry with more than one state in `from` and in `to` permits each pair of them.
When only some pairs are correct, give the operation one entry for each `from` state.

The operation of a transition takes the subject and gives it back.
Its input is the subject, or an object with exactly one property of that type, which must be required.
The subject is the value of one or more of its outputs.
An operation that gives the subject back but does not take it makes a new value, so it has no transition.

The check refuses a lifecycle that breaks one of these rules, each under `urn:urn-smith:contract-checking:rule:`:

- `state-property-with-choices`: the state property is required, and its type has the rule `one-of-choices`.
- `known-state`: each state is one of those choices.
- `reachable-state`: transitions lead from an initial state to each choice.
- `no-transition-from-final`: no transition leaves a final state.
- `path-to-final-state`: transitions lead from each state to a final state.
  When `final` is `none`, a transition to another state leaves each state.
- `subject-in-and-out`: the operation of each transition takes the subject and gives it back.
- `one-entry-per-from-state`: no operation has two entries with the same `from` state.
- `operation-in-transitions`: each operation that takes the subject and gives it back is in the transitions.

When a definition or an operation has a problem, the check reports that problem first, and the problems of these rules after you fix it.

The generated functions refuse each change that the lifecycle does not list, as [The states of an output](domain-typescript.md#the-states-of-an-output) tells.
The [scenario stub](feature-files.md#scenario-stubs) of each operation in `transitions` has a scenario for each of its `from` states.
`check coverage` asks for [these scenarios, and for one that gives each listed state](feature-files.md#coverage), and `test inputs` tries the operation from [every state](feature-files.md#the-property-run).

## Cycles and finite values

No part reaches itself through other parts:

- an operation that its guards name, through a chain of operations.
- a definition that narrows itself, through a chain of narrowings.
- a rule that its own check needs, through the check, the conditions of the check, and the rules of those operations and their outputs.

The check follows each chain into the other contracts of the set.
It reports each part of this contract on a cycle under `urn:urn-smith:contract-checking:rule:acyclic-parts`.
A check reads its input as it is given, so the rules of the input of a check are not part of a chain.

A definition can name itself, when it has a finite value.
A list, a map, an optional property or another variant of a union ends a chain back to the definition.
So a tree whose node has a list of child nodes has a finite value.
A node whose required `next` property is a node has no finite value.
The check refuses such a definition under `urn:urn-smith:contract-checking:rule:finite-definition`.

A definition cannot reach itself through a definition with a type parameter that narrows another one or is a union.
TypeScript cannot compile the type of such a definition.
The check refuses it under `urn:urn-smith:contract-checking:rule:no-cycle-through-generic`.
For example, a `node` is a union with the variant `named-box` of `node`, and `named-box` narrows `box`:

```yaml
branch:
  urn:acme:tree:definition:named-box:
    t: urn:acme:tree:definition:node
```

To correct it, write a definition with no type parameter, and use it as the variant:

```yaml
node-box:
  description: A branch of the tree
  intent: Holds more of the tree
  type:
    urn:acme:tree:definition:box:
      t: urn:acme:tree:definition:node
  type-parameters: none
  rules: none
```

A definition can reach itself through an object, an array or a map with a type parameter, such as `box` or `list-of`.

## Numbers

A contract writes each number as a plain decimal, such as `0`, `42`, `-3` or `0.25`, and URN Smith reads every digit exactly.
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

A version is no number, so the check reads the version of a contract and each version in `uses` as its text.
A number holds at most 100000 digits.
When a number breaks this rule, the check reports it under `urn:urn-smith:contract-checking:rule:plain-decimal`, and checks nothing else.
A number in quotes, such as `'007'`, is a string.

## Problems

Each problem has the path of the value, the URN of what it breaks, a message and a severity.
Each problem is an `error`, except these three, which are a `warning`:

- `urn:urn-smith:contract-checking:rule:contract-file-name`, for a file that the command finds in a folder
- `urn:urn-smith:contract-checking:rule:deprecated-part`
- [`urn:urn-smith:contract-checking:rule:stated-required-properties`](#required-properties)

A part may have `deprecated: true`.
A contract that names a deprecated part of another contract gets a warning under `urn:urn-smith:contract-checking:rule:deprecated-part`.
A deprecated part of the same contract gives no warning.

A broken rule names the rule, such as `urn:urn-smith:core:rule:matches-pattern` for a version like `1.2.3-beta`.
Each missing section or field names `urn:urn-smith:core:rule:required-properties` at its own path, such as `/definitions/line/intent` with the message `Must have intent, because a definition needs it`.
A key that a definition does not list names `urn:urn-smith:core:rule:known-key`, with a message such as `Must not be here, because a definition has no key size`.
A value of the wrong kind names `urn:urn-smith:core:rule:value-fits-type`, such as `Must be a string`.
When a name breaks a rule, the message starts with that name, such as `Key "decimal": Must not be a kind or one of none, always, otherwise and any`.

A file that is not correct YAML names `urn:urn-smith:contract-checking:rule:valid-yaml` at the line of the error, and the check reads nothing else of that file.
This rule also refuses a key that a map has two times, an alias that names nothing, aliases that make the value too large to read, and a second document.

A type of `object`, `array`, `map` or `union` is correct only as the `type` of a definition, because only a definition tells what is in it.
At each other place, it names `urn:urn-smith:contract-checking:rule:type-with-structure`.

The check reads a version of `1.2` without quotes as its text, so it names `urn:urn-smith:core:rule:matches-pattern`, with the line `found: 1.2`.
A file that is not a map also names `urn:urn-smith:core:rule:value-fits-type`.
A file with any other name names `urn:urn-smith:contract-checking:rule:contract-file-name`.
A `domain` that differs from the file name names `urn:urn-smith:contract-checking:rule:domain-matches-file`.
