# URN Smith Value Generator

This directory contains the reference evaluator, the value generator and the second versions of the core operations.

## Contents

- [`reference-evaluator.ts`](reference-evaluator.ts) checks values and picks outputs from the model and the implementation, gives each issue its rule and path, and names the operation of each refusal.
- [`budget.ts`](budget.ts) stops the work that makes inputs when the time limit that the shell gives it says so.
- [`value-generator.ts`](value-generator.ts) gives accepted values, rule edges, guard inputs and seeded random inputs, but must have a checker for a rule that the contract declares.
- [`nodes.ts`](nodes.ts) reads a type of the model with its rules, and asks the checker which values it accepts.
- [`samples.ts`](samples.ts) gives the sample, the edges and the pool of values of each type.
- [`decimal-values.ts`](decimal-values.ts) gives the edges and the random values of a decimal from its rules.
- [`text-values.ts`](text-values.ts) gives the edges and the random values of a string from its rules.
- [`code-inputs.ts`](code-inputs.ts) puts the numbers of the code into the inputs of the scenarios, as amounts, sizes of lists and days between dates.
- [`decimals.ts`](decimals.ts) holds the decimals of the reference evaluator and the value generator, which share no code with the runtime.
- [`formats.ts`](formats.ts) gives a few, many or random values of each standard text format, and one text that misses it.
- [`random.ts`](random.ts) gives seeded random numbers, so each run makes the same inputs.
- [`random-text.ts`](random-text.ts) gives random matches of an I-Regexp, random free text, and small changes to a text.
- [`regex.ts`](regex.ts) lists the strings that an I-Regexp accepts, with the shortest first.
- [`second-formats.ts`](second-formats.ts) checks each standard text format a second way, with no regular expression of the core.
- [`second-pattern.ts`](second-pattern.ts) checks the grammar of an I-Regexp a second way, and changes it into a JavaScript regular expression with the same matches.
- [`second-time.ts`](second-time.ts) holds a second version of the time operations and the date operations of the core, which takes the time zones as a value.
- [`second-opinion.ts`](second-opinion.ts) asks the core and the second versions the same seeded questions, and lists each different answer.
- [`tz-source.ts`](tz-source.ts) reads the source text of the tz database and gives the offset of a zone at an instant.
- [`tzdata.zi`](tzdata.zi) is the published source text of the pinned tz database version, which is in the public domain.
