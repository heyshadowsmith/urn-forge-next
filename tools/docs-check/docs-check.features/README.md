# docs-check Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:docs-check`, with the scenarios that `urn-smith test tools/docs-check` runs against the core.

## Contents

- [`parse-doc.feature`](parse-doc.feature) runs `parse-doc` on frontmatter, fences, links, images and code spans, and on Windows line ends.
- [`doc-blocks.feature`](doc-blocks.feature) runs `doc-blocks` on headings, paragraphs, lists, tables and other blocks, and on where each block ends.
- [`plain-text.feature`](plain-text.feature) runs `plain-text` on links, code, emphasis, list and heading marks, punctuation and other writing systems.
- [`docs-comment.feature`](docs-comment.feature) runs `docs-comment` with no gaps, in shadow mode, and with gaps in groups below the title of each rule.
