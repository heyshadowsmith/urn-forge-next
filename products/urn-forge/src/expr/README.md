# URN Forge Expressions

This directory contains the code that reads the expression of an invariant or a precondition.

## Contents

- [`sound.ts`](sound.ts) checks that a parsed expression reads only declared fields, gives each operator operands of the right types, and gives a boolean.
- [`tokenize.ts`](tokenize.ts) splits an expression into numbers, strings, names and symbols, and gives each one its position.
- [`decimal.ts`](decimal.ts) adds, subtracts, multiplies and compares exact decimals, with no binary floating point.
- [`evaluate.ts`](evaluate.ts) evaluates a parsed expression on a record, and tells whether the rule holds.
- [`parse.ts`](parse.ts) parses the tokens into a typed tree by the grammar of the expression language, or gives the position of the first problem.
