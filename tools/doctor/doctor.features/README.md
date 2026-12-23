# Doctor Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:doctor`, with the scenarios that `urn-smith test tools/doctor` runs against the implementation.

## Contents

- [`check-github.feature`](check-github.feature) runs `check-github` with and without a sign-in, and in CI.
- [`check-vercel.feature`](check-vercel.feature) runs `check-vercel` on a full file, on a file that is not there or not valid JSON, and on files that leave out each of the four settings.
- [`fails.feature`](fails.feature) runs `fails` on a required check and a warning that did not pass, and on no results.
- [`has-major.feature`](has-major.feature) runs `has-major` on versions with a `v`, a range, white space at the start, an operator, only a `v` and no text.
- [`major-of.feature`](major-of.feature) runs `major-of` on versions with a `v`, a range, white space at the start, an operator and no text.
- [`node-ok.feature`](node-ok.feature) runs `node-ok` on the pinned major version, a different major version, an unreadable version, a major version that starts with the pinned one, and no readable version on both sides.
- [`vale-ok.feature`](vale-ok.feature) runs `vale-ok` on the pinned version, a different version and an output with no version.
- [`vale-version-of.feature`](vale-version-of.feature) runs `vale-version-of` on a plain version, a version with a `v` and a hash, and an output with no version.
