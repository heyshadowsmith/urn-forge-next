# no-comments Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:no-comments`, with the scenarios that `urn-smith test tools/eslint-plugin-no-comments` runs against the compiled bodies and the implementation.

## Contents

- [`find-comments.feature`](find-comments.feature) runs `find-comments` on TypeScript and YAML sources with comments, with none, and with strings, regular expressions, templates and scalars that only look like comments, and checks a language with no parser.
- [`has-comments.feature`](has-comments.feature) runs `has-comments` on a YAML file with a comment and on one without.
- [`has-generated-file-name.feature`](has-generated-file-name.feature) runs `has-generated-file-name` on generated, plain and old file names, and on names and folders that only look generated.
- [`language-of.feature`](language-of.feature) runs `language-of` on TypeScript, module, workflow and contract names, and on a TypeScript name with a YAML extension inside it.
- [`lint.feature`](lint.feature) runs `lint` on a file with a comment, which it flags, a generated file, which it skips, and a file with no comment.
