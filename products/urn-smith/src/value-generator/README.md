# URN Smith Value Generator

This directory contains the reference evaluator, the value generator and the helpers that compare the emitted code with the evaluator.

## Contents

- [`agreement.ts`](agreement.ts) builds each contract set with the implementation of each fixture, loads the emitted code and compares it with the reference evaluator.
- [`reference-evaluator.ts`](reference-evaluator.ts) checks values and picks outputs from the model and the implementation, gives each issue its rule and path, and names the operation of each refusal.
- [`budget.ts`](budget.ts) stops the work that makes inputs when its time budget is spent, which is 10 seconds for each operation.
- [`value-generator.ts`](value-generator.ts) gives accepted values, rule edges, guard inputs and seeded random inputs, but must have a checker for a rule that the contract declares.
- [`regex.ts`](regex.ts) reads an I-Regexp ([RFC 9485](https://www.rfc-editor.org/rfc/rfc9485)), lists the strings that it accepts with the shortest first, and changes it into a JavaScript regular expression.
