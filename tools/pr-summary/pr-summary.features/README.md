# pr-summary Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:pr-summary`, with the scenarios that `urn-smith verify tools/pr-summary` runs against the implementation.

## Contents

- [`risk-callout.feature`](risk-callout.feature) runs `risk-callout` on each verdict and band, on the plain words of each reason, and on a scan that did not run.
- [`pr-summary.feature`](pr-summary.feature) runs `pr-summary` on the section, line counts, first file and labels of each commit, and on the pie chart of changed lines.
- [`label-plan.feature`](label-plan.feature) runs `label-plan` on labels to add, to keep and to remove, and on labels that the summary does not own.
- [`parse-numstat.feature`](parse-numstat.feature) runs `parse-numstat` on text files, binary files, empty lines, lines whose counts are not numbers, and empty output.
