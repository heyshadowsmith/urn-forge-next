# Core Features

This directory contains the feature files that `core-scenarios.test.ts` runs against each primitive of the implementation of `urn:urn-smith:core` with no function in its input.

## Contents

- [`add.feature`](add.feature) runs `add` on a fraction and a whole number, and on a negative and a positive decimal.
- [`append.feature`](append.feature) runs `append` on a list of two and on an empty list.
- [`at-least-bound-check.feature`](at-least-bound-check.feature) runs `at-least-bound-check` on the bound, and on a value above and a value below it.
- [`at-least-characters-check.feature`](at-least-characters-check.feature) runs `at-least-characters-check` on a text with the count, one with more and an emoji that is too short.
- [`at-least-entries-check.feature`](at-least-entries-check.feature) runs `at-least-entries-check` on a map with the count, one with more and one with fewer.
- [`at-least-items-check.feature`](at-least-items-check.feature) runs `at-least-items-check` on a list with the count, one with more and one with fewer.
- [`at-most-bound-check.feature`](at-most-bound-check.feature) runs `at-most-bound-check` on the bound, and on a value below and a value above it.
- [`at-most-characters-check.feature`](at-most-characters-check.feature) runs `at-most-characters-check` on an emoji with the count, an empty text and a text that is too long.
- [`at-most-entries-check.feature`](at-most-entries-check.feature) runs `at-most-entries-check` on a map with the count, one with fewer and one with more.
- [`at-most-fraction-digits-check.feature`](at-most-fraction-digits-check.feature) runs `at-most-fraction-digits-check` on as many digits as allowed, no digits and one digit too many.
- [`at-most-items-check.feature`](at-most-items-check.feature) runs `at-most-items-check` on a list with the count, one with fewer and one with more.
- [`at.feature`](at.feature) runs `at` on the first and the last item, an index after the end, a negative index and two indexes that are not whole.
- [`case-fold.feature`](case-fold.feature) runs `case-fold` on capital letters, a capital sigma and a sharp s.
- [`code-point.feature`](code-point.feature) runs `code-point` on a letter, a code point outside the basic plane, an empty text and two code points.
- [`code-points.feature`](code-points.feature) runs `code-points` on a code point outside the basic plane and on an empty text.
- [`concatenate.feature`](concatenate.feature) runs `concatenate` on two words and on an empty right text.
- [`date.feature`](date.feature) runs `date` in named and fixed zones, on midnights that do not exist or occur two times, and on bad days and zones.
- [`descendants.feature`](descendants.feature) runs `descendants` on a tree, one child, children of two names, a text, maps of children, and a text in the place of a map.
- [`distinct-items-check.feature`](distinct-items-check.feature) runs `distinct-items-check` on three different items, an item that occurs again and two equal maps.
- [`divide.feature`](divide.feature) runs `divide` on an exact quotient, quotients and ties rounded by each mode, negative quotients, and a divisor of 0.
- [`duration-of.feature`](duration-of.feature) runs `duration-of` on each unit, a sign, a fraction, an empty text, a sign alone and an unknown unit.
- [`entries.feature`](entries.feature) runs `entries` on keys out of order, keys by code point and an empty map.
- [`equals.feature`](equals.feature) runs `equals` on pairs of decimals, strings, lists and maps that are equal or different, on pairs of two types, and on an empty map and an empty string.
- [`fail.feature`](fail.feature) runs `fail` on any reason.
- [`format-time.feature`](format-time.feature) runs `format-time` in UTC, Kolkata and New York, on the first year and on an offset with seconds.
- [`from-parts.feature`](from-parts.feature) runs `from-parts` on a leap day, times that do not exist or occur two times, and a day that does not exist.
- [`has-format.feature`](has-format.feature) runs `has-format` on good and bad dates, date-times, times, UUIDs, email addresses and URIs.
- [`less-than-bound-check.feature`](less-than-bound-check.feature) runs `less-than-bound-check` on a value below the bound, on the bound and on a value above it.
- [`less-than.feature`](less-than.feature) runs `less-than` on decimals by value and on strings by code point, with prefixes and equal values.
- [`matches-pattern-check.feature`](matches-pattern-check.feature) runs `matches-pattern-check` on a whole match, a match of a part and a pattern that does not parse.
- [`matches.feature`](matches.feature) runs `matches` on dots, classes, escaped dots, line breaks, whole-text matches and a regex that does not parse.
- [`more-than-bound-check.feature`](more-than-bound-check.feature) runs `more-than-bound-check` on a value above the bound, on the bound and on a value below it.
- [`multiple-of-factor-check.feature`](multiple-of-factor-check.feature) runs `multiple-of-factor-check` on multiples above and below zero, and on values between multiples with different scales.
- [`multiply.feature`](multiply.feature) runs `multiply` on a fraction and a whole number, and on two fractions.
- [`negate.feature`](negate.feature) runs `negate` on a positive decimal and a negative fraction.
- [`one-of-choices-check.feature`](one-of-choices-check.feature) runs `one-of-choices-check` on a choice and on a text that is no choice.
- [`parts.feature`](parts.feature) runs `parts` on the start of 1970, a leap day, a time before 1970, an offset with seconds and a leap year.
- [`power.feature`](power.feature) runs `power` on a whole base, a fraction and an exponent of 0.
- [`required-properties-check.feature`](required-properties-check.feature) runs `required-properties-check` on an object with each property and on an object with a missing property.
- [`scale-of.feature`](scale-of.feature) runs `scale-of` on two digits, a whole number and a small fraction.
- [`sha256.feature`](sha256.feature) runs `sha256` on an empty text and on the text `abc`.
- [`square-root.feature`](square-root.feature) runs `square-root` on a perfect square, roots cut down, rounded up or rounded to the nearest, values with a fraction, and a negative value.
- [`standard-format-check.feature`](standard-format-check.feature) runs `standard-format-check` on a date, a day that is not in the calendar and a date as an email address.
- [`timestamp-of.feature`](timestamp-of.feature) runs `timestamp-of` on date-times with offsets, fractions and lowercase, a leap second, and bad texts.
- [`to-decimal.feature`](to-decimal.feature) runs `to-decimal` on a fraction, a negative number, a word and an exponent.
- [`to-string.feature`](to-string.feature) runs `to-string` on a fraction, a negative fraction and a whole number.
