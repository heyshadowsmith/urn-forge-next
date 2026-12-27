# pr-summary

This directory contains the tool that writes the description and the labels of a pull request from its commits.

## Contents

- [`cli.ts`](cli.ts) reads the commits, the risk report and the risk bands of a pull request and prints its summary as JSON.
- [`config.json`](config.json) names the section for each Surface.
- [`summarize.ts`](summarize.ts) gives the commits, their files and the risk report to the pr-summary contract, which writes the description and the labels.
- [`pr-summary.contract.yaml`](pr-summary.contract.yaml) is the domain contract `urn:urn-smith-tools:pr-summary`, which writes the description, the risk callout and the labels of a pull request.
- [`pr-summary.features/`](pr-summary.features/README.md) holds the scenarios of each operation of the pr-summary contract, which `urn-smith verify tools/pr-summary` runs against the implementation.
- [`pr-summary.generated.ts`](pr-summary.generated.ts) holds the boundary parsers and the operations that URN Smith builds from the pr-summary contract.
- [`pr-summary.implementation.ts`](pr-summary.implementation.ts) holds the implementation of the operations of the pr-summary contract.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `pr-summary.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `pr-summary.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the URN Smith core that the pr-summary copy of `core.generated.ts` loads.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the pr-summary copy of `core.implementation.ts` loads.
- [`i-regexp.ts`](i-regexp.ts) is the copy of the pattern matcher that the pr-summary copy of `core.implementation.ts` loads.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) is the copy of the time zone data, with only UTC, that the pr-summary copy of `core.implementation.ts` loads.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the pr-summary copy of `core.implementation.ts` loads.
- [`title.commitlint.config.ts`](title.commitlint.config.ts) configures commitlint to check the pull request title with no body or trailer rules.
- [`update-pr.ts`](update-pr.ts) replaces the whole pull request description with the summary, and changes the labels as the contract plans.
