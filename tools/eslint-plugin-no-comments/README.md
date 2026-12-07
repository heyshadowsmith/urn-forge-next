# eslint-plugin-no-comments

This directory contains the ESLint plugin that bans comments in code and YAML files, to obey [decision 0007](../../knowledge/decisions/0007-ban-code-comments.md).

## Contents

- [`index.ts`](index.ts) holds the `no-comments` rule, which reports each comment except a shebang and removes it as a fix.
- [`generated.test.ts`](generated.test.ts) checks that a doc comment passes in a generated file, as [decision 0025](../../knowledge/decisions/0025-allow-doc-comments-in-generated-files.md) allows, and fails in any other file.
