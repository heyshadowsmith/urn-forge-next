# Spans Features

This directory contains the feature files of `urn:acme:spans`, with the five scenario steps of [decision 0044](../../../decisions/0044-grade-each-core-with-scenarios.md).

## Contents

- [`length.feature`](length.feature) uses the five steps, has values that the rules of `count` and the `ordered` rule refuse, and passes.
- [`ordered-check.feature`](ordered-check.feature) runs `ordered-check` on a start before, at and after the end.
