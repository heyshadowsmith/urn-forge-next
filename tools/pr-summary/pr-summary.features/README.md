# pr-summary Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:pr-summary`, with the scenarios that `urn-smith test tools/pr-summary` runs against the implementation.

## Contents

- [`risk-callout.feature`](risk-callout.feature) runs `risk-callout` on each verdict and band, on the plain words of each reason, and on a scan that did not run.
- [`pr-summary.feature`](pr-summary.feature) runs `pr-summary` on the section, line counts, first file and labels of each commit, and on the pie chart of changed lines.
- [`replace-block.feature`](replace-block.feature) runs `replace-block` on a description with the summary block, without it, and with only its start or its end.
- [`strip-attribution.feature`](strip-attribution.feature) runs `strip-attribution` on the session link and the footers that Claude Code adds, and on text that it keeps.
- [`label-plan.feature`](label-plan.feature) runs `label-plan` on labels to add, to keep and to remove, and on labels that the summary does not own.
- [`parse-numstat.feature`](parse-numstat.feature) runs `parse-numstat` on text files, binary files, empty lines and empty output.
