# docs-check

This directory contains the check that every fact in the repository is documented once, in the right layer.

## Contents

- [`cli.ts`](cli.ts) runs the check and writes `docs-report.json` and the pull request comment.
- [`config.ts`](config.ts) reads and validates `docs-map.yml`.
- [`github.ts`](github.ts) posts the comment, the `docs:` label and the `docs-check` status on a pull request.
- [`markdown.ts`](markdown.ts) reads the headings, lists, links and inline code of a Markdown file through the docs-check contract.
- [`pr.ts`](pr.ts) gives the commits and the changed docs of a pull request to the docs-check contract, which finds drift and missing decision records.
- [`report.ts`](report.ts) writes the report, and writes the comment through the docs-check contract.
- [`run.ts`](run.ts) reads the Git tree and the commits, and runs every rule.
- [`schema.json`](schema.json) is the JSON Schema of `docs-map.yml`.
- [`tree.ts`](tree.ts) gives the files, the links and the code spans of each doc to the docs-check contract, which checks coverage, shape, facts and references.
- [`docs-check.contract.yaml`](docs-check.contract.yaml) is the domain contract `urn:urn-smith-tools:docs-check`, which checks each doc for shape and facts and each change for docs, and writes the problem comment.
- [`docs-check.features/`](docs-check.features/README.md) holds the scenarios of each operation of the docs-check contract, which `urn-smith test tools/docs-check` runs against the implementation.
- [`docs-check.generated.ts`](docs-check.generated.ts) holds the boundary parsers and the operations that URN Smith builds from the docs-check contract.
- [`docs-check.implementation.ts`](docs-check.implementation.ts) holds the implementation of the operations of the docs-check contract.
- [`runtime.ts`](runtime.ts) is the copy of the URN Smith runtime that `docs-check.generated.ts` imports.
- [`core.generated.ts`](core.generated.ts) is the copy of the URN Smith core contract that `docs-check.generated.ts` imports.
- [`core.implementation.ts`](core.implementation.ts) is the copy of the implementation of the URN Smith core primitives that the docs-check copy of `core.generated.ts` loads.
- [`case-folding.generated.ts`](case-folding.generated.ts) is the copy of the case folding table that the docs-check copy of `core.implementation.ts` loads.
- [`tz-version.ts`](tz-version.ts) is the copy of the pinned tz database version that the docs-check copy of `core.implementation.ts` loads.
