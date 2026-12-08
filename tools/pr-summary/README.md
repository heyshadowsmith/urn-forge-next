# pr-summary

This directory contains the tool that writes the description and the labels of a pull request from its commits.

## Contents

- [`cli.ts`](cli.ts) reads the commits, the risk report and the risk bands of a pull request and prints its summary as JSON.
- [`config.json`](config.json) names the section for each Surface.
- [`summarize.ts`](summarize.ts) makes the description and the labels from the commits, and puts the risk report in plain words.
- [`title.commitlint.config.ts`](title.commitlint.config.ts) configures commitlint to check the pull request title with no body or trailer rules.
- [`update-pr.ts`](update-pr.ts) writes the summary into the pull request description, removes the session link and the footer that Claude Code adds, and updates its labels.
