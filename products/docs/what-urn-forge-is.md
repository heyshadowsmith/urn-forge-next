# What URN Forge is

URN Forge lets a person govern a capability through a short contract instead of reviewing its code.

## The rule

Intent is the gold.
The capability domain contract is how you structure it.
All code is disposable.

## The problem

When code is the source of truth, agents guess at intent and weaken tests to make builds pass.
Documentation rots, and schemas drift from the code.
Business rules trapped in one language make every move to a new platform a rewrite.

## What you own

You own and review short contracts of a capability.
Each contract has a permanent name, a URN such as `urn:domain:billing:invoice`.
Each part of a contract says what it means, so that agents know the intent behind it.

## What URN Forge makes

URN Forge compiles each contract into:

- the boundaries that check the data before the core runs
- empty functions for the core, which a coding agent completes
- the tests that grade the core

The core stays pure, with no I/O, no database, no network and no clock.
When a generated file is wrong, you fix the contract or the compiler, never the file.
You can throw away any implementation and generate it again from its contract.
