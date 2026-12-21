# URN Smith Git Hooks

This directory contains the Git hooks that check each commit in the URN Smith repository.

## Contents

- [`commit-msg`](commit-msg) runs commitlint on the commit message.
- [`pre-commit`](pre-commit) runs lint-staged.

## Dependencies

- [Husky](https://typicode.github.io/husky/) 9.1.7
- [commitlint](https://commitlint.js.org/) 21.3.0
- [lint-staged](https://github.com/lint-staged/lint-staged) 17.6.3
