# 0004: Limit "never the file" to generated files

Status: amended by 0068

Date: 2026-12-07

PR: [#80](https://github.com/heyshadowsmith/urn-forge-next/pull/80)

## Context

Decision 0001 says that to correct a generated file, you change its contract or the compiler, never the file.
The build now writes the generated files and the implementation file of the agent.
The agent writes the logic of each derivation in its implementation file.
The rule needs a scope that leaves the agent a file of its own.

## Options considered

- A gen marker on every emitted file: The agent would have no file of its own to write the core in.
- The core between markers in the signature file: Agent code and generated code in one file make each rebuild risky.
- Overwrite the core file when a signature changes: A rebuild would erase the work of the agent.

## Decision

"Never the file" covers each file with a `gen` marker in its name, such as `invoice.gen.ts` and `invoice.core.gen.ts`.
The build rewrites each of those files on every run.
The build creates the implementation file of the agent, such as `invoice.implementation.ts`, from its signature file when no such file exists.
The build never writes an implementation file that exists, so the agent owns it from then on.

## Consequences

An edit to a file with a gen marker is lost on the next build.
A signature change fails the type check of the core file until the agent updates it.
To start a core file over, delete it and build again.

## Code

- [`src/emit/typescript/write.ts`](../src/emit/typescript/write.ts)
