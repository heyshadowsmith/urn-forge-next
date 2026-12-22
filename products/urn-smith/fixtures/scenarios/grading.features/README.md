# Grading Features

This directory contains one feature file for each operation of `urn:acme:grading` with a scenario, written in the five scenario steps of [decision 0044](../../../decisions/0044-grade-each-core-with-scenarios.md).

## Contents

- [`bonus.feature`](bonus.feature) wants 11 for 1, but the compiled body adds 1, so the body disagrees with the scenario.
- [`cube.feature`](cube.feature) wants 8 for 2, but the implementation throws.
- [`decrement.feature`](decrement.feature) wants 0 for 0, but the implementation gives -1, which breaks the `at-least-bound` rule of `count`.
- [`difference.feature`](difference.feature) covers the `ahead` output, and no scenario covers the `behind` output.
- [`double.feature`](double.feature) uses each step except `Then the run fails`, and each of its scenarios passes.
- [`increment.feature`](increment.feature) wants 4 for 3, but the implementation gives 5.
- [`is-ahead.feature`](is-ahead.feature) expects only true, so the condition has no scenario for false.
- [`is-in-order.feature`](is-in-order.feature) expects true and false, so the condition has a scenario for each answer.
- [`largest.feature`](largest.feature) has a scenario with an empty output value.
- [`next.feature`](next.feature) has one scenario, and this scenario is too weak to catch a change to the implementation.
- [`order.feature`](order.feature) wants `second` for an input for which the guards pick `first`, so the scenario breaks the contract.
- [`quadruple.feature`](quadruple.feature) wants -8, a value that breaks the `at-least-bound` rule of `count`.
- [`shrink.feature`](shrink.feature) passes for 15, but the implementation gives a count below zero for each input below 10.
- [`smallest.feature`](smallest.feature) has a scenario with an empty input.
- [`square.feature`](square.feature) runs an operation whose implementation is a stub that throws a `Failure`.
- [`tenfold.feature`](tenfold.feature) ends with an output step that has no doc string.
- [`triple.feature`](triple.feature) uses a step that is not one of the six.
