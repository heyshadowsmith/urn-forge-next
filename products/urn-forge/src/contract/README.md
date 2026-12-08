# URN Forge Domain Contracts

This directory contains the code that reads a domain contract file.

## Contents

- [`check.ts`](check.ts) checks a value against a definition of the contract language, reads `none` as empty, and names each problem by its URN.
- [`decimal.ts`](decimal.ts) holds the exact decimal that each number of a contract becomes.
- [`header.ts`](header.ts) reads a domain contract file, checks its name and its shape, and then resolves the names in its types.
- [`language.ts`](language.ts) holds the definitions and rules of the contract language that the checks know so far, rule uses and their bounds included.
- [`read.ts`](read.ts) reads the YAML of a contract file, refuses flow style, and reads each number as an exact decimal from its source text.
- [`type-names.ts`](type-names.ts) resolves each name in a type, and checks the type arguments of each generic definition.
