# Feature Files

A feature file holds the scenarios of one operation of a domain, and `test` runs them against the core of the domain.

[Decision 0044](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/decisions/0044-grade-each-core-with-scenarios.md) tells how feature files and the `test` command must work.

## The features folder

The feature files of a domain are in a `<domain>.features/` folder beside its `<domain>.contract.yaml` file.
Each file in that folder whose name ends with `.feature` is a feature file.
The commands read the features folder of each contract only when the set of contracts has no error.

## Scenario stubs

When the `build` command succeeds, it writes a scenario stub into the out folder for each operation that has an output with a value.
It skips each operation that is the check of a rule.
The path of the stub of an operation is `<name>.features/<operation>.feature`, where `<name>` is the name of the contract file before its `.contract` suffix.
The build writes a stub only when no file is at its path, so it never replaces a stub that you edit.
When the out folder is the folder of the contract, the stubs go into its [features folder](#the-features-folder).

A stub holds one scenario for each output with a value.
An output with no value has no scenario, because the contract alone sets that output.
Each scenario has a `When I run` step and a `Then the output is` step:

- The When step holds a generated input as YAML, for which the guards of the operation select the output.
- The Then step holds an empty doc string, so `check` reports `unfilled-scenario` until you write the expected value.

The When step holds an empty doc string when the guards select the output for no generated input.
It also holds an empty doc string when the files in the out folder cannot load.
This occurs, for example, when Node.js cannot find Valibot from that folder.
In these two conditions, `check` reports `unfilled-input` until you write an input.

## The parts of a feature file

A feature file holds these lines:

- one `Feature:` line with the name of the feature, as the first line that is not empty.
- lines of free text about the feature, after the `Feature:` line and before the first scenario.
- a `Scenario:` line with the title of each scenario.
- one When step and one Then step in each scenario.
- a doc string after each step that has a value.

The commands ignore empty lines and the indent of each line.

The five steps are these:

- `When I run "<operation URN>" with:`, with the input as a doc string.
- `When I check a "<definition URN>" with:`, with the value as a doc string.
- `Then the output is "<output>":`, with the expected value as a doc string.
- `Then the input is refused by "<rule URN>"`, with no doc string.
- `Then the value is refused by "<rule URN>"`, with no doc string.

Each URN names an operation, a definition or a rule of the domain, or of a contract in its `uses`.

A doc string starts on the line after its step, with a `"""` line, and ends at the next `"""` line.
The commands remove the indent of the opening `"""` line from each line of the doc string.
An empty doc string is a hole that an agent fills.

For example:

```gherkin
Feature: double
  Two times n.

  Scenario: Two times 2 is 4
    When I run "urn:acme:grading:operation:double" with:
      """
      n: 2
      """
    Then the output is "result":
      """
      4
      """
```

## The problems of a feature file

The commands report each of these problems at a line of the feature file:

- `unknown-step` at a line in a scenario when that line is not one of the five steps.
- `unknown-step` at a step when its URN does not name a part of the correct sort for that step.
- `unknown-step` at the first line that is not empty, when that line is not a `Feature:` line.
- `scenario-shape` at a second When step, at a Then step before a When step, and at a second Then step.
- `scenario-shape` at the `Scenario:` line of a scenario that has fewer than two steps.
- `scenario-shape` at line 1 of a feature file without a scenario.
- `scenario-shape` at the opening line of a doc string that has no closing `"""` line.

After one of these problems, the commands ignore the other lines of that scenario.
After a doc string without a closing line, they ignore the other lines of the file.
Then the parse of the `feature` definition runs the scenario rules of the [scenario-checking contract](domain-contracts.md#the-scenario-checking-contract) on each of the other scenarios:

- `scenario-shape` at the When step when that step has no doc string, or else at the Then step.
  A `When I check` step must have a `Then the value is refused by` step, and a `When I run` step must have one of the other two Then steps.
- `unfilled-input` at the When step.
- `unfilled-scenario` at the Then step.

Each problem is an error, with the message and the fix of its rule in the scenario-checking contract.

## The values of a scenario

The commands check the values of each scenario.
They check only the scenarios that pass the checks above, so a scenario with a problem does not stop the other scenarios of its file.
They read each doc string as YAML.

For a scenario with a `When I run` step and a `Then the output is` step, they report these problems:

- `scenario-breaks-contract` at the When step when the input is not YAML or does not pass the input type of the operation.
- `scenario-breaks-contract` at the Then step when the operation has no output of that name.
- `scenario-breaks-contract` at the Then step when the expected value is not YAML or does not pass the value type of the output.

For a scenario with a `When I check` step and a `Then the value is refused by` step, they check the value against the definition.
The scenario passes when the definition refuses the value and the named rule is one of the rules that refuse it.
They report these problems:

- `scenario-breaks-contract` at the When step when the value is not YAML.
- `scenario-breaks-contract` at the Then step when the definition accepts the value.
- `scenario-breaks-contract` at the Then step when the definition refuses the value, but the named rule is not one of the rules that refuse it.

For a scenario with a `When I run` step and a `Then the input is refused by` step, they check the input against the input type of the operation.
When the input type refuses the input, the scenario passes when the named rule is one of the rules that refuse it.
When the input type accepts the input, only the `test` command continues, as [The run of a scenario](#the-run-of-a-scenario) tells.
They report these problems:

- `scenario-breaks-contract` at the When step when the input is not YAML.
- `scenario-breaks-contract` at the Then step when the input type refuses the input, but the named rule is not one of the rules that refuse it.

To check a value, the commands load the `<Name>Schema` exports of the `<domain>.gen.ts` files and the `runtime.ts` file beside the contract.
Thus, these checks work only when the files that `build` writes are beside the contract.
When these files cannot load, `check` skips the checks.

## The run of a scenario

After these checks, the `test` command runs each scenario with a `Then the output is` step.
It gives the checked input of the scenario to the generated function of its operation.
That function calls the core.
The `test` command reports these problems:

- `core-missing` at the `<domain>.core.ts` path, one time, when the core throws a `Failure` with `is not written yet` for one or more scenarios.
- `core-missing` at the `<domain>.core.ts` path when the generated file or `runtime.ts` cannot load and that file is not there.
- `core-threw` at the `<domain>.core.ts` path when the generated file or `runtime.ts` cannot load and that file is there.
- `contract-violation` at the `Scenario:` line when the run throws a `Failure` with issues of rules.
- `core-threw` at the `Scenario:` line when the run throws a different error.
- `scenario-failed` at the `Scenario:` line when the run gives an output that is different from the output of the Then step.
- `contract-violation` at the `Scenario:` line when the value of the output does not pass the value type of the output.
- `scenario-failed` at the `Scenario:` line when the value of the output is not the expected value.

The `test` command compares two decimals by their value.
It compares lists item by item, and objects key by key.
An output with no value passes when the run gives that output.

The `test` command also runs each scenario with a `Then the input is refused by` step, when the input type accepts the input.
It gives that input to the generated function of the operation.
That function checks the rules of the operation before it calls the core.
The scenario passes when the call throws a `Failure` with an issue of the named rule.
When the call does not throw such a `Failure`, the `test` command reports `scenario-breaks-contract` at the Then step.
The `check` command does not call the operation, so it reports no problem for such a scenario.

## The check and test commands

The `check` command reports the problems of the feature files after the problems of the contracts, as [The check command](domain-contracts.md#the-check-command) tells.
The `test` command gets files and folders as the `check` command does:

```sh
node products/urn-forge/src/cli.ts test products/urn-forge/fixtures/scenarios
```

The `test` command does what `check` does without `--strict`, and then it runs the scenarios as [The run of a scenario](#the-run-of-a-scenario) tells.
When `test` gets `--strict`, it prints the usage and exits with 2.

Each command prints each problem of a feature file as two lines.
The first line starts with the file and the line number, and the second line gives the fix:

```text
products/urn-forge/fixtures/scenarios/grading.features/triple.feature:5 error urn:urn-forge:scenario-checking:rule:unknown-step: Must be one of the five steps and name a known part by its URN
  fix: Write the step as one of the five steps, with the full URN of a known part
```

A problem at the `<domain>.core.ts` path has no line number.
Each command exits with 1 when a feature file or a core has a problem.
