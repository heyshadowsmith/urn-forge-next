# doctor

This directory contains the check that finds a missing tool or setting that the repository needs.

## Contents

- [`cli.ts`](cli.ts) runs the check, prints the result and exits with 1 when a required tool or setting fails the check.
- [`doctor.ts`](doctor.ts) checks Node.js, Vale, the GitHub CLI and the `vercel.json` file of each docs site, and gets each decision from the operations of the doctor contract.
- [`doctor.contract.yaml`](doctor.contract.yaml) is the domain contract `urn:urn-smith-tools:doctor`, which compares the pinned and installed versions of Node.js and Vale, checks the GitHub sign-in and the Vercel settings, and decides if the doctor fails.
- [`doctor.features/`](doctor.features/README.md) holds the scenarios of each operation of the doctor contract, which `urn-smith test tools/doctor` runs against the implementation.
- [`doctor.generated.ts`](doctor.generated.ts) holds the boundary parsers and the functions of the operations that URN Smith builds from the doctor contract.
- [`doctor.implementation.ts`](doctor.implementation.ts) holds the implementation of each operation of the doctor contract.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `doctor.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `doctor.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the URN Smith core that `core.generated.ts` imports.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that `core.implementation.ts` imports.
- [`i-regexp.ts`](i-regexp.ts) is the copy of the pattern matcher that `core.implementation.ts` imports.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) is the copy of the time zone data, with only UTC, that `core.implementation.ts` imports.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that `core.implementation.ts` imports.
