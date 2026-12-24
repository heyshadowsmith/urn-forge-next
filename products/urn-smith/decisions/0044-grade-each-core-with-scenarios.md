# 0044: Grade each core with scenarios

Status: amended by 0084

Date: 2026-12-12

PR: [#154](https://github.com/heyshadowsmith/urn-forge-next/pull/154)

## Context

[Decision 0001](0001-govern-capabilities-through-contracts.md) says that URN Forge compiles a contract into the tests that grade the implementation.
It also says that agents write the implementation until the tests pass.
The build writes the boundaries and a stub of the implementation ([decision 0030](0030-compile-each-body-and-leave-the-rest-to-hand-code.md)), but nothing grades the core.

Each tool with a domain contract keeps the test cases of its contract in Node tests ([decision 0036](0036-move-a-tool-contract-to-a-domain-contract.md)).
No check connects these test cases to the contract.
A test is useful only when it can fail on an incorrect implementation.
The contract already decides which rule refuses a value, which output a guard picks, and the value of a compiled body.

## Options considered

- Cucumber: Cucumber with its own config would put a second tool, its own output and a supply-chain risk beside URN Forge.
- Coverage everywhere: Coverage on every domain at once would fail the check of every contract that has no features yet.
- Waiver list: A waiver list for mutants would let an agent hide a weak scenario.
- Emitted oracle: Expected answers from the emitted code would test that code against itself.

## Decision

A domain can have a `<domain>.features/` folder beside its contract, with one `<operation>.feature` file for each operation.
A feature file uses only these five steps, and names each operation, definition and rule by its URN:

- `When I run "<operation>" with:`
- `Then the output is "<output>":`
- `Then the input is refused by "<rule>"`
- `When I check a "<definition>" with:`
- `Then the value is refused by "<rule>"`

[Decision 0047](0047-expect-a-run-to-fail.md) adds a sixth step, `Then the run fails`, and lets the property run accept a failure in the name of the operation.
[Decision 0080](0080-expect-an-output-with-no-value-in-a-scenario.md) adds a seventh step for an output with no value, and extends the stubs and the coverage to such an output.
[Decision 0081](0081-name-an-operation-in-each-guard.md) asks for a true and a false scenario of each operation that a guard names.
[Decision 0082](0082-ask-for-a-scenario-that-each-rule-refuses.md) asks for a scenario that each rule refuses, and extends the stubs and the coverage to rules.

A value is a YAML doc string.
The doc string `none` gives the value `none`.
An empty doc string is a hole that the agent fills.

`urn-forge test <file or folder>...` reads each folder that holds the contract, its generated file, its implementation and its features.
It runs three gates on each operation, in this order:

1. The scenarios run against the implementation, through the generated code.
2. The property run gives the implementation 100 generated inputs from a seed.
   The seed comes from the URN and the version of the contract.
   The property run fails when the implementation throws or gives an output that breaks an output rule.
3. The mutation gate makes small changes to the implementation, and fails on a change that no scenario catches.

The test of each operation stops at the first gate that fails.
[Decision 0094](0094-reach-more-inputs-in-the-property-run.md) also makes inputs from the scenarios in the property run, and warns about too few inputs.
`urn-forge check` also reports each problem of the features that it can find without an implementation.

`urn-forge build` writes a scenario stub one time, as it writes the stub of the implementation.
The stub has a scenario for each output with a value, in each operation whose body is `none`.
It also has a scenario for each operation with a compiled body.
The generator gives the input of each scenario, and the expected value is a hole.
When the generator finds no input, the input is a hole too.

For coverage, each output with a value, in each operation whose body is `none`, must have a filled scenario.
Each operation with a compiled body must also have a filled scenario.
[Decision 0084](0084-keep-implementation-out-of-contracts.md) changes this: no operation has a compiled body, so the rules `body-disagrees` and `uncovered-body` are gone.
Coverage applies only to a domain that has a features folder.
The generator also makes the scenarios whose expected value the contract decides.
Such a scenario gives a value that a rule refuses, the output that a guard picks, or the value of a compiled body.
These generated scenarios run only in URN Forge's own tests, with expected values from a reference evaluator of bodies.

Each problem is an error, and is a rule of the domain contract `urn:urn-forge:scenario-checking`:

| Problem | Place |
| --- | --- |
| `unknown-step`, `scenario-shape`, `unfilled-scenario`, `unfilled-input`, `scenario-breaks-contract` | The line of the step |
| `scenario-failed`, `contract-violation`, `implementation-returns`, `body-disagrees` | The line of the scenario |
| `uncovered-output`, `uncovered-body`, `property-failed` | The path of the operation in the contract |
| `implementation-present` | The implementation file, once |
| `surviving-mutant` | The line of the change in the implementation |

`test` prints each problem as `<place> error <rule URN>: <message>`, then a line `  fix: <fix>`.
The fix of `body-disagrees` tells the agent to stop and ask the person who owns the contract.
A surviving mutant has no waiver.
Each target has its own mutator.
The mutator of TypeScript uses the TypeScript compiler API, and `typescript` is a peer dependency of the product.

## Consequences

Scenarios, a property run and a mutation gate grade a core, not hand-written Node tests.
A person reviews only the scenarios that state what the contract cannot decide.
A domain with no features folder gets no coverage problems until it has one.
The examples have no core to grade, because their hand-written operations give no value.
A problem of a feature file has a line, so test prints it as file:line, unlike the file#path of check.
Each problem of test comes with a fix line that tells the agent what to change.

## Code

- [`products/urn-smith/fixtures/scenarios/grading.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/fixtures/scenarios/grading.contract.yaml)
- [`products/urn-smith/src/cli-test.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/cli-test.test.ts)
- [`products/urn-smith/src/value-generator/suite.test.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/value-generator/suite.test.ts)
