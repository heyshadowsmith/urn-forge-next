# docs-check

This directory contains the check that every fact in the repository is documented once, in the right layer.

## Contents

- [`cli.ts`](cli.ts) runs the check and writes `docs-report.json` and the pull request comment.
- [`config.ts`](config.ts) reads `docs-map.yml`, and checks it against the definition in the docs-check contract.
- [`keys.ts`](keys.ts) turns the names of a settings file or a report into the names of the contract and back, and lists the problems of a settings file.
- [`github.ts`](github.ts) posts the comment, the `docs:` label and the `docs-check` status on a pull request.
- [`markdown.ts`](markdown.ts) reads the headings, lists, links and inline code of a Markdown file through the docs-check contract.
- [`pr.ts`](pr.ts) gives the commits and the changed docs of a pull request to the docs-check contract, which finds drift and missing decision records.
- [`report.ts`](report.ts) writes the report and reads it back, and gets the comment and the status through the docs-check contract.
- [`run.ts`](run.ts) reads the Git tree and the commits, and runs every rule.
- [`tree.ts`](tree.ts) gives the files, the links and the code spans of each doc to the docs-check contract, which checks coverage, shape, facts and references.
- [`docs-check.contract.yaml`](docs-check.contract.yaml) is the domain contract `urn:urn-smith-tools:docs-check`, which defines `docs-map.yml` and the report, checks each doc for shape and facts and each change for docs, and gives the comment and the status.
- [`docs-check.features/`](docs-check.features/README.md) holds the scenarios of each operation of the docs-check contract, which `urn-smith verify tools/docs-check` runs against the implementation.
- [`docs-check.generated.ts`](docs-check.generated.ts) holds the boundary parsers and the operations that URN Smith builds from the docs-check contract.
- [`docs-check.implementation.ts`](docs-check.implementation.ts) holds the implementation of the operations of the docs-check contract.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `docs-check.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `docs-check.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the URN Smith core that the docs-check copy of `core.generated.ts` loads.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the docs-check copy of `core.implementation.ts` loads.
- [`i-regexp.ts`](i-regexp.ts) is the copy of the pattern matcher that the docs-check copy of `core.implementation.ts` loads.
- [`time-zone-data.generated.ts`](time-zone-data.generated.ts) is the copy of the time zone data, with only UTC, that the docs-check copy of `core.implementation.ts` loads.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the docs-check copy of `core.implementation.ts` loads.
