# URN Forge Schema Check

This directory contains the code that checks a loaded contract against the meta-schema.

## Contents

- [`check.ts`](check.ts) validates a contract with Ajv for JSON Schema draft 2020-12, and gives each error with the path where it occurs.
