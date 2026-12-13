# Doctor Features

This directory contains one feature file for each operation of `urn:urn-forge:doctor`, with the examples of `doctor.test.ts` as scenarios that `urn-forge test tools/doctor` runs against the core.

## Contents

- [`has-major.feature`](has-major.feature) runs `has-major` on versions with a `v`, a range, white space at the start, an operator, only a `v` and no text.
- [`major-of.feature`](major-of.feature) runs `major-of` on versions with a `v`, a range, white space at the start, an operator and no text.
- [`node-ok.feature`](node-ok.feature) runs `node-ok` on the pinned major version, a different major version, an unreadable version and a major version that starts with the pinned one.
- [`vale-ok.feature`](vale-ok.feature) runs `vale-ok` on the pinned version, a different version and an output with no version.
- [`vale-version-of.feature`](vale-version-of.feature) runs `vale-version-of` on a plain version, a version with a `v` and a hash, and an output with no version.
