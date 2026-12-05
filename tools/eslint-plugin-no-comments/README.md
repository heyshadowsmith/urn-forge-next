# eslint-plugin-no-comments

This directory contains the ESLint plugin that bans comments in code and YAML files, to obey [decision 0007](../../knowledge/decisions/0007-ban-code-comments.md).

## Contents

- [`index.ts`](index.ts) holds the `no-comments` rule, which reports each comment except a shebang and removes it as a fix.
