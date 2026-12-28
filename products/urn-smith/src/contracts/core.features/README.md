# Core Features

This directory contains the feature files that `core-scenarios.test.ts` runs against each operation of the implementation of `urn:urn-smith:core`.

## Contents

- [`add-days.feature`](add-days.feature) runs `add-days` over the ends of months and years, back, on the first and the last date, and on bad inputs.
- [`add-months.feature`](add-months.feature) runs `add-months` with each choice for a missing day, on leap days, back, on the first and the last date, and on bad inputs.
- [`at-least-bound-check.feature`](at-least-bound-check.feature) runs `at-least-bound-check` on the bound, and on a value above and a value below it.
- [`at-least-characters-check.feature`](at-least-characters-check.feature) runs `at-least-characters-check` on a text with the count, one with more and an emoji that is too short.
- [`at-least-entries-check.feature`](at-least-entries-check.feature) runs `at-least-entries-check` on a map with the count, one with more and one with fewer.
- [`at-least-items-check.feature`](at-least-items-check.feature) runs `at-least-items-check` on a list with the count, one with more and one with fewer.
- [`at-most-bound-check.feature`](at-most-bound-check.feature) runs `at-most-bound-check` on the bound, and on a value below and a value above it.
- [`at-most-characters-check.feature`](at-most-characters-check.feature) runs `at-most-characters-check` on an emoji with the count, an empty text and a text that is too long.
- [`at-most-entries-check.feature`](at-most-entries-check.feature) runs `at-most-entries-check` on a map with the count, one with fewer and one with more.
- [`at-most-fraction-digits-check.feature`](at-most-fraction-digits-check.feature) runs `at-most-fraction-digits-check` on as many digits as allowed, no digits and one digit too many.
- [`at-most-items-check.feature`](at-most-items-check.feature) runs `at-most-items-check` on a list with the count, one with fewer and one with more.
- [`case-fold.feature`](case-fold.feature) runs `case-fold` on capital letters, a capital sigma and a sharp s.
- [`date.feature`](date.feature) runs `date` in named and fixed zones, on midnights that do not exist or occur two times, and on bad days and zones.
- [`days-between.feature`](days-between.feature) runs `days-between` on the same day, an earlier end, leap years, a change of the clocks, the first and the last date, and bad texts.
- [`distinct-items-check.feature`](distinct-items-check.feature) runs `distinct-items-check` on different and repeated items, and on pairs of decimals, texts, lists and maps that are equal or differ in one place.
- [`duration-of.feature`](duration-of.feature) runs `duration-of` on each unit, a sign, a fraction, an empty text, a sign alone and an unknown unit.
- [`format-time.feature`](format-time.feature) runs `format-time` in named and fixed zones, around the changes of their clocks, on the first year and on an offset with seconds.
- [`from-parts.feature`](from-parts.feature) runs `from-parts` on a leap day, times that do not exist or occur two times, and a day that does not exist.
- [`less-than-bound-check.feature`](less-than-bound-check.feature) runs `less-than-bound-check` on a value below the bound, on the bound and on a value above it.
- [`matches-pattern-check.feature`](matches-pattern-check.feature) runs `matches-pattern-check` on whole and part matches, on a dot alone, in a class and escaped, and on a pattern that does not parse.
- [`more-than-bound-check.feature`](more-than-bound-check.feature) runs `more-than-bound-check` on a value above the bound, on the bound and on a value below it.
- [`multiple-of-factor-check.feature`](multiple-of-factor-check.feature) runs `multiple-of-factor-check` on multiples above and below zero, and on values between multiples with different scales.
- [`offset-at.feature`](offset-at.feature) runs `offset-at` on each side of a change of the clocks, in a fixed zone, on an offset with seconds and on an unknown zone.
- [`one-of-choices-check.feature`](one-of-choices-check.feature) runs `one-of-choices-check` on a choice and on a text that is no choice.
- [`parts.feature`](parts.feature) runs `parts` on the start of 1970, a leap day, a time before 1970, an offset with seconds and a leap year.
- [`required-properties-check.feature`](required-properties-check.feature) runs `required-properties-check` on an object with each property and on an object with a missing property.
- [`resolve-time.feature`](resolve-time.feature) runs `resolve-time` with each choice on times that are skipped, repeated or normal, on the day that Samoa skipped, and on a bad day and zone.
- [`sha256.feature`](sha256.feature) runs `sha256` on an empty text, on letters of more than one byte, and on texts around the size of a block.
- [`standard-format-check.feature`](standard-format-check.feature) runs `standard-format-check` on correct and incorrect texts of each format.
- [`timestamp-of.feature`](timestamp-of.feature) runs `timestamp-of` on date-times with offsets, fractions and lowercase, a leap second, and bad texts.
