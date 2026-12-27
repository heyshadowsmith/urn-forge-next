# clause-check

This directory contains the [clause check](../../knowledge/clause-check.md), which finds each refusal in the code that names no clause of a contract.

## Contents

- [`cli.ts`](cli.ts) runs the check in the current folder, with `--base` for the ref that the list is compared with.
- [`check.ts`](check.ts) reads the contracts and the list, and gives the facts to the clause-check contract.
- [`sites.ts`](sites.ts) finds each refusal and the clause it names with the TypeScript compiler.
- [`stop.ts`](stop.ts) stops a command with a text and the clause that the refusal comes from.
- [`without-clause.yaml`](without-clause.yaml) lists the places that do not name a clause of a contract yet.
- [`clause-check.contract.yaml`](clause-check.contract.yaml) is the domain contract `urn:urn-smith-tools:clause-check`, which decides which places are problems.
- [`clause-check.features/`](clause-check.features/README.md) holds the scenarios that `urn-smith verify tools/clause-check` runs against the implementation.
- [`clause-check.generated.ts`](clause-check.generated.ts) holds the boundary parsers and the function that URN Smith builds from the clause-check contract.
- [`clause-check.implementation.ts`](clause-check.implementation.ts) holds the implementation of the operation of the clause-check contract.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `clause-check.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `clause-check.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the core that the clause-check copy of `core.generated.ts` imports.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the clause-check copy of `core.implementation.ts` loads.
- [`i-regexp.ts`](i-regexp.ts) is the copy of the pattern matcher that the clause-check copy of `core.implementation.ts` loads.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) is the copy of the time zone data, with only UTC, that the clause-check copy of `core.implementation.ts` loads.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the clause-check copy of `core.implementation.ts` loads.
