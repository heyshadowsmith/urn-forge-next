# Core Features

This directory contains the feature files that `core-scenarios.test.ts` runs against each primitive of the implementation of `urn:urn-smith:core` with no function in its input.

## Contents

- [`add.feature`](add.feature) runs `add` on a fraction and a whole number, and on a negative and a positive decimal.
- [`append.feature`](append.feature) runs `append` on a list of two and on an empty list.
- [`at.feature`](at.feature) runs `at` on the first and the last item, an index after the end, a negative index and an index that is not whole.
- [`case-fold.feature`](case-fold.feature) runs `case-fold` on capital letters, a capital sigma and a sharp s.
- [`code-point.feature`](code-point.feature) runs `code-point` on a letter, a code point outside the basic plane, an empty text and two code points.
- [`code-points.feature`](code-points.feature) runs `code-points` on a code point outside the basic plane and on an empty text.
- [`concatenate.feature`](concatenate.feature) runs `concatenate` on two words and on an empty right text.
- [`date.feature`](date.feature) runs `date` in named and fixed zones, on midnights that do not exist or occur two times, and on bad days and zones.
- [`descendants.feature`](descendants.feature) runs `descendants` on a tree, one child, children of two names, a text, and maps of children.
- [`divide.feature`](divide.feature) runs `divide` on an exact quotient, quotients and ties rounded by each mode, negative quotients, and a divisor of 0.
- [`duration-of.feature`](duration-of.feature) runs `duration-of` on each unit, a sign, a fraction, an empty text, a sign alone and an unknown unit.
- [`entries.feature`](entries.feature) runs `entries` on keys out of order, keys by code point and an empty map.
- [`equals.feature`](equals.feature) runs `equals` on pairs of decimals, strings, lists and maps that are equal or different, and on pairs of two types.
- [`fail.feature`](fail.feature) runs `fail` on any reason.
- [`format-time.feature`](format-time.feature) runs `format-time` in UTC, Kolkata and New York, on the first year and on an offset with seconds.
- [`from-parts.feature`](from-parts.feature) runs `from-parts` on a leap day, times that do not exist or occur two times, and a day that does not exist.
- [`has-format.feature`](has-format.feature) runs `has-format` on good and bad dates, date-times, times, UUIDs, email addresses and URIs.
- [`less-than.feature`](less-than.feature) runs `less-than` on decimals by value and on strings by code point, with prefixes and equal values.
- [`matches.feature`](matches.feature) runs `matches` on dots, classes, escaped dots, line breaks, whole-text matches and a regex that does not parse.
- [`multiply.feature`](multiply.feature) runs `multiply` on a fraction and a whole number, and on two fractions.
- [`negate.feature`](negate.feature) runs `negate` on a positive decimal and a negative fraction.
- [`parts.feature`](parts.feature) runs `parts` on the start of 1970, a leap day, a time before 1970, an offset with seconds and a leap year.
- [`power.feature`](power.feature) runs `power` on a whole base, a fraction and an exponent of 0.
- [`required-properties-check.feature`](required-properties-check.feature) runs `required-properties-check` on an object with each property and on an object with a missing property.
- [`scale-of.feature`](scale-of.feature) runs `scale-of` on two digits, a whole number and a small fraction.
- [`sha256.feature`](sha256.feature) runs `sha256` on an empty text and on the text `abc`.
- [`square-root.feature`](square-root.feature) runs `square-root` on a perfect square, roots cut down or rounded up, values with a fraction, and a negative value.
- [`timestamp-of.feature`](timestamp-of.feature) runs `timestamp-of` on date-times with offsets, fractions and lowercase, a leap second, and bad texts.
- [`to-decimal.feature`](to-decimal.feature) runs `to-decimal` on a fraction, a negative number, a word and an exponent.
- [`to-string.feature`](to-string.feature) runs `to-string` on a fraction, a negative fraction and a whole number.
