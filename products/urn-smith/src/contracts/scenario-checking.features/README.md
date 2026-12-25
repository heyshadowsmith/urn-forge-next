# Scenario Checking Features

This directory contains the scenarios of each operation of `urn:urn-smith:scenario-checking`, and `scenario-checking-scenarios.test.ts` runs them with the property run and the mutation gate.

## Contents

- [`built-files-load-check.feature`](built-files-load-check.feature) covers the check that the files that `build` writes load.
- [`built-files-present-check.feature`](built-files-present-check.feature) covers the check that the files that `build` writes are there.
- [`covered-condition-check.feature`](covered-condition-check.feature) covers the check that a condition has a scenario for true and one for false.
- [`covered-output-check.feature`](covered-output-check.feature) covers the check that each output has a scenario.
- [`covered-rule-check.feature`](covered-rule-check.feature) covers the check that each rule has a scenario that it refuses.
- [`enough-generated-inputs-check.feature`](enough-generated-inputs-check.feature) covers the check that the generator makes enough inputs.
- [`feature-in-text.feature`](feature-in-text.feature) covers the feature that a file holds, with the line, the name and the doc string of each step.
- [`filled-input-check.feature`](filled-input-check.feature) covers the check that the doc string of a When step is not empty.
- [`filled-scenario-check.feature`](filled-scenario-check.feature) covers the check that the expected value of a Then step is not empty.
- [`generated-inputs-pass-check.feature`](generated-inputs-pass-check.feature) covers the check that the implementation passes on each generated input.
- [`implementation-present-check.feature`](implementation-present-check.feature) covers the check that the implementation is there and each operation is written.
- [`implementation-returns-check.feature`](implementation-returns-check.feature) covers the check that the implementation loads and throws no error.
- [`inputs-in-time-check.feature`](inputs-in-time-check.feature) covers the check that the generator makes the inputs in time.
- [`killed-mutant-check.feature`](killed-mutant-check.feature) covers the check that a scenario catches each small change to the code.
- [`known-step-check.feature`](known-step-check.feature) covers the check that each line is a step whose name exists.
- [`needed-waiver-check.feature`](needed-waiver-check.feature) covers the check that each waiver accepts a change that no scenario catches.
- [`output-keeps-rules-check.feature`](output-keeps-rules-check.feature) covers the check that each output of the implementation passes its rules.
- [`passing-scenario-check.feature`](passing-scenario-check.feature) covers the check that each scenario gives what it expects.
- [`plain-number-check.feature`](plain-number-check.feature) covers the check that each number is written as digits.
- [`problems-of-features.feature`](problems-of-features.feature) covers each problem that a feature file can have without a run, with its message and its fix.
- [`problems-of-run.feature`](problems-of-run.feature) covers each problem that a run can show, with its message, its fix and what the implementation gave.
- [`pure-implementation-check.feature`](pure-implementation-check.feature) covers the check that the code uses only the pure subset.
- [`same-output-check.feature`](same-output-check.feature) covers the check that two calls with the same input give the same output.
- [`scenario-shape-check.feature`](scenario-shape-check.feature) covers the check that the Then step of a scenario fits its When step.
- [`step-value-fits-type-check.feature`](step-value-fits-type-check.feature) covers the check that each doc string fits its type.
- [`waivers-in-file.feature`](waivers-in-file.feature) covers the waivers of a file, and the lines of the entries that have the wrong form.
- [`well-formed-waiver-check.feature`](well-formed-waiver-check.feature) covers the check that each waiver has the correct form.
