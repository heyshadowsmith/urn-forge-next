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
It does not check what the `uses`, `definitions`, `rules` and `operations` sections hold.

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

## Problems

Each problem has the path of the value, the URN of what it breaks, and a message.

A broken rule names the rule, such as `urn:urn-forge:standard:rule:pattern` for a version like `1.2.3-beta`.
A missing section or field names `urn:urn-forge:standard:rule:required`.
A key that a definition does not list, or a value of the wrong kind, names the definition, such as `urn:urn-forge:contract-language:definition:contract-header`.

A version of `1.2` without quotes is a number in YAML, so it names `urn:urn-forge:contract-language:definition:version`.
A file with any other name names `urn:urn-forge:contract-language:rule:contract-file-name`.
A `domain` that differs from the file name names `urn:urn-forge:contract-language:rule:domain-matches-file`.
