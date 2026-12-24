# URN Smith Value Generator

This directory contains the reference evaluator, the value generator and the helpers that compare the emitted code with the evaluator.

## Contents

- [`agreement.ts`](agreement.ts) builds each contract set with the implementation of each fixture, loads the emitted code and compares it with the reference evaluator.
- [`reference-evaluator.ts`](reference-evaluator.ts) checks values and picks outputs from the model and the implementation, gives each issue its rule and path, and names the operation of each refusal.
- [`budget.ts`](budget.ts) stops the work that makes inputs when its time budget is spent, which is 10 seconds of processor time for each operation.
- [`value-generator.ts`](value-generator.ts) gives accepted values, rule edges, guard inputs and seeded random inputs, but must have a checker for a rule that the contract declares.
- [`formats.ts`](formats.ts) gives a few, many or random values of each standard text format, and one text that misses it.
- [`random.ts`](random.ts) gives seeded random numbers, so each run makes the same inputs.
- [`random-text.ts`](random-text.ts) gives random matches of an I-Regexp, random free text, and small changes to a text.
- [`regex.ts`](regex.ts) lists the strings that an I-Regexp accepts, with the shortest first.
- [`second-formats.ts`](second-formats.ts) checks each standard text format a second way, with no regular expression of the core.
- [`second-pattern.ts`](second-pattern.ts) checks the grammar of an I-Regexp a second way, and changes it into a JavaScript regular expression with the same matches.
- [`second-time.ts`](second-time.ts) holds a second version of the six time operations of the core, which reads the time zones from `tzdata.zi`.
- [`second-opinion.ts`](second-opinion.ts) asks the core and the second versions the same seeded questions, and lists each different answer.
- [`tz-source.ts`](tz-source.ts) reads the source text of the tz database and gives the offset of a zone at an instant.
- [`tzdata.zi`](tzdata.zi) is the published source text of the pinned tz database version, which is in the public domain.
