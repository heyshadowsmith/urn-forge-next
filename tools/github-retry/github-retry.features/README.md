# GitHub Retry Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:github-retry`, with the scenarios that `urn-smith verify tools/github-retry` runs.

## Contents

- [`backoff-ms.feature`](backoff-ms.feature) runs `backoff-ms` on the first, the second and the third failed call, and on a base wait of 0.
- [`is-last-call.feature`](is-last-call.feature) runs `is-last-call` on the inputs of `retry`, and expects true for each one that `retry` refuses.
- [`is-transient.feature`](is-transient.feature) runs `is-transient` on a network error, a server error, an empty error output and three client errors.
- [`retry.feature`](retry.feature) runs `retry` on a failed call below the limit, and on a failed call at the limit, which it refuses.
- [`should-retry.feature`](should-retry.feature) runs `should-retry` below and at the limit, on a client error and a limit of one, and checks `within-limit` above the limit.
- [`stop.feature`](stop.feature) runs `stop` on a client error.
- [`within-limit-check.feature`](within-limit-check.feature) runs the check of the rule `within-limit` on the last call that the tool may make.
