# doctor

This directory contains the check that finds a missing tool or setting that the repository needs.

## Contents

- [`cli.ts`](cli.ts) runs the check, prints the result and exits with 1 when a required tool or setting fails the check.
- [`doctor.ts`](doctor.ts) checks Node.js, Vale, the GitHub CLI and the `vercel.json` file of each docs site, and compares versions through [the doctor contract](../../products/urn-forge/contracts/urnforge/doctor.domain-contract.yaml).
- [`doctor.gen.ts`](doctor.gen.ts) and [`doctor.core.gen.ts`](doctor.core.gen.ts) hold the boundary and the signatures that URN Forge builds from that contract.
- [`doctor.core.ts`](doctor.core.ts) holds the logic of each derivation of that contract.
