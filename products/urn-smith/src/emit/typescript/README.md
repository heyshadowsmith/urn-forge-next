# URN Smith TypeScript Emitter

This directory contains the emitter that turns the model of each domain contract into TypeScript.

## Contents

- [`build.ts`](build.ts) builds domain contracts into a folder, copies each `COPIED_FILES` file from the [own contracts folder](../../contracts/README.md) into it, and writes each missing implementation stub.
- [`emit.ts`](emit.ts) writes the `<domain>.generated.ts` file and the stub `<domain>.implementation.ts` file of a contract, and the text of each `OWN_CONTRACT_FILES` file that the build checks.
- [`context.ts`](context.ts) writes the type, the schema, the value, the doc comment and the rule checks of each part that a file names.
- [`definitions.ts`](definitions.ts) writes a branded Valibot schema and a written-out type for each definition, and the metadata of each rule.
- [`operations.ts`](operations.ts) writes the function of each operation, which parses and freezes its input and parses its output, each `<name>OutputName` function and the implementation interface.
- [`names.ts`](names.ts) makes the generated names of a contract, lists them for the emitter and the check, and splits each URN into its parts.
- [`time-zone-use.ts`](time-zone-use.ts) tells whether a folder uses time zones, and whether a domain lacks the time zone data that it needs.
- [`write.ts`](write.ts) writes only files with a `gen` marker, and writes an implementation file only when no file is at its path.
