# doctor

This directory contains the check that finds a missing tool or setting that the repository needs.

## Contents

- [`cli.ts`](cli.ts) runs the check, prints the result and exits with 1 when a required tool or setting fails the check.
- [`doctor.ts`](doctor.ts) checks Node.js, Vale, the GitHub CLI and the `vercel.json` file of each docs site.
