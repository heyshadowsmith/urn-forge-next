# Feature files

A feature file holds the scenarios of one operation, one rule or one area of definition checks, and [the commands](#the-commands-of-a-domain) grade the implementation with them.

## The features folder

The feature files of a domain are in a `<domain>.features/` folder beside its `<domain>.contract.yaml` file.
Each file in that folder whose name ends with `.feature` is a feature file.
The commands read the features folder of each contract only when the set of contracts has no error.
The `generate scenario-stubs` command writes this folder with the [scenario stubs](#scenario-stubs).

A contract that needs scenarios must have a features folder with at least one feature file.
Without it, `check scenarios`, `check coverage`, `test scenarios` and `challenge scenarios` report that the folder breaks `scenarios-present`.
A contract with no operation and no rule with a check of its own needs no features folder.

## Scenario stubs

The `generate scenario-stubs` command writes a scenario stub into the out folder for each operation and for each rule:

```sh
npx urn-smith generate scenario-stubs --out my-examples my-examples
```

The out folder must hold the current [generated files](domain-typescript.md#generate-the-files) and an implementation file.
When one of them is not there, is old or does not load, the command reports it and writes no scenario stub for that contract.

The path of the scenario stub of an operation is `<name>.features/<operation>.feature`, where `<name>` is the name of the contract file before its `.contract` suffix.
The command writes a scenario stub only when no file is at its path, so it never replaces a scenario stub that you edit.
It prints a line that starts with `kept` for each features folder that already has scenario stubs.
The scenario stub of a rule is at the path of its check, such as `total-check.feature`.
The command writes it in place of a stub of the check, and skips it when a feature file in the folder already has a step that names the rule as the one that refuses.
When two rules have the same check, the command writes the scenario stub of the first rule only.
The command writes no scenario stub for a rule whose check is an operation of another contract.
When the out folder is the folder of the contract, the scenario stubs go into its [features folder](#the-features-folder).

A scenario stub holds one scenario for each output of the operation.
Each scenario has a `When I run` step and a `Then the output is` step:

- The When step holds a generated input as YAML.
  When the operation has two or more outputs, [the implementation picks the input](#inputs-from-the-implementation).
  Each decimal in it has its exact digits and no exponent.
  In the input of an operation with type parameters, each parameter has the first kind that it allows and that the command can make, and `any` gives a decimal.
- The Then step of an output with a value holds an empty doc string.
  The `check scenarios` command reports that the step breaks `filled-scenario` until you write the expected value.
- The Then step of an output with no value has no doc string, so you have nothing to write there.

The scenario stub of an operation in the `transitions` of a [lifecycle](domain-contracts.md#lifecycles) holds one scenario for each `from` state, in place of the one for the output that gives the subject.
Each title ends with the state, such as `deactivate-account gives done from active`.
The When step holds a generated input in that state, also when the operation has two or more outputs.
When the implementation is ready, the operation gives that output for the input.
When the command finds no such input, the When step holds an empty doc string, and a line before the first scenario names the state:

```text
The build found no input from waiting that the code gives collected for. For each one that it tried, the code gives refused
```

That can be a mistake in the implementation.

The scenario stub of an operation that a [guard](domain-contracts.md#operations) names holds two scenarios, one that expects `true` and one that expects `false`.
The Then step of each holds its answer, and the When step holds an empty doc string.

### Inputs from the implementation

When an operation has two or more outputs, only the implementation knows which input gives each output.
Once the implementation is ready, the command runs it on many generated inputs and keeps the first input that leads to each output:

- For an output with a value, the When step holds that input, and you write the expected value.
- For an output with no value, and for the answers of an operation that a guard names, the When step holds an empty doc string.
  A line before the first scenario shows the input for each answer.

```text
Inputs for the scenarios below. The code picked them, so check each answer against the contract before you use one:
refused: { n: 0 }
```

The second kind stays empty, because the scenario would be complete with the input in it.
It would then say only that the code does what the code does.
When the command finds no input for an output, the When step holds an empty doc string.

When the implementation is not ready, the scenario stub gives one valid input in one line before its first scenario:

```text
Example input: { shape: { kind: "circle", radius: 0 } }
```

To use the example, copy it into a When step and change it until the operation gives the output of that scenario.
The commands ignore this line, as they ignore all free text.

When the input must keep a rule whose check is not written yet, the command cannot find a valid input.
The When step then holds an empty doc string, and the scenario stub gives an example that can break that rule.
For an operation of a lifecycle, the When step can hold the example itself, with a note that names the rule.
A line for each such rule follows the example.

When the command finds no input at all, the scenario stub says so before its first scenario.
It names the rules that the first generated value breaks, or says that the command could make no value of the input type.

### The scenario stub of a rule

The scenario stub of a rule holds one scenario, with a generated value or input that the rule refuses:

- When a rule has the severity `warning`, the scenario runs the check of the rule and expects `false`, because no parse refuses such a value.
- When a definition of the contract without type parameters uses the rule, the scenario has a `When I check a` step and a `Then the value is refused by` step.
- When only an operation uses the rule for its input, the scenario has a `When I run` step and a `Then the input is refused by` step.
- In each other case, the scenario runs the check of the rule and expects `false`.

When a guard names the check of a rule, that check gets the scenario stub of a condition, and the rule gets no other.

The When step holds an empty doc string when the command finds no value that the rule refuses.
A line before the scenario gives the cause:

- The check of the rule is not written yet.
  Write it, delete the scenario stub and run the command again.
- The check gives `true` for each value or input that the command made.
- The command could make no value of the type.

The When step also holds an empty doc string when the scenario stub runs the check of the rule.

When the command cannot make the inputs of the operation within the [time budget](#the-time-budget), the When step also holds an empty doc string.
Then the command warns that `<contract>#/operations/<name>` or `<contract>#/rules/<name>` breaks `inputs-in-time`.
It still writes its files and exits with 0.
A later run does not fill the empty doc string, because the command never replaces a scenario stub.
To get a generated input, correct the cause, delete the scenario stub and run the command again.
Until you write an input, `check scenarios` reports that the When step breaks `filled-input`.

## The parts of a feature file

A feature file holds these lines:

- one `Feature:` line with the name of the feature, as the first line that is not empty.
- lines of free text about the feature, after the `Feature:` line and before the first scenario.
- a `Scenario:` line with the title of each scenario.
- one When step and one Then step in each scenario.
- a doc string after each step that has a value.

The commands ignore empty lines and the indent of each line.

The eight steps are these:

- `When I run "<operation URN>" with:`, with the input as a doc string.
- `When I check a "<definition URN>" with:`, with the value as a doc string.
- `Then the output is "<output>":`, with the expected value as a doc string, for an output with a value.
- `Then the output is "<output>"`, with no colon and no doc string, for an output with no value.
- `Then the input is refused by "<rule URN>"`, with no doc string.
- `Then the value is refused by "<rule URN>"`, with no doc string.
- `Then the run fails`, with no URN and no doc string.
- `Then the run fails with the reason "<reason>"`, with no doc string.

Thus, `Then the output is "refused"` expects an output whose `value` is `none` in the contract.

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

The `check scenarios` command reports each of these problems at a line of the feature file:

- A line in a scenario breaks `known-step` when that line is not one of the eight steps.
- A step breaks `known-step` when its URN does not name a part of the correct section for that step.
- The first line that is not empty breaks `known-step` when that line is not a `Feature:` line.
- A second When step, a Then step before a When step, and a second Then step break `scenario-shape`.
- A `Then the output is` step with a colon breaks `scenario-shape` when the contract gives the output no value.
- A `Then the output is` step with no colon breaks `scenario-shape` when it has a doc string, or when the contract gives the output a value.
- The `Scenario:` line of a scenario that has fewer than two steps breaks `scenario-shape`.
- Line 1 of a feature file without a scenario breaks `scenario-shape`, also when the file is empty.
- The opening line of a doc string that has no closing `"""` line breaks `scenario-shape`.

After one of these problems, the command ignores the other lines of that scenario.
After a doc string without a closing line, it ignores the other lines of the file.
Then the parse of the `feature` definition runs the scenario rules of the [scenario-checking contract](domain-contracts.md#the-scenario-checking-contract) on each of the other scenarios:

- The When step breaks `scenario-shape` when that step has no doc string, or else the Then step breaks it.
  A `When I check` step must have a `Then the value is refused by` step, and a `When I run` step must have one of the other five Then steps.
- The When step breaks `filled-input` when its doc string is empty.
- The Then step breaks `filled-scenario` when its doc string is empty.

Last, the Then step of a `When I run` scenario breaks `listed-transition` when it expects a change of state that no [lifecycle](domain-contracts.md#lifecycles) lists.
A new value must start in an `initial` state.
The message gives the states that the lifecycle lists.

Each problem is an error, with the message of its rule in the scenario-checking contract.
The command needs no generated file and no implementation to find these problems.

## The values of a scenario

The `check scenarios` command checks the values of each scenario.
It checks only the scenarios that pass the checks above, so a scenario with a problem does not stop the other scenarios of its file.

The command never runs your code.
In place of each function of the implementation, it uses an empty function that decides nothing.
Thus, you can check the scenarios before you write the implementation.

The command reads each doc string as YAML.
It reads a YAML number with only digits, an optional minus sign and an optional fraction as a decimal.
This decimal keeps each digit of the YAML text.
The decimals `1.50` and `1.5` have the same value.
It refuses the other YAML numbers, such as `1e3`, because a JavaScript number can lose their digits.
It reports that the step of the doc string breaks `plain-number`.

A doc string can use a YAML alias, such as `*line`, more than one time.
But the step breaks `step-value-fits-type` when an alias is inside the value that it names, because that value has no end.
The step also breaks `step-value-fits-type` when its aliases make more values than the YAML package permits.

Each problem of `step-value-fits-type` and `plain-number` has a line that starts with `  cause:`.
For a value that does not pass its type, this line gives the path and the message of the first problem of the parse:

```text
lamps.features/f.feature:4 error: breaks urn:urn-smith:scenario-checking:rule:step-value-fits-type
  Must be a value of the type that the step needs
  cause: /note: Must be a string
```

The command checks a value of a generic type, such as a `list-of` decimal, with the types of its arguments.
Thus, `- "5"` is a correct expected value for a list of decimals, and `- hello` is not.

For a scenario with a `When I run` step and a `Then the output is` step, it reports these problems:

- The When step breaks `step-value-fits-type` when the input is not YAML or does not pass the input type of the operation.
- The Then step breaks `step-value-fits-type` when the operation has no output of that name.
- The Then step breaks `step-value-fits-type` when the expected value is not YAML or does not pass the value type of the output.
- The When step breaks `step-value-fits-type` when the `<name>OutputName` function of the operation refuses the input.

The `<name>OutputName` function is in the generated file of an operation with two or more outputs or with its own rules, as [Operations](domain-typescript.md#operations) tells.
For the other operations, the command skips the last check.
It also skips the last check when a guard of the operation names a condition, because only the implementation can decide a condition.

A value that breaks a rule with the severity `error` cannot be the input of the check of that rule.
Thus, no scenario can show that this check gives `false`.
Write a scenario with a `When I check` step and a `Then the value is refused by` step for that value.
When a scenario gives such a value to the check, the problem names the definition and the rule that refuse it.

For a scenario with a `When I check` step and a `Then the value is refused by` step, it checks the value against the definition.
The scenario passes when the definition refuses the value and the named rule is one of the rules that refuse it.
It reports these problems:

- The When step breaks `step-value-fits-type` when the value is not YAML.
- The Then step breaks `step-value-fits-type` when the definition accepts the value.
- The Then step breaks `step-value-fits-type` when the definition refuses the value, but the named rule is not one of the rules that refuse it.

For a scenario with a `When I run` step and a `Then the input is refused by` step, it checks the input against the input type of the operation.
When the input type refuses the input, the scenario passes when the named rule is one of the rules that refuse it.
When the input type accepts the input, only the `test scenarios` command continues, as [The run of a scenario](#the-run-of-a-scenario) tells.
The `check scenarios` command reports these problems:

- The When step breaks `step-value-fits-type` when the input is not YAML.
- The Then step breaks `step-value-fits-type` when the input type refuses the input, but the named rule is not one of the rules that refuse it.

For a scenario with a `When I run` step and a `Then the run fails` step, it checks the input against the input type of the operation.
It reports that the When step breaks `step-value-fits-type` when the input is not YAML or does not pass the input type.
Then `test scenarios` runs the scenario, as [A run that fails](#a-run-that-fails) tells.

### Values that your code decides

A rule can have a check that is an operation of the contract.
Then a function of your implementation decides if a value keeps the rule.
The `check scenarios` command skips each scenario that needs such a rule, and `test scenarios` checks its values with your function.
A rule with the severity `warning` refuses no value, so `check scenarios` does not skip a scenario because of its check.

When your function and the scenario do not agree, `test scenarios` reports that the step breaks `step-value-fits-type`.
The problem has a last line that starts with `  decided by:` and names the function.
Your function or the scenario can be wrong.
When the function throws, `test scenarios` and `test inputs` report the problem as `implementation-returns`, with the name of the function.

When a guard of the operation names a condition, `test scenarios` runs the `<name>OutputName` function.
It also reports these problems:

- The `Scenario:` line breaks `passing-scenario` when the conditions pick a different output.
- The `Scenario:` line breaks `implementation-returns` when a condition throws.
  The problem has a `cause:` line.
- The implementation file breaks `implementation-present` when a condition is not written yet.

## What a command needs

Each command stops when a file that it needs is not there, is old or does not load.
Then it names the command that writes the file, and exits with 1.
That `fix:` line repeats the files and folders that you gave to the command.

| Command | What it needs |
| --- | --- |
| `check contract` | nothing |
| `generate code`, `generate implementation-stub` | a valid contract |
| `generate scenario-stubs` | a valid contract, and current generated files and an implementation in the out folder |
| `check scenarios` | a valid contract, a features folder and current generated files |
| `check coverage` | a valid contract and a features folder |
| `check types`, `check purity`, `test inputs` | a valid contract, current generated files and an implementation |
| `check changes`, `check waivers` | a valid contract |
| `test scenarios`, `challenge scenarios` | a valid contract, a features folder, current generated files and an implementation |

A contract whose operations give no value needs no implementation.
One contract with an error stops the full set.
For each other problem of this section, a command judges each contract alone, so an old file of one contract does not stop the others.

### An earlier command

When a contract does not pass a command that comes before, a command does not repeat the problems of that command.
It names the command to run first, under the rule `earlier-command-passes`:

```text
shop/bill.contract.yaml error: breaks urn:urn-smith:scenario-checking:rule:earlier-command-passes
  Must pass check scenarios before test scenarios can run each scenario
  found: share.feature
  fix: Run urn-smith check scenarios shop
```

The command still does the part that it can do.
For example, `test scenarios` runs each scenario that passes `check scenarios`.
Thus, you can write and test one scenario at a time.

### Missing files

When the folder of a contract does not have a file that `generate code` writes, the file breaks `generated-files-present`.
When it does not have the implementation, the path of `<domain>.implementation.ts` breaks `implementation-present`.

## Old generated files

After a change to a contract, the generated files are old until you run `generate code` again.
An old file can make a correct scenario look wrong.
Thus, each command that needs the generated files compares them with the text that `generate code` writes now.
It compares the `<domain>.generated.ts` file of the contract and of each contract that it uses, and each file that `generate code` copies, such as `runtime.ts`.
When a file is not the same, the command reports one problem for the domain:

```text
shop/bill.generated.ts error: breaks urn:urn-smith:scenario-checking:rule:generated-files-current
  Must be the file that generate code writes from the contract now
  fix: Run urn-smith generate code --out shop shop
```

When more than one file is old, a `found:` line lists them.
When the code starts to use [time zones](domain-typescript.md#pinned-data), only `time-zone-data.generated.ts` is old, and the message says why:

```text
shop/time-zone-data.generated.ts error: breaks urn:urn-smith:scenario-checking:rule:generated-files-current
  Must hold the data of every time zone, because the contract or its implementation now uses time zones
  found: only UTC
  fix: Run urn-smith generate code --out shop shop
```

The command then judges nothing else in that domain, but `check scenarios` still checks the steps.

The commands also report a generated file that someone changed, and the files of another version of URN Smith.
So a formatter must leave these files alone.
A file with the line ends of Windows is not old.

## Files that do not load

The commands that judge values load the generated files of the domain, and the files of each contract that the domain uses.
The `test inputs`, `test scenarios` and `challenge scenarios` commands also load each implementation.
When a file does not load, they report the first such file for each domain:

- The path of `runtime.ts` or of a `<domain>.generated.ts` file breaks `generated-files-load` when that file does not load.
- The `<domain>.implementation.ts` path breaks `implementation-returns` when the implementation is there but does not load.

Each of these problems is an error, with a last line that gives the cause:

```text
runtime.ts error: breaks urn:urn-smith:scenario-checking:rule:generated-files-load
  Must load, so that the scenarios can run
  cause: Cannot find module 'valibot'
```

The command then judges no value of that domain.
The `check coverage` command loads no file, so it still gives its answer.

The `generate scenario-stubs` command gives this problem when it finds no Valibot for the out folder, because your app needs it.

## Coverage

The `check coverage` command reports each part of the contract that no filled scenario covers.
A filled scenario has an input or a value, and an expected value when its Then step needs one.
It has none of the [problems of a feature file](#the-problems-of-a-feature-file).
The command reports these problems:

- Each output that no filled scenario covers breaks `covered-output` at `<contract>#/operations/<name>/outputs/<index>`.
- Each operation that a guard names breaks `covered-condition` at `<contract>#/operations/<name>`, unless one filled scenario expects `true` and another expects `false`.
  The command does not report `covered-output` for such an operation.
- Each operation that a [lifecycle](domain-contracts.md#lifecycles) lists breaks `covered-transition` at `<contract>#/operations/<name>`, unless each of its `from` states has a filled scenario.
  Such a scenario starts from that state and expects an output that gives the subject.
  The command does not report `covered-output` for such an output.
- Each listed state that no filled scenario gives breaks `covered-state`, because often no operation gives it.
  A state in a `to` list needs a scenario of the operation of that list, and the place is `<contract>#/operations/<name>`.
  A state in `initial` needs a scenario of any operation that makes a new value.
  Its place is `<contract>#/lifecycles/<name>/initial`.
  The command does not check `initial` when no operation makes a new value.
  It also leaves `initial` out when an operation takes several values and can make a new one.
- Each number limit of a definition breaks `covered-bound`, unless a filled scenario runs an operation with exactly that number.
  Its place is `<contract>#/definitions/<name>`.
  The limits are the `bound` of `at-least-bound` and of `at-most-bound`.
  When you change a limit in the contract, the new scenario fails until your code has the new limit too.
  The command leaves out a limit that no input can have, such as 0.5 when the rules of the number allow no fraction.
- Each rule with a check breaks `covered-rule` at `<contract>#/rules/<name>`, unless a filled scenario expects that the rule refuses a value or an input, or that the check of the rule gives `false`.

The command does not report these problems for an operation while its own feature file has another problem.
It names that file under [`earlier-command-passes`](#an-earlier-command).

The command does not report `covered-output` for the check of a rule, because `covered-rule` asks for its scenario.
For a rule with the severity `warning`, write a scenario in which its check gives `false`, because such a rule refuses no value.
A filled scenario covers its output also when it breaks the contract.
For example, the conditions can pick a different output for its input.
For such a scenario, `test scenarios` reports that the scenario breaks `passing-scenario`, but `check coverage` does not report that the output breaks `covered-output`.

## The run of a scenario

The `test scenarios` command runs each scenario with a `When I run` step and a `Then the output is` step.
It gives the checked input of the scenario to the generated function of its operation, which calls the implementation.
Three more commands run your code: `test inputs`, `challenge scenarios` and `generate scenario-stubs`.

### An implementation

An operation can use a condition, or a rule whose check is another operation.
Then a bug in the implementation of the condition or the check can make a scenario of that operation break `passing-scenario`.
The `test scenarios` command reports these problems:

- The `<domain>.implementation.ts` path breaks `implementation-present`, one time, when the implementation throws a `Failure` with `is not written yet` for one or more scenarios.
  It also breaks `implementation-present` when a scenario needs the check of a rule that is not written yet.
  `<domain>` is the domain of the operation that is not written yet, which can be a contract that this one uses.
- The `Scenario:` line breaks `output-keeps-rules` when the run throws a `Failure` with issues of rules.
- The `Scenario:` line breaks `implementation-returns` when the run throws a different error.
  The problem has a last line that starts with `  cause:` and gives the error.
- The `Scenario:` line breaks `listed-transition` when the run changes a state in a way that no lifecycle lists, as [The states of an output](domain-typescript.md#the-states-of-an-output) tells.
  The problem gives the two states, the transitions that the lifecycle lists and the function to change.
- The `Scenario:` line breaks `same-output` when a second call with the same input gives a different output, as [No state between calls](#no-state-between-calls) tells.
  It also breaks `same-output` when [the call in your app](#the-same-answer-in-your-app) gives a different answer.
- The `Scenario:` line breaks `passing-scenario` when the run gives an output that is different from the output of the Then step.
- The `Scenario:` line breaks `output-keeps-rules` when the value of the output does not pass the value type of the output.
  A value that contains itself does not pass, as [Parse a value](domain-typescript.md#parse-a-value) tells.
  The problem has a line with the path and the message of the first broken rule.
- The `Scenario:` line breaks `passing-scenario` when the value of the output is not the expected value.

When the generated file has an `<name>OutputName` function, `check scenarios` compares the output before the run, as [The values of a scenario](#the-values-of-a-scenario) tells.
Thus, the run gives an output that is different from the output of the Then step only when the file has no such function.

A scenario that expects an output with no value passes when the run gives that output.

A problem of `passing-scenario` has a line that starts with `  gave:`.
It gives the value of the run as flow YAML, up to 500 characters, or the name of the output when that is the difference.
When the whole value differs, such as one amount, the next line starts with `  expected:` and gives the value of the scenario.
When the difference is inside the value, one more line gives the path of the first difference and the two values there:

```text
lamps.features/lamp.feature:3 error: breaks urn:urn-smith:scenario-checking:rule:passing-scenario
  Must give the output and the value that the scenario expects
  gave: { on: true, hours: 41 }
  at /hours: gave 41, expected 42
```

When an operation uses the generated function of another operation, and scenarios of both fail, the problems of the used operation come first.
Each other problem then has a line that names it, such as `uses: pricePart, and a scenario of pricePart fails too`.

### A pure implementation

The `check purity` command reads the `<domain>.implementation.ts` file with the TypeScript compiler, and never runs it.
It also reads each relative module that the implementation imports, and each module that those modules import.
It does not read a trusted file.
A trusted file is a `<name>.generated.ts` file, or a `runtime.ts`, `core.implementation.ts`, `i-regexp.ts`, `tz-version.ts` or `yaml.ts` file in the folder of the implementation.
URN Smith writes or ships each trusted file.

Each file that `check purity` reads must use only the pure subset of TypeScript.
The pure subset refuses these things:

- An import of a package or a `node:` module, a dynamic `import()`, and an `export ... from` a file that is not trusted.
- An import of the implementation of another contract, unless it is an `import type`.
- A name that the file does not declare, except a global from the two lists below.
  A file can use the objects `Math`, `JSON`, `Number`, `String`, `Boolean`, `Array`, `Object`, `Map`, `Set`, `RegExp`, `BigInt`, `Error`, `TypeError` and `RangeError`.
  A file can also use the values and functions `undefined`, `NaN`, `Infinity`, `isNaN`, `isFinite`, `parseInt` and `parseFloat`.
  Thus, the subset refuses `Date`, `process`, `globalThis`, `console` and `Promise`.
- A member of one of these globals that is not on its list, such as `Math.random` or `Object.getPrototypeOf`.
  A file can use only the [exact members of `Math`](#exact-math), and the members `parse` and `stringify` of `JSON`.
  A file can use the pure static members of `Number`, `String`, `Array`, `Object` and `BigInt`, such as `Number.isInteger` and `Object.keys`.
  A file can use no static member of `Map`, `Set`, `RegExp`, `Error`, `TypeError`, `RangeError` or `Boolean`.
- A global that the file uses as a plain value, such as `const make = Object` or `list.map(String)`.
- The operator `**` on a number, because it gives the same result as `Math.pow`.
- A member access with a computed key, `x[key]` or `x?.[key]`, unless [the key has a number type](#keys-in-brackets), and a key in brackets in a destructuring.
- A call of `at` whose index is not a number that you write, such as `list.at(index)`.
- The name `constructor`, `prototype` or `__proto__` as a member, a key or a class constructor, and a string or template that holds one of them.
- The name `setFullChecks`, because [your app and its tests decide](domain-typescript.md#full-checks) which checks run.
- The member `stack`, the member `localeCompare` and each member whose name starts with `toLocale`, because their result is not the same on each computer.
- An ambient `declare`, `new.target` and `import.meta`.
- A `let`, `var`, `using` or `await using` at the top level of a file, because it keeps a value from one call to the next.
- A change, in a function, to a value that the file declares or imports at the top level, or to `this`.
  A change is one of these:
  - An assignment, `++`, `--` or `delete`.
  - A `for ... of` or `for ... in` that writes the value.
  - A call of `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`, `copyWithin`, `set`, `add`, `delete` or `clear` on the value.

  But the top level of a file can change its values, and a function can change its own values.

The pure subset never refuses a type, an interface or an `import type`.
For each line that breaks the subset, `check purity` reports that the line breaks `pure-implementation`.
For example, when line 34 of `grading.implementation.ts` holds `Date.now()`, `check purity` gives this problem:

```text
products/urn-smith/fixtures/scenarios/grading.implementation.ts:34 error: breaks urn:urn-smith:scenario-checking:rule:pure-implementation
  Must not read the clock, because the same input must always give the same output
  cause: Date.now
```

`Date.UTC`, `Date.parse` and a `new Date` with a value in its brackets do not read the clock, so they get a different message:

```text
  Must not use Date, which is not in the pure subset
  cause: Date.UTC
```

A function that you pass on as a value, such as `list.map(Number)`, gets this problem:

```text
  Must call Number, not pass it on as a value
  cause: Number
```

`localeCompare` and each member whose name starts with `toLocale` get their own reason:

```text
  Must not order or write a value by the language of the computer, because the same input must always give the same output
  cause: key(a).localeCompare
```

An import of the implementation of another contract gets this problem:

```text
  Must not import the implementation of another contract, because the scenarios of this contract would then judge its code
  cause: "./rental.implementation.ts"
```

The last line names the code that `check purity` found.
Often, one of these changes gives a pure line:

- Add the time to the input of the operation in the contract.
- Count days with `daysBetween`, as [Dates](domain-typescript.md#dates) shows, and read a time with `timestampOf` of `core.generated.ts`.
- Compare two texts with `<` and `>`.
- Make a shared function an operation of its contract, and import it from the generated file of that contract.
When an operation must have the time or a random value, add it to the input of the operation.
To use a value in a subsequent call, put it in the output of the operation.
Then add it to the input of that call.

#### Exact Math

Different JavaScript engines give a different last digit for functions such as `Math.sin` and `Math.pow`.
Thus, the pure subset keeps only the members of `Math` that give the same result on each computer:

- The functions `abs`, `ceil`, `clz32`, `f16round`, `floor`, `fround`, `imul`, `max`, `min`, `round`, `sign` and `trunc`.
- The constants `E`, `LN10`, `LN2`, `LOG10E`, `LOG2E`, `PI`, `SQRT1_2` and `SQRT2`.

For a power or a square root, use `pow` or `sqrt` of `Decimal`, which give the same result on each computer.
You can also use `**` on two `bigint` values.

#### Keys in brackets

An implementation can use these keys in brackets:

- A text that you write, such as `input["women-only"]`, for a property whose name holds a hyphen.
- A number, such as `points[index]`, when TypeScript knows that the index has a number type.
  An index before the start or after the end of the list gives `undefined`.

To read a computed text key of a record, use `valueOf` from `runtime.ts`.

A negative index makes `list.at(index)` read from the end of the list, so an index that is wrong still finds an item.
Thus, the subset refuses `at` with a computed index, but `list.at(-1)` still reads the last item.

#### The sandbox

The commands that grade your code run it in a sandbox.
Thus, an implementation cannot get the clock, a file, the network or randomness in another way.
The sandbox holds only the globals of the pure subset.
Thus, it has no `Date`, `Intl`, `process`, `console`, `Promise`, `Symbol`, `Reflect`, `Proxy`, timer, `eval` or `Function`.
It also has no `Math.random`, no `localeCompare` and no member whose name starts with `toLocale`.
An error in the sandbox has no stack trace, and the sandbox cannot make code from a string.
Each built-in object in the sandbox is frozen, so an implementation cannot change it.

Only a trusted file gets the other globals, and only a trusted file can import `valibot` or `yaml`.
Each other file can import only a relative file.
A command copies each value that it gives an implementation into the sandbox.

### Types that fit

The `check types` command compares the types of the implementation with the types that `generate code` writes.
It reads the same files as [`check purity`](#a-pure-implementation), and it never reports a trusted file.
For each line that does not fit, `check types` reports that the line breaks `implementation-fits-types`:

```text
bill.implementation.ts:9 error: breaks urn:urn-smith:scenario-checking:rule:implementation-fits-types
  Must be cents, not people
  found: Type 'People' is not assignable to type 'UncheckedCents'.
```

The `found:` line has the first line of the message of TypeScript, up to 200 characters.
To use a value of another type, check it first with [`parseOrFail`](domain-typescript.md#parse-a-value).

When a line compares values of two definitions that TypeScript cannot compare, the message names the two definitions.
TypeScript can compare the two when one definition narrows the other in the contract.

When no message of URN Smith fits, a `cause:` line has the last line of the message of TypeScript.
A type that does not fit does not stop `test scenarios`, but it stops `verify` before the scenarios.

The result is the same on each computer, because `check types` uses its own TypeScript options and never reads your `tsconfig.json`.
One of these options refuses code that Node.js cannot remove as a type, such as an `enum`.
An implementation with no declared type must also fit its interface, such as `BillImplementation`.

TypeScript does not always report a property that the definition does not list, and it reads the result of `JSON.parse` as `any`.
The commands still check each value that the implementation gives, but your app does not.

#### Forced types

A forced type tells TypeScript to stop its check of a value.
The `check types` command reports that each of these breaks `unforced-types`:

- A cast, such as `x as Cents` or `<Cents>x`.
- The type `any`.
- The comments `@ts-ignore`, `@ts-expect-error` and `@ts-nocheck`.
- A function that promises a type, with `x is Cents` or `asserts x is Cents` as its result.

You can still use `as const`, `satisfies`, a new name in an import, and `!`, as in `list[0]!`.
A forced type does not stop the scenarios.
To remove a cast, write the plain value and run `check types` again.
When the value has another type, the message gives the call that checks it.

To read an unknown value, use `isRecord` and `valueOf` from `runtime.ts`.

### No state between calls

An operation must give the same output each time for the same input.
But an implementation can keep a value from one call for the next, in a way that the pure subset does not find.
The commands that grade your code find such state in two ways:

- The sandbox freezes each top-level value of the implementation, and of each file that it imports, after the file loads.
  A write to such a value then throws, also through an alias or `Object.assign`.
  Thus, the `Scenario:` line breaks `implementation-returns`, and the cause names the property.
  The sandbox does not freeze a regular expression, because `replace` writes its `lastIndex`.
- The command makes each call two times with the same input, against one load of the implementation.
  When the two calls do not give the same output or the same error, the `Scenario:` line breaks `same-output`.
  This finds state that a freeze does not stop, such as a `Map`, a variable in a closure or the `lastIndex` of a regular expression.

The property run also makes each call two times.
There, `<contract>#/operations/<name>` breaks `same-output`, and the problem has a line with the input.

The two calls cannot find state that shows only after more calls or with different inputs.

Each scenario and each generated input loads the implementation again, with each file that it imports.
Thus, a value that the implementation keeps for one of them is gone for the next one.
But `runtime.ts`, `core.generated.ts`, `core.implementation.ts`, `i-regexp.ts`, `tz-version.ts`, `case-folding.generated.ts`, `time-zone-data.generated.ts` and `yaml.ts` load one time for each run, and the sandbox freezes them.
When an implementation uses what the sandbox does not hold, the implementation throws, as [An implementation](#an-implementation) tells.

### The same answer in your app

The commands check each value of a call, and [your app does not](domain-typescript.md#full-checks).
Thus, `test scenarios` and `test inputs` make each call one more time in the way of your app, and compare the two answers.
When the input has no value for an optional property, they also make the call with `undefined` for that property.
In the comparison, a property with the value `undefined` counts as missing.

Your app must also refuse an input in which an object breaks one of its rules, with the same rule.
An input with a wrong value inside runs only with all checks, because your app refuses that value when it comes in.

A different answer breaks `same-output`, and the problem gives the input and the two answers:

```text
lamps.features/lamp.feature:3 error: breaks urn:urn-smith:scenario-checking:rule:same-output
  Must give the same answer in the finished app, which gives your code the input as it is, with no copy and with undefined for a missing value
  input: { hours: 41, note: undefined }
  gave: { hours: 42, noted: true }
  at /noted: gave true, expected false
```

The first answer is the one of your app, and `expected` gives the one with all checks.
This often finds code that asks if a property is there, such as `"note" in input`.
Ask for the value instead, such as `input.note !== undefined`.

The input is frozen in the commands, so an implementation that changes its input throws a `TypeError`.
Thus, it breaks `implementation-returns` or `generated-inputs-pass`.
When the code catches that error, it breaks `same-output`, and a line that starts with `  changed to:` gives the changed input.

### Values and refused inputs

The commands compare two decimals by their value.
They compare lists item by item, and objects key by key.

The `test scenarios` command also runs each scenario with a `Then the input is refused by` step, when the input type accepts the input.
It gives that input to the generated function of the operation.
That function checks the rules of the operation before it calls the implementation.
The scenario passes when the call throws a `Failure` with an issue of the named rule.
When the call does not throw such a `Failure`, the command reports that the Then step breaks `step-value-fits-type`.

### A run that fails

A run fails in the name of its operation when the implementation throws a `Failure` with no rule issue.
That `Failure` must name the operation of the When step, or an operation that refused while the implementation ran.
An implementation throws such a `Failure` when the operation fails on purpose for an input, as [Failures](domain-typescript.md#failures) tells.
Only the `test scenarios` command runs a scenario with a `Then the run fails` step.

An operation can refuse for more than one reason.
To say which refusal a scenario expects, name the reason:

```text
Then the run fails with the reason "The lamp is already on"
```

The scenario then passes only when the `Failure` has exactly this reason, the second argument of `new Failure`.
`Then the run fails` passes for each reason.

An implementation can let through the refusal of an operation that it calls.
The `test scenarios` command accepts such a `Failure` when all of these are true:

- The `Failure` has no rule issue.
- It came out of the implementation of the operation that it names.
- The implementation called that operation as a generated function, such as `locks.open(input)`, or as a member, such as `implementation.open(input)`.

A `Failure` of a core operation or of a `Decimal` method, such as a division by 0, does not count.
It is more often an error than a refusal on purpose.
When the operation must refuse for such an input, test the input first and throw a `Failure` in its own name.

The scenario passes when the run fails in the name of its operation.
The `test scenarios` command reports these problems:

- The `<domain>.implementation.ts` path breaks `implementation-present`, one time, when the implementation throws a `Failure` with `is not written yet`.
- The `Scenario:` line breaks `passing-scenario` when the run gives an output.
- The `Scenario:` line breaks `passing-scenario` when the run fails for a different reason, and a line of the problem gives that reason.
- The `Scenario:` line breaks `output-keeps-rules` when the run throws a `Failure` with issues of rules.
- The `Scenario:` line breaks `implementation-returns` when the run throws a different error, such as a `Failure` that names an operation that did not refuse.
- The `Scenario:` line breaks `same-output` when a second call gives an output or a different error.

## The property run

The `test inputs` command runs the property run of each domain.

The property run grades each operation of the contract, also when its scenarios have a problem or are not there.
When the implementation throws a `Failure` with `is not written yet`, or a run needs the check of a rule that is not written yet, the property run stops for that operation.
It continues with the other operations.

For each operation, the property run makes about 100 inputs in this order:

1. The sample input of the input type.
2. The edge values that the input type accepts.
3. The inputs of the scenarios of the operation, with small changes.
4. Random values.

An operation that gives the subject of a [lifecycle](domain-contracts.md#lifecycles) back gets more inputs before these.
For each state of the lifecycle, the property run takes each scenario input of the operation and changes only its state.
It adds up to five generated inputs in that state.
Thus, it also tries each state that the operation must refuse.

The third group has at most 50 inputs, which can bring the total to 150.
A small change replaces, adds or removes one part, or uses a value from another scenario of the domain.
Thus, a scenario for each output and for each special kind of input also gives the property run more of them.
The random values include decimals with a fraction, the ends of months, characters outside the basic plane, and now and then a longer list.
When the operation has type parameters, the property run gives each one the first type that it allows.

It keeps each input that the input type accepts and for which the `<name>OutputName` function picks an output.
It also keeps an input for which a condition throws, so that input fails.
The random values come from a seed of the contract URN, its version and the name of the operation.
Thus, the same contract and the same scenarios give the same inputs on each run.

The property run also tries the first and the last day that the rules of each `date` and `date-time` allow.
It puts them in its own inputs, and in the inputs of up to 10 scenarios.
Thus, code that adds a day to a date fails for `9999-12-31`, unless the contract [limits the years](#dates-near-the-end-of-the-calendar).

A text can have a pattern and a limit of more than 64 characters.
Its edge values at that limit can then repeat one character that the pattern accepts.

The property run calls the implementation with each input.
An input passes when the implementation does not throw and gives an output that the operation declares.
The value of that output must also pass its value type.
An input also passes when the run fails in the name of its operation, as [A run that fails](#a-run-that-fails) tells.
A `Failure` in the name of an operation that did not refuse fails the input.
An input for which the run changes a state in a way that no lifecycle lists breaks `listed-transition`.
An input whose second call gives a different output breaks `same-output`, as [No state between calls](#no-state-between-calls) tells.

At the first input that fails, the `test inputs` command reports that `<contract>#/operations/<name>` breaks `generated-inputs-pass`.
Then it goes to the next operation.
The `cause:` line gives the error or the first broken rule of the output, and the `input:` line gives the input as flow YAML:

```text
products/urn-smith/fixtures/scenarios/grading.contract.yaml#/operations/shrink error: breaks urn:urn-smith:scenario-checking:rule:generated-inputs-pass
  Must give an output that passes its rules, and not throw, for each generated input
  cause: Must be at least 0
  input: { n: 0 }
```

When the input makes no sense, the contract needs a rule that refuses it.
Otherwise the implementation is wrong.

When the implementation throws, the message is `Must give an output for each generated input, and not throw`.

When the check of a rule throws, the operation breaks `implementation-returns`, and the problem has the input and the cause.

### Dates near the end of the calendar

The operations `add-days` and `add-months` of the core fail for a date outside the years 0001 to 9999.
When the implementation passes such an input to them, the `cause:` line names the operation and the date.
The contract then needs these changes:

- Give the date a `matches-pattern` rule with the years that make sense.
- When the operation gives the new date back, give that date a definition with more years, and let the first one narrow it.

When the new date can come in again, no pattern is wide enough.
Then also add a rule on the input that keeps the date close to another date.

### Too few inputs

The rules of an input type can refuse nearly each input that the generator makes.
When fewer than 20 different inputs are left, `test inputs` warns that `<contract>#/operations/<name>` breaks `enough-generated-inputs`.
The count includes the inputs of the scenarios, and the `inputs:` line gives it:

```text
shop.contract.yaml#/operations/open warning: breaks urn:urn-smith:scenario-checking:rule:enough-generated-inputs
  Must run on at least 20 different inputs
  inputs: 2
  refused by: urn:acme:shop:rule:known
```

The `refused by:` line names the rule of your contracts that refused the most values.
When the generator could make no input at all, add scenarios with inputs that keep the rule.
Some rules are about what an operation works out, such as a total that must add up.
Put such a rule on that output, in place of the definition.

An input type with only a few values, such as one boolean or one of three choices, gives no warning.
The property run lists each value of such a type and runs the implementation on all of them, up to 100.
It knows them for booleans, for `one-of-choices`, for decimals with a lowest value, a highest value and a step, and for an object or a union of these.

The check of a rule gives no warning when the type of its input already has that rule.
The input type refuses each value that breaks the rule, so that check can only give `true`.

The warning does not fail `test inputs`, unless `--strict` comes first.

### The time budget

The commands have a time budget of 10 seconds to make the inputs of each operation.
Only the time that the processor works on them counts, so a busy computer does not use up the budget.
When the property run spends the budget, `test inputs` reports that `<contract>#/operations/<name>` breaks `inputs-in-time`.
The `found:` line names the type that took most of the time, when one type took at least half of it.
The command still runs the implementation on the inputs that it made, so other problems of the operation show in the same run.
To correct the problem, make the counts or the pattern of the input type smaller.

The commands try a list or a map with at most 1,000 items, unless a rule asks for more.
Thus, a higher limit does not make a command slower, but no command tries a list of that size.

The implementation has a second budget of 10 seconds to answer the inputs of each operation.
When it spends that budget, the operation breaks `inputs-in-time` too, and the problem says how many inputs it answered:

```text
lodge.contract.yaml#/operations/count-nights error: breaks urn:urn-smith:scenario-checking:rule:inputs-in-time
  Must answer its generated inputs within the time budget
  inputs: 46 of 100
  input: { from: "1966-11-30", to: "2027-03-15" }
```

The budget cannot stop one call that never ends.
The `generate scenario-stubs` command has the same budget for each [scenario stub](#scenario-stubs), but it only prints a warning.

An `input:` line shows at most 500 characters of an input, and ends with `…` when there are more.

## The mutation gate

The `challenge scenarios` command runs the mutation gate of each domain.
The gate changes the code on purpose, and looks if a scenario notices.

A change only counts as noticed when the scenario passes before the change.
Thus, the command first runs the scenarios, and leaves out each operation with one of these problems:

- One of its scenarios does not pass `check scenarios` or `test scenarios`.
- It has a [coverage](#coverage) problem.

The command names each such operation or file, and the command to run first, under [`earlier-command-passes`](#an-earlier-command).
It then grades the other operations.

The gate reads the `<domain>.implementation.ts` file with the TypeScript compiler.
It also reads each file that the implementation imports with a relative path, and each file that such a file imports.
It leaves out the files that `generate code` writes.
The gate makes one mutant for each of these changes:

- A comparison operator moves its boundary, such as `>=` to `>`, or turns into its opposite, such as `>=` to `<`.
  `===` and `!==` turn into each other.
- `+` and `-` turn into each other, and `*` and `/` turn into each other.
  `%` turns into `*`.
- A call of `add`, `negate`, `multiply`, `divide`, `pow` or `sqrt` turns into the value before its dot, so `n.add(m)` turns into `n`.
- `&&` and `||` turn into each other.
  Each of them also turns into its left side, and into its right side.
- `!a` turns into `a`, and `a ?? b` turns into `a`.
- A call of `some` and a call of `every` turn into each other, and a call of `compare` changes its sign.
  The gate leaves out a `compare` that the code tests with `=== 0` or `!== 0`, because the sign makes no difference there.
- A string that holds a rounding mode turns into a different mode: `half-up` turns into `half-even`, and each other mode turns into `half-up`.
- `true` and `false` turn into each other.
- A number, or a string that holds a decimal, moves up by one and down by one, so `"10"` turns into `"11"` and `"9"`.
- `slice(0, 4)`, which gives the year of a date, turns into `slice(0, 7)`, and its two numbers do not change.
- A conditional expression turns into its then side, and into its else side.
- The condition of an `if` statement turns into `true`, and into `false`.

Two forms of code have fewer mutants, because the others give the same output or show only in one special order of the items:

- **The larger or the smaller of two values**, such as `a > b ? a : b` or `a.compare(b) > 0 ? a : b`.
  The gate leaves out the change to `>=`, because it only chooses between two equal values.
- **An order for a sort**, such as `a < b ? -1 : a > b ? 1 : 0`.
  Its only change is to its opposite, `-(a < b ? -1 : a > b ? 1 : 0)`, which a scenario with two different items catches.

When one part of such a form is different, the gate makes each mutant of the list above.

The gate never changes a type, an import, an export or the name of a property.

### Changed operations

The gate makes mutants only in the operations that changed since a base commit.
By default, the base is `HEAD`, so the gate mutates only the changes that are not committed.
The `--base <ref>` option of `challenge scenarios` and `verify` names a different base, such as the merge base of a branch:

```sh
npx urn-smith challenge scenarios --base origin/main shop
```

When the gate changes no code of a domain because nothing changed, the command prints a line and exits with 0:

```text
shop/bill.implementation.ts has no change since HEAD, so challenge scenarios changed no code in it
```

After a commit, nothing changed since `HEAD`.
Thus, a job that runs on a server must give `--base`.

An operation counts as changed when one of these parts is different from its copy at the base:

- The property of the operation in the `implementation` object.
- The `When I run` scenarios of the operation.
  The gate ignores the line numbers of the scenarios.
- The entry of the operation in the `operations` key of the contract.

Each operation counts as changed in each of these conditions:

- Git cannot read the implementation or the contract at the base, such as when the base has no copy of the file.
- A file that the implementation imports is different from its copy at the base.
  The gate skips `<domain>.generated.ts` itself, but it follows the imports of `<domain>.generated.ts`.
- The contract has a change that is not in `operations`.
- A scenario that does not start with `When I run` is different from its copy at the base.

When a mutant is not in the `implementation` object, it is in a different top-level statement, such as a helper function.
The gate makes it only when that statement is different from its copy at the base, or when each operation counts as changed.
In an imported file, the gate makes a mutant only in a top-level statement that is different from its copy at the base.
When nothing changed, the gate makes no mutant.
These limits do not apply to a mutant that has a [waiver](#waivers).
The other commands always check each operation, whatever changed.

### The run of a mutant

The gate runs some scenarios against each mutant:

- For a mutant in the property of an operation in the `implementation` object, the gate runs the scenarios of that operation.
  It also runs each check scenario whose definition has a rule that the operation checks.
  When the gate does not grade that operation, it skips the mutant.
- For a mutant in no operation, the gate runs the scenarios of each graded operation.
  Such a mutant is in a helper function or in an imported file.
  For a mutant in a helper function, it starts with the operations that use the function, and then runs all the others.

The gate catches a mutant when one of these scenarios has a problem, or when the mutated implementation does not load.
It stops at the first scenario that has a problem.
The gate runs the mutants in a few worker threads at the same time, and each mutant has a time limit.
The limit is three times the run time of the same scenarios against the unchanged implementation, with a minimum of 2 seconds.
A mutant also counts as caught when it runs longer than its limit or stops its worker.
Otherwise, the mutant survives.

The gate replaces a worker when the heap of that worker is larger than 512 MB.
Thus, a long run does not use all the memory.
The gate loads each mutant from memory into a sandbox of its own, so it writes no file in your folder.

For each mutant that survives, the gate makes inputs from the contract, and runs the code and the mutant on each one:

- It takes each number in the code, and the numbers one step to each side.
  It puts each of them in the inputs of the scenarios.
  There, the number is an amount, the number of items in a list, or the days between two dates.
- It then makes as many as 200 inputs at random.

The inputs are the same in each run.
When an input gives two different answers, the `challenge scenarios` command reports that `<file>:<line>` breaks `killed-mutant`.
`<file>` is the implementation or the imported file, and `<line>` is the line of the change.
The problem shows the shortest of these inputs:

```text
products/urn-smith/fixtures/scenarios/grading.implementation.ts:23 error: breaks urn:urn-smith:scenario-checking:rule:killed-mutant
  Must make a scenario fail when this line of the implementation changes
  change: `>=` to `>`
  input: { n: 100 }
```

For the check of a rule on an object, a refusal is an answer too.
Thus, a limit in that code, such as `root <= 11`, needs a scenario on each side, here with 11 and with 12.

The problem does not show the answer of the code, because the code can be wrong.
To catch the change, write a scenario with this input and the answer that the contract gives.

When each input gives the same answer, the command prints a note, and still passes.
It prints no note for a change that `check types` would refuse:

```text
kennel.implementation.ts:9 gave the same answers after a change
  change: `amount.add(ZERO)` to `amount`
  tried: 200 generated inputs
```

Most of these changes make no difference for any input.
A few need an input that the gate did not make, so the note stays visible.

A mutant that survives is still a problem in two cases:

- The gate made fewer than 20 inputs, and they are not all the values of the input type.
- The gate takes too long.
  It has 10 seconds for each operation to make the inputs.
  Then the changed code has three times what your code took for the same inputs, and at least 5 seconds.
  The problem then has only the change.

### Waivers

Sometimes no scenario can catch a mutant, because the rules of the input make the mutant give the same output as the code.
For example, half of an even number is a whole number, so a scale of `1` gives the same output as a scale of `0`.
For such a mutant, write a waiver in the file `<domain>.waivers.yaml`, in the same folder as the implementation:

```yaml
- function: half
  from: "0"
  to: "1"
  occurrence: 1
  reason: The input is an even number, so its half is always whole.
```

A waiver names exactly one mutant with these keys:

| Key | Value |
| --- | --- |
| `function` | The property of the operation in the `implementation` object, or the name of the helper function, the class or the constant, as the code writes it |
| `file` | The path of the imported file that holds the change, from the folder of the implementation. Leave it out for the implementation itself |
| `from` | The text of the code before the change, as the problem shows it |
| `to` | The text of the code after the change, as the problem shows it |
| `occurrence` | The number of the change, from 1 in the order of the code, among the same changes in the function |
| `reason` | Why no scenario can catch the change |

A waiver has no line number, because a line moves with each edit.
Review each waiver like code, because a waiver can hide a change that a scenario must catch.

The `challenge scenarios` command lists each waiver that it uses, with the change and the reason:

```text
halve.waivers.yaml:1 waives a change to halve.implementation.ts:5
  change: `0` to `1`
  reason: The input is an even number, so its half is always whole.
```

This list is not a problem, so the command still passes.

The gate runs a mutant that has a waiver even when its operation did not change.
When the gate does not grade that operation, it does not run the mutant, and the command does not list the waiver.

A waiver breaks `needed-waiver` when it matches no mutant, when a scenario catches its mutant, or when a different waiver names the same mutant.
The `challenge scenarios` command reports this problem, because only a changed implementation shows if a scenario notices the change.

The `check waivers` command proofreads the waivers file, and needs only a valid contract.
With no waivers file, it prints nothing and exits with 0.
A waiver breaks `well-formed-waiver` when it lacks one of these keys except `file`, has a different key, or has an empty value.
It also breaks this rule when it has the same key two times, or when its `occurrence` is not a whole number from 1.
A file that is not empty and not a YAML list breaks `well-formed-waiver` too.
Each of these problems is at the line of the waivers file.
While the file has such a problem, `challenge scenarios` changes no code of that domain, and names `check waivers`.

## A weaker contract

A test can pass because someone took away what it protects.
The `check changes` command compares each contract and its scenarios with an older commit, and stops when a protection is gone:

```sh
npx urn-smith check changes --base origin/main shop
```

```text
shop/bill.contract.yaml:12#/definitions/tax-rate error: breaks urn:urn-smith:scenario-checking:rule:kept-promise
  Must refuse each value that it refused at the base, or have a version higher than 1.0.0
  found: no rule at-most-bound 100
```

Each of these changes breaks `kept-promise`:

- A rule is gone, or it allows more.
  A different pattern or format also counts, because nothing can tell which one allows more.
- A property, an item, a value, an input or an output points to a type with fewer or looser rules.
- A rule is a warning, and was an error.
- An operation, an output or a lifecycle is gone.
- A lifecycle allows a new move or a new start between the states that it had before.
- A scenario is gone.
  A scenario with the same title or the same steps still counts as there.

New parts, tighter rules, new wording and a new state with its moves all pass.
So does a new name for a type with the same rules.
A scenario that stays and expects a different answer also passes, so look for that in the diff.
The command also does not find a contract that you deleted or gave a new name.

### A change on purpose

When the contract must allow more, give it a higher version in its [header](domain-contracts.md#header).
Any higher version is enough.
Then the command lists each change and passes, also with `verify --strict`:

```text
shop/bill.contract.yaml:12#/definitions/tax-rate allowed, because the version went from 1.0.0 to 1.1.0: no rule at-most-bound 100
```

An agent can also write a higher version.
Thus, a person decides on such a change, and a higher version is the sign to look at it.

### The base of a comparison

Without `--base`, the command compares with `HEAD`, so it finds only the changes that are not committed.
With `--base <ref>`, it compares with the commit where your branch left that ref.
A rule that is new on that ref thus does not count as gone.

A ref that Git cannot find is an error.
On a server, get the full Git history before you run the command.
When the files are not in Git, or the contract is new since the base, the command has nothing to compare and passes.

## The commands of a domain

Each command does one job, and reports only the problems of that job:

| Command | Question that it answers |
| --- | --- |
| [`check contract`](domain-contracts.md#the-check-contract-command) | Is the contract correct? |
| `check changes` | Does the contract [keep each promise](#a-weaker-contract) that it made before? |
| `check scenarios` | Is each scenario [correct](#the-problems-of-a-feature-file), and do its [values](#the-values-of-a-scenario) fit the contract? |
| `check coverage` | Does each part of the contract have a [scenario](#coverage)? |
| `check types` | Does the code [fit the types](#types-that-fit), with no forced type? |
| `check purity` | Does the code use only the [pure subset](#a-pure-implementation)? |
| `check waivers` | Is each [waiver](#waivers) complete? |
| `test scenarios` | Does the code give the [answer of each scenario](#the-run-of-a-scenario)? |
| `test inputs` | Does the code give a correct value for [generated inputs](#the-property-run)? |
| `challenge scenarios` | Does a scenario notice when the [code changes](#the-mutation-gate)? |

These ten commands never write a file.
Each command gets files and folders as [`check contract`](domain-contracts.md#the-check-contract-command) does:

```sh
npx urn-smith test scenarios shop
```

The `test inputs` command can get `--strict` before its files and folders, and then exits with 1 for a warning.
The `check changes` and `challenge scenarios` commands can get `--base <ref>`.

### The verify command

The `verify` command runs the ten commands in the order of the table, and stops at the first command that fails:

```sh
npx urn-smith verify --strict --base origin/main shop
```

It prints what each command prints, and then the command that failed:

```text
shop/bill.implementation.ts:2 error: breaks urn:urn-smith:scenario-checking:rule:implementation-fits-types
  Must be cents, not people
stopped at urn-smith check types
```

When `verify` exits with 0, each of the ten commands passes.
It then prints one line, with the number of contracts, operations, scenarios and changes that `challenge scenarios` tried:

```text
passed: 1 contract, 17 operations, 55 scenarios, 86 changes
```

When the code of each domain is the same as in the base, the line says so:

```text
passed: 1 contract, 17 operations, 55 scenarios, 0 changes, because the code is the same as in HEAD. To try all of it, add --base with an older commit
```

It has no checks of its own.
With `--strict`, it also stops at a warning.
With `--base`, [`check changes`](#a-weaker-contract) and [`challenge scenarios`](#changed-operations) use that base.
When you give the two options, `--strict` comes first.

### The printed problems

Each command prints a problem in the format of [the `check contract` command](domain-contracts.md#the-check-contract-command).
This is a problem of a feature file.
The first line starts with the file and the line number.
Then it says that this line of the feature file breaks a rule, and gives the URN of that rule.
The next lines give the message, what the line has and what is allowed:

```text
products/urn-smith/fixtures/scenarios/grading.features/triple.feature:5 error: breaks urn:urn-smith:scenario-checking:rule:known-step
  Must be one of the two When steps
  found: When I triple 2
  allowed: When I run "<operation URN>" with: | When I check a "<definition URN>" with:
```

A command prints a problem that occurs at many places one time, with an `also:` line for each other place.
Crashes with the same cause are one problem, also when their inputs differ.

A problem at the `<domain>.implementation.ts` path has no line number.
The exceptions are `killed-mutant`, which has the line of the change, and `pure-implementation`, `implementation-fits-types` and `unforced-types`, which have the line that breaks the rule.
A `generated-files-load`, `generated-files-present` or `generated-files-current` problem also has no line number.
A coverage problem has the path of the operation or the output in the contract, in place of the line number.
A `generated-inputs-pass`, `enough-generated-inputs`, `inputs-in-time`, `listed-transition` or `same-output` problem of the property run has the path of the operation in the contract.
A `scenarios-present` problem has the path of the features folder, and an `earlier-command-passes` problem has the path of the contract.
Each command exits with 1 when it reports an error.
