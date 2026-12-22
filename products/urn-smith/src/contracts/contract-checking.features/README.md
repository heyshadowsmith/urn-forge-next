# Contract Checking Features

This directory contains the scenarios of each rule of `urn:urn-smith:contract-checking`, and `contract-checking-scenarios.test.ts` runs them with the property run and the mutation gate.

## Contents

- [`header.feature`](header.feature) checks the namespace, the domain, the version, the text, the header fields and the sections of a contract.
- [`definition.feature`](definition.feature) checks the reserved names, the structure of each type, the variants, the properties and the type parameters of a definition.
- [`rule-declaration.feature`](rule-declaration.feature) checks each field of a rule, its name, its places, its check and its severity.
- [`operation.feature`](operation.feature) checks each field of an operation, its name, the guards of its outputs and its body.
- [`rule-uses.feature`](rule-uses.feature) checks a rule use, its arguments and the bounds that the rules of a part set.
- [`uses.feature`](uses.feature) checks the URN and the exact version of each contract that a contract uses.
- [`acyclic-parts-check.feature`](acyclic-parts-check.feature) runs `acyclic-parts-check` on definitions, operations and a rule in a cycle, and on files that keep the rule.
- [`acyclic-uses-check.feature`](acyclic-uses-check.feature) runs `acyclic-uses-check` on two contracts that use each other, and on files that do not break the rule.
- [`block-style-check.feature`](block-style-check.feature) runs `block-style-check` on sections and properties in flow style, and on files that keep the rule.
- [`body-form-check.feature`](body-form-check.feature) runs `body-form-check` on each body form, and on a non-URN call, a misplaced function, a let with no `in` and a decimal in words.
- [`bound-name-check.feature`](bound-name-check.feature) runs `bound-name-check` on a path from input, and on a path from an unbound name, and a let or a function that binds input.
- [`call-arguments-check.feature`](call-arguments-check.feature) runs `call-arguments-check` on complete calls, missing or extra arguments, unknown names in a function or make, and a has guard on a required property.
- [`condition-fits-operation-check.feature`](condition-fits-operation-check.feature) runs `condition-fits-operation-check` on conditions with another input or a decimal output, and on one that keeps the rule.
- [`contract-file-name-check.feature`](contract-file-name-check.feature) runs `contract-file-name-check` on files whose names do not end in .contract.yaml or have no domain, and on files that keep the rule.
- [`deprecated-part-check.feature`](deprecated-part-check.feature) runs `deprecated-part-check` on a deprecated part of another contract, and on a part that is not deprecated or is in the same contract.
- [`distinct-variants-check.feature`](distinct-variants-check.feature) runs `distinct-variants-check` on unions with no tag of two strings, two decimals or two objects, and on files that keep the rule.
- [`domain-matches-file-check.feature`](domain-matches-file-check.feature) runs `domain-matches-file-check` on a file named after another domain, and on files that do not break the rule.
- [`finite-definition-check.feature`](finite-definition-check.feature) runs `finite-definition-check` on an object that needs itself, and on objects that can end with a list, an optional property or a leaf.
- [`free-domain-name-check.feature`](free-domain-name-check.feature) runs `free-domain-name-check` on a domain named `case-folding`, and on domains with other names, such as `fold`.
- [`free-generated-name-check.feature`](free-generated-name-check.feature) runs `free-generated-name-check` on parts and a type parameter that give one generated name, on operations named `then` and `delete`, and on correct files.
- [`guarded-read-check.feature`](guarded-read-check.feature) runs `guarded-read-check` on reads of optional and variant properties with and without their has or variant guards.
- [`identified-contract-check.feature`](identified-contract-check.feature) runs `identified-contract-check` on definitions that identify a contract with no identifier or with no `uses` entry, and on files that keep the rule.
- [`identifier-property-check.feature`](identifier-property-check.feature) runs `identifier-property-check` on identifiers that are not a required string or decimal property, and on files that keep the rule.
- [`known-part-check.feature`](known-part-check.feature) runs `known-part-check` on types, calls, rule uses, checks, outputs and type arguments that name no part, and on references that name a part.
- [`known-property-check.feature`](known-property-check.feature) runs `known-property-check` on paths past a decimal, to a missing property and to the other variant, and on a path to a property.
- [`listed-contract-check.feature`](listed-contract-check.feature) runs `listed-contract-check` on URNs of contracts that the `uses` section does not list, and on URNs of contracts that it lists.
- [`listed-place-check.feature`](listed-place-check.feature) runs `listed-place-check` on rules at places that their `applies-to` does not list, and on rules at places that it lists.
- [`loaded-contract-check.feature`](loaded-contract-check.feature) runs `loaded-contract-check` on a contract in the `uses` section with no file, and on files that do not break the rule.
- [`message-parameters-check.feature`](message-parameters-check.feature) runs `message-parameters-check` on failure messages and fixes that name something other than a parameter of the rule, and on files that keep the rule.
- [`named-contract-check.feature`](named-contract-check.feature) runs `named-contract-check` on a `uses` section that lists this contract or a contract that no part names, and on files that keep the rule.
- [`one-file-per-contract-check.feature`](one-file-per-contract-check.feature) runs `one-file-per-contract-check` on two files of one contract, and on files that do not break the rule.
- [`parse-rule-in-core-check.feature`](parse-rule-in-core-check.feature) runs `parse-rule-in-core-check` on a rule with no check outside the core, and on a rule with a check.
- [`pinned-version-check.feature`](pinned-version-check.feature) runs `pinned-version-check` on a `uses` version that the file of its contract does not have, and on files that do not break the rule.
- [`plain-decimal-check.feature`](plain-decimal-check.feature) runs `plain-decimal-check` on versions and bounds in forms other than the shortest plain digits, and on files that keep the rule.
- [`readable-path-check.feature`](readable-path-check.feature) runs `readable-path-check` on a read that has an error and on a read that has no error.
- [`right-section-check.feature`](right-section-check.feature) runs `right-section-check` on types, rule uses, checks and calls that name a part of the wrong section, and on correct ones.
- [`rule-arguments-check.feature`](rule-arguments-check.feature) runs `rule-arguments-check` on rule uses with a missing, an extra or a wrong-type argument, and on rule uses with correct arguments.
- [`tagged-variants-check.feature`](tagged-variants-check.feature) runs `tagged-variants-check` on variants that have the tag as a property or are not objects, and on files that keep the rule.
- [`type-arguments-match-check.feature`](type-arguments-match-check.feature) runs `type-arguments-match-check` on a missing, an extra or an incorrect type argument, on a function type with no `gives`, and on correct ones.
- [`type-match-check.feature`](type-match-check.feature) runs `type-match-check` on values of the wrong type in calls, literal lists and union reads, and on values that match their place.
- [`unique-domain-check.feature`](unique-domain-check.feature) runs `unique-domain-check` on two contracts with one domain, and on two contracts with two domains.
