# docs-check Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:docs-check`, with the scenarios that `urn-smith verify tools/docs-check` runs against the implementation.

## Contents

- [`settings-in-use.feature`](settings-in-use.feature) runs `settings-in-use` on a head with another address and with none, and on a head that changes a different setting.
- [`parse-doc.feature`](parse-doc.feature) runs `parse-doc` on frontmatter, fences, links, images and code spans, and on Windows line ends.
- [`doc-blocks.feature`](doc-blocks.feature) runs `doc-blocks` on headings, paragraphs, lists, tables and other blocks, and on where each block ends.
- [`plain-text.feature`](plain-text.feature) runs `plain-text` on links, code, emphasis, list and heading marks, punctuation and other writing systems.
- [`docs-comment.feature`](docs-comment.feature) runs `docs-comment` with no problems, in shadow mode, and with problems in groups below the title of each rule.
- [`sort-failures.feature`](sort-failures.feature) runs `sort-failures` on problems of each rule, path and line, and on equal problems.
- [`doc-shape.feature`](doc-shape.feature) runs `doc-shape` on each part of the shape of a README, an index and a page.
- [`decision-shape.feature`](decision-shape.feature) runs `decision-shape` on the status, date, pull request link, sections, options and code links of a decision record.
- [`agents-imports.feature`](agents-imports.feature) runs `agents-imports` on import lines, other lines, missing files and the import of the root README.
- [`duplicates.feature`](duplicates.feature) runs `duplicates` on sentences that two files share, short lines, table rows and fenced lines.
- [`scripts-exist.feature`](scripts-exist.feature) runs `scripts-exist` on `npm run`, `npm run-script` and `npm test`, and on other npm commands.
- [`pr-problems.feature`](pr-problems.feature) runs `pr-problems` on drift rules with and without their own docs, on trailers, and on changes that must have a decision record.
- [`pr-status.feature`](pr-status.feature) runs `pr-status` with no problem, one problem and more, in both modes, and on stale labels.
- [`dropped-files.feature`](dropped-files.feature) runs `dropped-files` on dropped files that are back in a copy and on dropped files that are gone.
- [`readme-required.feature`](readme-required.feature) runs `readme-required` on folders of code, folders of Markdown, the root and optional folders.
- [`readme-children.feature`](readme-children.feature) runs `readme-children` on the files, folders, site indexes and copies that each README must link.
- [`index-pages.feature`](index-pages.feature) runs `index-pages` on the pages and child folders that each index of a docs site must link.
- [`record-numbers.feature`](record-numbers.feature) runs `record-numbers` on gaps in the record numbers and on record names with no number or no kebab-case title.
- [`path-patterns.feature`](path-patterns.feature) runs `path-patterns` on code spans that name a path or a glob, and on code spans that do not.
- [`resolve-refs.feature`](resolve-refs.feature) runs `resolve-refs` on relative, root, GitHub and site links, and on code spans that name files, globs and tool outputs.
- [`link-problems.feature`](link-problems.feature) runs `link-problems` on links and code spans that name missing paths, and on site pages with links to repository files outside the site.
