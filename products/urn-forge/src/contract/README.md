# URN Forge Domain Contracts

This directory contains the code that reads a domain contract file.

## Contents

- [`check.ts`](check.ts) checks a value against a definition of the contract language, reads `none` as empty, and names each problem by its URN.
- [`decimal.ts`](decimal.ts) holds the exact decimal that each number of a contract becomes.
- [`header.ts`](header.ts) reads a domain contract file, and checks its name, its header and its definitions.
- [`language.ts`](language.ts) holds the definitions and rules of the contract language that the checks know so far, rule uses and their bounds included.
- [`read.ts`](read.ts) reads the YAML of a contract file, refuses flow style, and reads each number as an exact decimal from its source text.
