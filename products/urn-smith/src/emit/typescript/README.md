# URN Smith TypeScript Emitter

This directory contains the emitter that turns the model of each domain contract into TypeScript.

## Contents

- [`emit.ts`](emit.ts) writes the `<domain>.generated.ts` file and the stub `<domain>.implementation.ts` file of a contract, and the text of the generated file of each own contract.
- [`context.ts`](context.ts) writes the type, the schema, the value, the doc comment and the rule checks of each part that a file names.
- [`definitions.ts`](definitions.ts) writes a branded Valibot schema and a written-out type for each definition, and the metadata of each rule.
- [`operations.ts`](operations.ts) writes the function of each operation, which parses and freezes its input and parses its output, each `<name>OutputName` function and the implementation interface.
- [`names.ts`](names.ts) makes the generated names of a contract, and lists them for the emitter and the check.
- [`part-name.ts`](part-name.ts) splits a URN into its parts, and writes a name in camel case or Pascal case.
- [`time-zone-use.ts`](time-zone-use.ts) tells whether the generated file or the implementation of a domain uses time zones.
- [`plan.ts`](plan.ts) gives the text of each file that a build writes, the name of each file that it copies, and the problems of the set.
