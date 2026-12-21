# GitHub Retry Features

This directory contains the feature files with the scenarios that `urn-smith test tools/github-retry` checks against the compiled bodies of three operations of `urn:urn-smith-tools:github-retry`.

## Contents

- [`backoff-ms.feature`](backoff-ms.feature) runs `backoff-ms` on the first, the second and the third failed call, and on a base wait of 0.
- [`is-transient.feature`](is-transient.feature) runs `is-transient` on a network error, a server error, an empty error output and three client errors.
- [`should-retry.feature`](should-retry.feature) runs `should-retry` below and at the limit, on a client error and a limit of one, and checks `within-limit` above the limit.
