# Clause check

The clause check fails the lint when a refusal names no clause of a contract, or when a script makes a new decision.

A refusal is code that refuses something or reports a problem.
A clause is a rule or an operation of a contract.
A person or an agent that meets a refusal can read the clause to know what is allowed.
Without a clause, the rule lives only in code, and no scenario tests it.

## Run it

The root `lint` script runs the check after ESLint.
To run only the check, use this command:

```sh
npm run lint:clauses
```

[The commit check](commit-check.md) runs the `lint` script before each push, so no CI workflow runs the clause check again.

## What it reads

The check reads the TypeScript files in `tools/` and `products/urn-smith/src/`.
It does not read tests, generated files, or the copies of the core in each tool.
For a refusal, it looks for these places:

- A `throw` of a new error.
- A `process.exit` or a `process.exitCode` with a code that is not `0`.
- An object with a `rule` and a `message`, which is how the code reports a problem.

A refusal in another form passes, such as a `false` that a function gives back, or a step of a workflow.
The check also passes an error that the code only throws again, and a problem that it only passes on.

## Name a clause

Give the URN of the rule or the operation that tells when the refusal happens.
A command stops with `stop` from [`stop.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/clause-check/stop.ts), which prints the text and then the clause:

```ts
stop("urn:urn-smith-tools:pr-prep:operation:open-pull-request", answer.value, 2);
```

An error takes the URN as an argument, as in `new Failure("urn:urn-smith:core:operation:timestamp-of", reason)`.
A problem has the URN in its `rule`.
In a tool, the `rule` can also be a short name that the contract of the tool lists, such as `why-from-human`.

A helper can take the clause in a parameter with the name `clause`, `rule` or `operation`.
Then the check reads the clause at each place that calls the helper.

When no clause fits, add the rule to the contract first.

## The list

[`without-clause.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/clause-check/without-clause.yaml) lists the places that had no clause when the check started, with the code of each place.
The check compares the list with the list at the commit where the branch started, so the list can only get shorter:

- A place that names a clause now must leave the list.
- A new place cannot join the list.
- A place can move to another file with the same code.

## Decisions in scripts

A script is each file that the check reads and that [the mutation gate](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/docs/feature-files.md#the-mutation-gate) does not grade.
The gate grades each implementation file, and the files that it uses to decide.
Thus, no scenario must test what a script decides.

Some code must run an implementation or read it with the TypeScript compiler, so it stays in a script.
Let that script record what it saw as facts, and give the facts to a function that an implementation also uses.
Then the scenarios of that implementation grade the decision, as they do for each problem that the `test` command reports.

Each of these counts as one decision:

- An `if`, a `while`, a `do`, a `?:` or a `case`.
- An `&&`, a `||` or a `??`, also with `=`.
- A call of `every`, `filter`, `find`, `findIndex`, `findLast`, `findLastIndex` or `some`.

[`decisions.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/clause-check/decisions.yaml) holds the number of decisions that each script can have, under `allowed`.
The check compares the sum of these numbers with the sum at the commit where the branch started, so the sum can only get smaller:

- A script with more decisions than its number fails, and a new script can have none.
- A script with fewer decisions must get its lower number in the list.
- A decision can change its code, or move to another script.
  After a move, write the new number of each of the two scripts.
- A script that an implementation starts to use leaves the list, because the mutation gate grades it.

Move a new decision into an operation of a contract, and write scenarios for it.
When a decision must stay in a script, ask a person to review it.
Then add its path, its code and the reason under `reviewed`:

```yaml
reviewed:
  - path: tools/shop/cli.ts
    code: base === undefined
    reason: The command reads its own flag
```

## Problems

| Rule | What it means |
| --- | --- |
| `clause-named` | A refusal names no clause. |
| `clause-exists` | A refusal names a clause that no contract has. |
| `list-current` | The list holds a place that has a clause now, or that is gone. |
| `list-only-shrinks` | The list holds a place that is new. |
| `decision-in-contract` | A script has more decisions than the list of decisions allows. |
| `decisions-current` | The list of decisions allows more than a script has. |
| `decisions-only-shrink` | The list of decisions allows more than it did where the branch started. |
| `review-current` | A reviewed decision is gone. |

[Decision 0042](decisions/0042-name-a-clause-of-a-contract-at-each-refusal.md) tells why the repository has this check, and [decision 0043](decisions/0043-stop-new-decisions-in-the-scripts.md) tells why it also counts decisions.
