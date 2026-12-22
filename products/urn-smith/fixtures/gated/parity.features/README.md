# Parity Features

This directory contains the feature files of `urn:acme:parity`, which the tests of the mutation gate and of the scenarios of rules copy and test.

## Contents

- [`even-check.feature`](even-check.feature) runs the check of the rule `even` on an even value only.
- [`even-number.feature`](even-number.feature) checks that the definition `even-number` refuses an odd number, which alone catches a change to the check.
