# docs-check

This directory contains the check that every fact in the repository is documented once, in the right layer.

## Contents

- [`cli.ts`](cli.ts) runs the check and writes `docs-report.json` and the pull request comment.
- [`config.ts`](config.ts) reads and validates `docs-map.yml`.
- [`github.ts`](github.ts) posts the comment, the `docs:` label and the `docs-check` status on a pull request.
- [`markdown.ts`](markdown.ts) reads the headings, lists, links and inline code of a Markdown file.
- [`pr.ts`](pr.ts) checks the commits of a pull request for drift and for missing decision records.
- [`report.ts`](report.ts) writes the report and the comment.
- [`run.ts`](run.ts) reads the Git tree and the commits, and runs every rule.
- [`schema.json`](schema.json) is the JSON Schema of `docs-map.yml`.
- [`tree.ts`](tree.ts) checks the coverage, the shape and the references of every doc.
