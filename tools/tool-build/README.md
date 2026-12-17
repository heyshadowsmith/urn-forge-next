# tool-build

This directory contains the [tool build check](../../knowledge/tool-build.md), which compares the files of each tool with what URN Smith writes.

## Contents

- [`check.ts`](check.ts) builds each tool with the public command into scratch folders, type-checks each TypeScript file in `tools/`, and names each different file and type error.
- [`cli.ts`](cli.ts) runs the check on each tool folder and on each TypeScript file in `tools/`, prints each problem, and sets the exit code.
