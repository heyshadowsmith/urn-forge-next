# What URN Forge is

URN Forge lets a person govern a capability through a contract instead of reviewing its code.

## The source of truth

The contract of a capability is the source of truth.
You can delete the code and generate it again from the contract.

## The problem

When code is the source of truth, agents guess at intent and weaken tests to make builds pass.
Documentation rots, and schemas drift from the code.
Rules trapped in one language make every move to a new platform a rewrite.

## What you own

You own and review contracts of a capability.
Everything in a contract has a permanent name, a URN such as `urn:acme:invoice-management`.
Each part of a contract says what it means, so that agents know the intent behind it.

## What URN Forge makes

URN Forge compiles each contract into:

- the boundaries that check the data before the core runs
- empty functions for the core, which a coding agent completes
- the tests that grade the core

The core stays pure, with no I/O, no database, no network and no clock.
When a generated file is wrong, you fix the contract or the compiler, never the file.
