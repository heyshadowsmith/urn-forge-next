# Command Line Features

This directory contains the scenarios of the operations of `urn:urn-smith:command-line`, and `command-line-scenarios.test.ts` runs them with the property run and the mutation gate.

## Contents

- [`asks-for-help.feature`](asks-for-help.feature) covers the words that ask for the usage.
- [`asks-for-version.feature`](asks-for-version.feature) covers the words that ask for the version.
- [`exit-code.feature`](exit-code.feature) covers the number that each command ends with.
- [`is-command.feature`](is-command.feature) covers the words that are a command, and the misplaced and unknown options that are not.
- [`needs-earlier-command.feature`](needs-earlier-command.feature) covers whether another command must come first.
- [`next-command.feature`](next-command.feature) covers the command that must come first, and the order when more than one thing is wrong.
- [`problem-lines.feature`](problem-lines.feature) covers the printed lines of a problem.
- [`read-command.feature`](read-command.feature) covers the options and the paths of each command, and the usage text.
