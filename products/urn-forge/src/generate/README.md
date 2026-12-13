# URN Forge Value Generator

This directory contains the value generator, which gives no values for a rule with a body when the caller passes no checker.

## Contents

- [`generate.ts`](generate.ts) gives a value that a type accepts, the last value accepted and the first value refused by each rule, and inputs near guard literals.
- [`regex.ts`](regex.ts) reads an I-Regexp ([RFC 9485](https://www.rfc-editor.org/rfc/rfc9485)), lists the strings that it accepts from the shortest up and turns it into a JavaScript regular expression.
