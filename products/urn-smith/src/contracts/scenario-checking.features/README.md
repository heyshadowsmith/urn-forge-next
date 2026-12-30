# Scenario Checking Features

This directory contains the scenarios of the operations of `urn:urn-smith:scenario-checking`, and `scenario-checking-scenarios.test.ts` runs them with the property run and the mutation gate.

## Contents

- [`covered-bound-check.feature`](covered-bound-check.feature) covers the check that a scenario has each least and each most number of the contract.
- [`covered-condition-check.feature`](covered-condition-check.feature) covers the check that a condition has a scenario for true and one for false.
- [`covered-output-check.feature`](covered-output-check.feature) covers the check that each output has a scenario.
- [`covered-rule-check.feature`](covered-rule-check.feature) covers the check that each rule has a scenario that it refuses.
- [`covered-state-check.feature`](covered-state-check.feature) covers the check that a scenario gives each state in a `to` list and each initial state.
- [`covered-transition-check.feature`](covered-transition-check.feature) covers the check that each `from` state of an operation in a lifecycle has a scenario.
- [`feature-in-text.feature`](feature-in-text.feature) covers the feature that a file holds, with the line, the name and the doc string of each step.
- [`known-step-check.feature`](known-step-check.feature) covers the check that each line is a step whose name exists.
- [`plain-number-check.feature`](plain-number-check.feature) covers the check that each number is written as digits.
- [`problems-of-features.feature`](problems-of-features.feature) covers each problem that a feature file can have without a run, with its message and its fix.
- [`waivers-in-file.feature`](waivers-in-file.feature) covers the waivers of a file, and the lines of the entries that have the wrong form.
- [`well-formed-waiver-check.feature`](well-formed-waiver-check.feature) covers the check that each waiver has the correct form.
