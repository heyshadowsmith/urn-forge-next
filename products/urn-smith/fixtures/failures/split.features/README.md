# Split Features

This directory contains the feature files of `urn:acme:split`, which the tests of a failing run copy and test.

## Contents

- [`halve.feature`](halve.feature) gives half of an even amount, and expects the run to fail for an odd one.
- [`total.feature`](total.feature) adds two decimals that the scenarios write as plain numbers.
- [`swap.feature`](swap.feature) swaps two decimals, and compares the pair that it gives with the plain numbers of the scenario.
