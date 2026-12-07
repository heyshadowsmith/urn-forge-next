# URN Forge Expressions

This directory contains the code that reads the expression of an invariant or a precondition.

## Contents

- [`tokenize.ts`](tokenize.ts) splits an expression into numbers, strings, names and symbols, and gives each one its position.
- [`decimal.ts`](decimal.ts) adds, subtracts, multiplies and compares exact decimals, with no binary floating point.
- [`parse.ts`](parse.ts) parses the tokens into a typed tree by the grammar of the expression language, or gives the position of the first problem.
