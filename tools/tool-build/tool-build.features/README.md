# Tool Build Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:tool-build`, with the scenarios that `urn-smith verify tools/tool-build` runs against the implementation.

## Contents

- [`build-differences.feature`](build-differences.feature) runs `build-differences` on missing, different and same files, on generated files that URN Smith no longer writes, and on their order.
- [`build-failure.feature`](build-failure.feature) runs `build-failure` on problem lines, on output that is empty or only names written files, and on empty and look-alike lines.
- [`rebase-errors.feature`](rebase-errors.feature) runs `rebase-errors` on errors in the scratch copy, errors elsewhere and paths that only start with the copy name.
- [`tool-folders.feature`](tool-folders.feature) runs `tool-folders` on folders with and without a contract, on empty folders, on look-alike names and on their order.
- [`type-roots.feature`](type-roots.feature) runs `type-roots` on a folder with TypeScript files and other files, and on an empty folder.
