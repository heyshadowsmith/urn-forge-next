# What URN Smith is

URN Smith lets a person control a domain through its domain contract, with no review of its code.

## The source of truth

The domain contract is the source of truth.
You can delete the code and generate it again from the contract.

## The problem

When code is the source of truth, agents guess the intent and weaken tests to make builds pass.
The documentation becomes incorrect, and the schemas become different from the code.
When the rules are in the code of one language, each move to a new platform is a rewrite.

## What you own

You own and review the domain contracts.
Everything in a contract has a permanent name, a URN such as `urn:acme:invoice-management`.
Each part of a contract says what it means, so that agents know the intent behind it.
A contract says what goes in, what comes out and which rules hold, and never holds the implementation.

## What URN Smith makes

The [`generate` commands](domain-typescript.md#generate-the-files) write these files from a set of domain contracts:

- a branded Valibot schema and a type for each definition, which check the data before the implementation runs
- a function for each operation, which checks the input, calls the implementation and checks the output
- the stub of the implementation, in which each operation that you must write throws an error until you replace it
- a feature file for each operation, with scenarios in which you write each value that an output must have

The [`verify` command](feature-files.md#the-verify-command) grades the implementation with the scenarios, a property run and a mutation gate.

The implementation stays pure, with no I/O, no database, no network and no clock.
When a generated file is incorrect, you fix the contract or the compiler, never the file.
