# Clause Check Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:clause-check`, with the scenarios that `urn-smith test tools/clause-check` runs against the implementation.

## Contents

- [`clause-problems.feature`](clause-problems.feature) runs `clause-problems` on places with and without a clause, on wrong names, on short names, and on a list that is old, moves, shrinks or grows.
- [`decision-problems.feature`](decision-problems.feature) runs `decision-problems` on scripts with old, new and reviewed decisions, and on a list that is old, moves, shrinks or grows.
