# tool-build

This directory contains the [tool build check](../../knowledge/tool-build.md), which compares the files of each tool with what URN Forge writes.

## Contents

- [`check.ts`](check.ts) finds each tool folder, builds it with the public command into scratch folders, and names each file that is different and each type error.
- [`cli.ts`](cli.ts) runs the check on each tool folder, prints each problem, and sets the exit code.
