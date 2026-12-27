# Risk Scan Features

This directory contains one feature file for each operation of `urn:urn-smith-tools:risk-scan`, with the scenarios that `urn-smith verify tools/risk-scan` runs against the implementation.

## Contents

- [`parse-message.feature`](parse-message.feature) runs `parse-message` on headers with and without a type, scope and bang, on trailers and on lines that are not trailers.
- [`trailer-values.feature`](trailer-values.feature) runs `trailer-values` on a repeated key, a key in another case and a key that no trailer has.
- [`has-declared-effect.feature`](has-declared-effect.feature) runs `has-declared-effect` on each Effect, on no Effect, on two Effects and on an unknown Effect.
- [`declared-effect.feature`](declared-effect.feature) runs `declared-effect` on a clear Effect, a key in another case, and each message with no clear Effect.
- [`allowed-effects.feature`](allowed-effects.feature) runs `allowed-effects` on each commit type, with and without a bang, and on an unknown type.
- [`lint-trailers.feature`](lint-trailers.feature) runs `lint-trailers` on the Effect that each type allows, and on each form of the Flag, Reversible, Docs and Decision trailers.
- [`lint-footer.feature`](lint-footer.feature) runs `lint-footer` on each known trailer in any case, and on unknown trailers.
- [`lint-body.feature`](lint-body.feature) runs `lint-body` on a message with a body and on messages without one.
- [`decision-problems.feature`](decision-problems.feature) runs `decision-problems` on Decision trailers that a record has or lacks, and on a repository with no `docs-map.yml`.
- [`glob-rule.feature`](glob-rule.feature) runs `glob-rule` on rooted, unrooted, negated and folder patterns.
- [`globs-match.feature`](globs-match.feature) runs `globs-match` on lists where a later pattern or negation wins, and on lists that miss.
- [`pick-surface.feature`](pick-surface.feature) runs `pick-surface` on each pair of Surfaces next to each other in the order, and on a path that no Surface matches.
- [`pick-tier.feature`](pick-tier.feature) runs `pick-tier` on tiers in any order, and on a path that no tier matches.
- [`import-step.feature`](import-step.feature) runs `import-step` on relative imports, imports of files that the head lacks, lines that are no import, and paths above the root.
- [`destructive-schema.feature`](destructive-schema.feature) runs `destructive-schema` on each destructive change, on NOT NULL with and without a DEFAULT, and on words that only start with a keyword.
- [`additive-schema.feature`](additive-schema.feature) runs `additive-schema` on new tables, columns and concurrent indexes, and on changes that lock or drop.
- [`parse-hunks.feature`](parse-hunks.feature) runs `parse-hunks` on hunks with and without counts, context lines, and lines before the first hunk.
- [`parse-name-status.feature`](parse-name-status.feature) runs `parse-name-status` on each kind of change, renames, other codes and fields with no empty one at the end.
- [`parse-lcov.feature`](parse-lcov.feature) runs `parse-lcov` on paths under and outside the root, repeated lines, other record lines and an empty report.
- [`diff-coverage.feature`](diff-coverage.feature) runs `diff-coverage` on shares of covered lines, on added lines that are not executable, and on a file that the report lacks.
- [`manifest-of.feature`](manifest-of.feature) runs `manifest-of` on each lockfile, in a folder and at the root, and on files that are not lockfiles.
- [`dependency-diff.feature`](dependency-diff.feature) runs `dependency-diff` on each kind of dependency change, on new and deleted manifests, and on manifests that are not JSON objects.
- [`dependency-occurrence.feature`](dependency-occurrence.feature) runs `dependency-occurrence` on each count of changes, on added dependencies and major bumps, and on no change.
- [`logic-lines.feature`](logic-lines.feature) runs `logic-lines` on the code lines of scripts, on the comments of each kind of file, and on lines that move.
- [`read-registry.feature`](read-registry.feature) runs `read-registry` on defaults in objects, on plain values, and on values that are not on.
- [`flag-flips.feature`](flag-flips.feature) runs `flag-flips` on flags that turn on, stay on, turn off, and on new flags.
- [`removed-flags.feature`](removed-flags.feature) runs `removed-flags` on flags that the head removes or keeps.
- [`only-values-changed.feature`](only-values-changed.feature) runs `only-values-changed` on the same flags, and on new, removed and renamed flags.
- [`unit-score.feature`](unit-score.feature) runs `unit-score` on each Surface and its Severity, each signal of Occurrence and its limits, and each rule of Detection in its order.
- [`reason-words.feature`](reason-words.feature) runs `reason-words` on each reason of a score, with one and with many of what it counts.
- [`coverage-value.feature`](coverage-value.feature) runs `coverage-value` on measured files, files of only types, files that a report lacks, and files that are not executable.
- [`band-of.feature`](band-of.feature) runs `band-of` on the edges of each band, on scores that no band holds, and on bands that overlap.
- [`score-group.feature`](score-group.feature) runs `score-group` on the highest score, each override, and a group with no file.
- [`verdict-of.feature`](verdict-of.feature) runs `verdict-of` on each verdict in its order, and on each exit code.
- [`unit-effect.feature`](unit-effect.feature) runs `unit-effect` on the strongest Effect of the commits of a file, and on files that only come with a change.
- [`commit-checks.feature`](commit-checks.feature) runs `commit-checks` on commits of only tests or docs, on chores, and on flags that the registry does or does not turn off.
- [`additive-problems.feature`](additive-problems.feature) runs `additive-problems` on each kind of file that an additive change can prove, and on each problem in its order.
- [`effect-check.feature`](effect-check.feature) runs `effect-check` on each proof of an Effect, on each failure of an Effect, and on each removal signal.
- [`call-site.feature`](call-site.feature) runs `call-site` on imports, requires and names of new code, also names with pattern characters, inside and outside a flag check.
- [`reversible-check.feature`](reversible-check.feature) runs `reversible-check` on each detector of an irreversible change, and on each Reversible trailer.
- [`homogeneity.feature`](homogeneity.feature) runs `homogeneity` on rules H1 to H4, on the edges of the dilution limits, and on files that only come with a change.
- [`dropped-names.feature`](dropped-names.feature) runs `dropped-names` on each form of DROP TABLE and DROP COLUMN, and on lines that drop nothing.
- [`atomicity.feature`](atomicity.feature) runs `atomicity` on each check in its order, and on a pull request that must split.
- [`settings-source.feature`](settings-source.feature) runs `settings-source` on settings files that only the base, only the head, both or neither holds.
- [`split-plan.feature`](split-plan.feature) runs `split-plan` on each rollout step, on the group of each test, docs file and lockfile, and on each split strategy.
- [`risk-comment.feature`](risk-comment.feature) runs `risk-comment` on each section of the comment, on the order of the riskiest files, and on pipes in a reason.
- [`squash-trailers.feature`](squash-trailers.feature) runs `squash-trailers` on the strongest Effect, on one Effect, and on no Effect.
- [`hotspot-count.feature`](hotspot-count.feature) runs `hotspot-count` on each kind of commit that counts, on the edges of the window, and on records with no time.
- [`unreadable-patterns.feature`](unreadable-patterns.feature) runs `unreadable-patterns` on patterns that are and are not regular expressions.
- [`contract-references.feature`](contract-references.feature) runs `contract-references` on relative and bare imports, with and without an extension, from each folder.
- [`structure-compare.feature`](structure-compare.feature) runs `structure-compare` on each change of shape in JSON and YAML, and on files that are not JSON or that the shell could not read.
- [`rename-conflicts.feature`](rename-conflicts.feature) runs `rename-conflicts` on renames that agree, and on names that get two new names or share one.
- [`mechanical-change.feature`](mechanical-change.feature) runs `mechanical-change` on added, modified and renamed files, with the same or another text, structure and names.
- [`pr-status.feature`](pr-status.feature) runs `pr-status` on each rollout, on stale labels, on a verdict that is higher or lower than before, and on a long description.
