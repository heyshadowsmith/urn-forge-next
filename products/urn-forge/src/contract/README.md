# URN Forge Domain Contracts

This directory contains the code that reads a domain contract file.

## Contents

- [`check.ts`](check.ts) checks a value against a definition of the contract language, and names each problem by its URN.
- [`header.ts`](header.ts) reads a domain contract file, and checks its name, its header and its definitions.
- [`language.ts`](language.ts) holds the definitions and rules of the contract language that the checks know so far.
