# Clause check

The clause check fails the lint when code refuses something or reports a problem, and names no clause of a contract.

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
It looks for these places:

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

## Problems

| Rule | What it means |
| --- | --- |
| `clause-named` | A refusal names no clause. |
| `clause-exists` | A refusal names a clause that no contract has. |
| `list-current` | The list holds a place that has a clause now, or that is gone. |
| `list-only-shrinks` | The list holds a place that is new. |

[Decision 0042](decisions/0042-name-a-clause-of-a-contract-at-each-refusal.md) tells why the repository has this check.
