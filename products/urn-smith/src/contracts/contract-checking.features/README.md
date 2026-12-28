# Contract Checking Features

This directory contains the scenarios of each rule of `urn:urn-smith:contract-checking`, and `contract-checking-scenarios.test.ts` runs them with the property run and the mutation gate.

## Contents

- [`header.feature`](header.feature) checks the namespace, the domain, the version, the text, the header fields and the sections of a contract.
- [`definition.feature`](definition.feature) checks the reserved names, the structure of each type, the variants, the properties and the type parameters of a definition.
- [`rule-declaration.feature`](rule-declaration.feature) checks each field of a rule, its name, its places, its check and its severity.
- [`operation.feature`](operation.feature) checks each field of an operation, its name, the guards of its outputs and a body, which no operation has.
- [`rule-uses.feature`](rule-uses.feature) checks a rule use, its arguments and the bounds that the rules of a part set.
- [`uses.feature`](uses.feature) checks the URN and the exact version of each contract that a contract uses.
- [`acyclic-parts-check.feature`](acyclic-parts-check.feature) runs `acyclic-parts-check` on definitions, conditions and a rule in a cycle, and on files that keep the rule.
- [`acyclic-uses-check.feature`](acyclic-uses-check.feature) runs `acyclic-uses-check` on two contracts that use each other, and on files that do not break the rule.
- [`block-style-check.feature`](block-style-check.feature) runs `block-style-check` on sections and properties in flow style, and on files that keep the rule.
- [`condition-fits-operation-check.feature`](condition-fits-operation-check.feature) runs `condition-fits-operation-check` on conditions with another input or a decimal output, and on one that keeps the rule.
- [`contract-in-folder-check.feature`](contract-in-folder-check.feature) runs `contract-in-folder-check` on a folder with no contract file, and on a folder that has one.
- [`contract-file-name-check.feature`](contract-file-name-check.feature) runs `contract-file-name-check` on files whose names do not end in .contract.yaml or have no domain, and on files that keep the rule.
- [`deprecated-part-check.feature`](deprecated-part-check.feature) runs `deprecated-part-check` on a deprecated part of another contract, and on a part that is not deprecated or is in the same contract.
- [`domain-matches-file-check.feature`](domain-matches-file-check.feature) runs `domain-matches-file-check` on a file named after another domain, and on files that do not break the rule.
- [`finite-definition-check.feature`](finite-definition-check.feature) runs `finite-definition-check` on an object that needs itself, and on objects that can end with a list, an optional property or a leaf.
- [`free-domain-name-check.feature`](free-domain-name-check.feature) runs `free-domain-name-check` on the domains `case-folding` and `time-zone-data`, and on domains with other names, such as `fold`.
- [`free-generated-name-check.feature`](free-generated-name-check.feature) runs `free-generated-name-check` on parts and a type parameter that give one generated name, on operations named `then` and `delete`, and on correct files.
- [`identified-contract-check.feature`](identified-contract-check.feature) runs `identified-contract-check` on definitions that identify a contract with no identifier or with no `uses` entry, and on files that keep the rule.
- [`identifier-property-check.feature`](identifier-property-check.feature) runs `identifier-property-check` on identifiers that are not a required string or decimal property, and on files that keep the rule.
- [`known-property-check.feature`](known-property-check.feature) runs `known-property-check` on required properties that an object has, and on ones that it does not have.
- [`known-part-check.feature`](known-part-check.feature) runs `known-part-check` on types, conditions, rule uses, checks, outputs and type arguments that name no part, on a function type, and on references that name a part.
- [`known-state-check.feature`](known-state-check.feature) runs `known-state-check` on an initial state and a next state that are not choices, and on a lifecycle that keeps the rule.
- [`listed-contract-check.feature`](listed-contract-check.feature) runs `listed-contract-check` on URNs of contracts that the `uses` section does not list, and on URNs of contracts that it lists.
- [`listed-place-check.feature`](listed-place-check.feature) runs `listed-place-check` on rules at places that their `applies-to` does not list, and on rules at places that it lists.
- [`loaded-contract-check.feature`](loaded-contract-check.feature) runs `loaded-contract-check` on a contract in the `uses` section with no file, and on files that do not break the rule.
- [`message-parameters-check.feature`](message-parameters-check.feature) runs `message-parameters-check` on failure messages and fixes that name something other than a parameter of the rule, and on files that keep the rule.
- [`messages-of-problems.feature`](messages-of-problems.feature) runs `problems-of-set` on the mistakes of [`fixtures/messages`](../../../fixtures/messages/README.md), and reads what each message found, allows, tells to change and shows.
- [`messages-of-small-contracts.feature`](messages-of-small-contracts.feature) runs `problems-of-set` on small contracts with one or two mistakes, one for each part of a message that no other scenario needs.
- [`named-contract-check.feature`](named-contract-check.feature) runs `named-contract-check` on a `uses` section that lists this contract or a contract that no part names, and on files that keep the rule.
- [`no-transition-from-final-check.feature`](no-transition-from-final-check.feature) runs `no-transition-from-final-check` on a transition that leaves a final state, and on a lifecycle that keeps the rule.
- [`one-entry-per-from-state-check.feature`](one-entry-per-from-state-check.feature) runs `one-entry-per-from-state-check` on two entries of an operation that lead from the same state, and on two that lead from different states.
- [`one-file-per-contract-check.feature`](one-file-per-contract-check.feature) runs `one-file-per-contract-check` on two files of one contract, and on files that do not break the rule.
- [`operation-in-transitions-check.feature`](operation-in-transitions-check.feature) runs `operation-in-transitions-check` on an operation that changes the subject and is not in the transitions, and on one that does not change it.
- [`parse-rule-in-core-check.feature`](parse-rule-in-core-check.feature) runs `parse-rule-in-core-check` on a rule with no check outside the core, and on a rule with a check.
- [`path-to-final-state-check.feature`](path-to-final-state-check.feature) runs `path-to-final-state-check` on a state with no way to a final state and one that nothing leaves, and on a lifecycle that keeps the rule.
- [`pinned-version-check.feature`](pinned-version-check.feature) runs `pinned-version-check` on a `uses` version that the file of its contract does not have, and on files that do not break the rule.
- [`plain-decimal-check.feature`](plain-decimal-check.feature) runs `plain-decimal-check` on versions and bounds in forms other than the shortest plain digits, and on files that keep the rule.
- [`problems-of-lifecycles.feature`](problems-of-lifecycles.feature) runs `problems-of-set` on a small contract with one lifecycle, with one mistake or none in each scenario.
- [`problems-of-set.feature`](problems-of-set.feature) runs `problems-of-set` on sets with different problems, and reads each message and fix that `check contract` gives.
- [`reachable-state-check.feature`](reachable-state-check.feature) runs `reachable-state-check` on a state that no transition leads to, and on a lifecycle that keeps the rule.
- [`readable-path-check.feature`](readable-path-check.feature) runs `readable-path-check` on a read that has an error and on a read that has no error.
- [`right-section-check.feature`](right-section-check.feature) runs `right-section-check` on types, rule uses, checks and conditions that name a part of the wrong section, and on correct ones.
- [`rule-arguments-check.feature`](rule-arguments-check.feature) runs `rule-arguments-check` on rule uses with a missing, an extra or a wrong-type argument or one that breaks a rule of its type, and on rule uses with correct arguments.
- [`rule-check-gives-boolean-check.feature`](rule-check-gives-boolean-check.feature) runs `rule-check-gives-boolean-check` on rules whose check gives a decimal, one of two booleans or one boolean.
- [`satisfiable-definition-check.feature`](satisfiable-definition-check.feature) runs `satisfiable-definition-check` on standard rules that refuse each value together, and on rules that leave at least one value.
- [`i-regexp-pattern-check.feature`](i-regexp-pattern-check.feature) runs `i-regexp-pattern-check` on patterns that are not an I-Regexp, are too large or have an anchor at an end, and on correct patterns.
- [`state-property-with-choices-check.feature`](state-property-with-choices-check.feature) runs `state-property-with-choices-check` on a state property with no choices and one that is not required, and on one that keeps the rule.
- [`string-keys-check.feature`](string-keys-check.feature) runs `string-keys-check` on maps whose keys are a decimal or a string, or a definition of one.
- [`subject-in-and-out-check.feature`](subject-in-and-out-check.feature) runs `subject-in-and-out-check` on operations that do not take the subject or do not give it back, and on ones that do.
- [`tagged-variants-check.feature`](tagged-variants-check.feature) runs `tagged-variants-check` on variants that have the property `kind` or are not objects, and on files that keep the rule.
- [`type-arguments-match-check.feature`](type-arguments-match-check.feature) runs `type-arguments-match-check` on a missing, an extra or an incorrect type argument, and on correct ones.
- [`type-with-structure-check.feature`](type-with-structure-check.feature) runs `type-with-structure-check` on a property and on items of a kind with no structure, and on a definition of a kind.
- [`unique-domain-check.feature`](unique-domain-check.feature) runs `unique-domain-check` on two contracts with one domain, and on two contracts with two domains.
- [`valid-yaml-check.feature`](valid-yaml-check.feature) runs `valid-yaml-check` on a repeated section, a line with no colon, an unknown alias and a second document, and on correct YAML.
