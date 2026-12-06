# What URN Forge is

URN Forge lets a person own a short contract of business rules, and proves that the code that coding agents write keeps it.

## Who it is for

Coding agents are the main user of URN Forge.
They run its commands and read its messages, so each message tells an agent what to do next.
A person owns one thing: the contract.

## The problem

A type can say what shape an answer has, but not which business rule it must keep.
An agent that writes the code also writes the tests, so passing tests do not prove much.
A person cannot read each line that agents write, and a change can weaken a rule without a sign in the diff.

## What you own

You write and review a short contract of the rules.
URN Forge makes the types and the tests of the contract from it, and checks the code against it in CI.
When the code or the contract changes, you review the contract and its changes, not each line of code.

## What URN Forge does not do

- It does not write the code that does the work.
- It is not a server, a runtime or a hosting service.
- It does not use a database, a network or a clock.
- It works with TypeScript only.
