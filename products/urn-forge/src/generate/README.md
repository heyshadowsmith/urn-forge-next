# URN Forge Value Generator

This directory contains the reference evaluator of bodies and the value generator, which gives no values for a rule with a body without a checker.

## Contents

- [`evaluate.ts`](evaluate.ts) calculates the answer of each body from its model, without the emitted code, so that a test can check the emitter.
- [`generate.ts`](generate.ts) gives accepted values, edge values for each rule, inputs near guard literals, and seeded random inputs for the property run.
- [`regex.ts`](regex.ts) reads an I-Regexp ([RFC 9485](https://www.rfc-editor.org/rfc/rfc9485)), lists the strings that it accepts from the shortest up and turns it into a JavaScript regular expression.
