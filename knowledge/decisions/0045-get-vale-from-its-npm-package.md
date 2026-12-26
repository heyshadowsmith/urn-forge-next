# 0045: Get Vale from its npm package

Status: accepted

Date: 2026-12-25

PR: [#339](https://github.com/heyshadowsmith/urn-forge-next/pull/339)

## Context

Each person installed Vale by hand with pipx, at the version in `config.vale` of the root `package.json`.
The doctor compared that version with the installed one.
The authors of Vale now publish it as the npm package `@vale-cli/vale`.
Version 3.29.0 of the package gives the same results as the pipx version on each Markdown file of the repository.

## Options considered

- Vale could stay a separate install, but then each new machine needs pipx and one more step.
- The doctor could still compare the versions, but the lock file already pins the one that runs.

## Decision

The root `package.json` lists `@vale-cli/vale` at an exact version, and `package-lock.json` pins its files.
`npm install` gets Vale with the other packages, and the npm scripts and the Git hooks run that copy.
The doctor no longer checks Vale, and `config.vale` is gone.
This changes how [decision 0013](0013-keep-tool-versions-and-deploy-settings-in-the-repository.md) pins Vale.

## Consequences

A new machine needs only Node.js and `npm install` to run each check of the writing.
A change of the Vale version is a change to `package.json` and the lock file.
A person who runs Vale by hand writes `npx vale`, so that the pinned version runs.

## Code

- [`package.json`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/package.json)
- [`tools/doctor/doctor.contract.yaml`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/doctor/doctor.contract.yaml)
