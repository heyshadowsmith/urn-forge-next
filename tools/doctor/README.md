# doctor

This directory contains the check that finds a missing tool or setting that the repository needs.

## Contents

- [`cli.ts`](cli.ts) runs the check, prints the result and exits with 1 when a required tool or setting fails the check.
- [`doctor.ts`](doctor.ts) checks Node.js, Vale, the GitHub CLI and the `vercel.json` file of each docs site, and compares versions through the operations of the doctor contract.
- [`doctor.contract.yaml`](doctor.contract.yaml) is the domain contract `urn:urn-smith-tools:doctor`, which reads the pinned and installed versions of Node.js and Vale and compares them.
- [`doctor.features/`](doctor.features/README.md) holds the scenarios of each operation of the doctor contract, which `urn-smith test tools/doctor` runs against the implementation.
- [`doctor.generated.ts`](doctor.generated.ts) holds the boundary parsers and the compiled operations that URN Smith builds from the doctor contract.
- [`doctor.implementation.ts`](doctor.implementation.ts) holds the implementation of `major-of` and `vale-version-of`, the two operations of the doctor contract with no body.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `doctor.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `doctor.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the primitives of the URN Smith core that `core.generated.ts` imports.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that `core.implementation.ts` imports.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that `core.implementation.ts` imports.
