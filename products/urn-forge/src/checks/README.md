# URN Forge Referential Checks

This directory contains the checks of the references between the parts of a contract, which the meta-schema cannot check.

## Contents

- [`structure.ts`](structure.ts) runs checks 1 to 4, and gives each finding with its check number and the path where it occurs.
- [`references.ts`](references.ts) runs checks 5 and 6, on derivation inputs and emitted events, and gives each finding in the same form.
