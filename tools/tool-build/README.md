# tool-build

This directory contains the [tool build check](../../knowledge/tool-build.md), which compares the files of each tool with what URN Smith writes.

## Contents

- [`check.ts`](check.ts) writes the files of each tool with the public commands into scratch folders, type-checks each TypeScript file in `tools/`, and gives the facts to the tool-build contract.
- [`cli.ts`](cli.ts) runs the check on each tool folder and on each TypeScript file in `tools/`, prints each problem, and sets the exit code.
- [`tool-build.contract.yaml`](tool-build.contract.yaml) is the domain contract `urn:urn-smith-tools:tool-build`, which names each tool, each different file and each failed command.
- [`tool-build.features/`](tool-build.features/README.md) holds the scenarios of each operation of the tool-build contract, which `urn-smith verify tools/tool-build` runs against the implementation.
- [`tool-build.generated.ts`](tool-build.generated.ts) holds the boundary parsers and the functions of the operations that URN Smith builds from the tool-build contract.
- [`tool-build.implementation.ts`](tool-build.implementation.ts) holds the implementation of each operation of the tool-build contract.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `tool-build.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `tool-build.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the URN Smith core that the tool-build copy of `core.generated.ts` imports.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the tool-build copy of `core.implementation.ts` loads.
- [`i-regexp.ts`](i-regexp.ts) is the copy of the pattern matcher that the tool-build copy of `core.implementation.ts` loads.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) is the copy of the time zone data, with only UTC, that the tool-build copy of `core.implementation.ts` loads.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the tool-build copy of `core.implementation.ts` loads.
