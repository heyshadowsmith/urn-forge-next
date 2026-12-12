# URN Forge Decisions

This directory contains the decision records of the URN Forge product, numbered from 0001.

## Contents

- [`0001-govern-capabilities-through-contracts.md`](0001-govern-capabilities-through-contracts.md) decides that a person governs each capability through its contract, and URN Forge compiles the rest.
- [`0002-give-every-element-a-permanent-urn.md`](0002-give-every-element-a-permanent-urn.md) decides that each element of a contract has a URN of its own, made of the contract URN, a kind and a name.
- [`0003-lock-ir-sections-with-golden-snapshots.md`](0003-lock-ir-sections-with-golden-snapshots.md) decides that a golden snapshot locks the IR sections of each ratcheted contract, and that only a reviewed update changes one.
- [`0004-limit-never-the-file-to-generated-files.md`](0004-limit-never-the-file-to-generated-files.md) decides that a build rewrites only files with a `gen` marker, and creates the agent's core file once.
- [`0005-build-a-tools-files-next-to-the-tool.md`](0005-build-a-tools-files-next-to-the-tool.md) decides that the build writes the files of a tool's contract next to the tool, while the contract stays in the contracts folder of the product.
- [`0006-describe-each-domain-in-a-domain-contract.md`](0006-describe-each-domain-in-a-domain-contract.md) decides that a domain contract describes one domain in a `<domain>.contract.yaml` file, with five sections and a checked header.
- [`0007-give-each-definition-one-exact-structure.md`](0007-give-each-definition-one-exact-structure.md) decides that each definition has a name, a kind or a narrowed definition, and only the structure of its kind.
- [`0008-write-each-number-as-one-plain-decimal.md`](0008-write-each-number-as-one-plain-decimal.md) decides that a contract writes each number as one plain decimal, which URN Forge reads exactly.
- [`0009-write-each-rule-use-in-one-form.md`](0009-write-each-rule-use-in-one-form.md) decides that each rule use names one rule with its arguments by name, and that bounds stay one per side and in order.
- [`0010-make-every-rule-complete-and-actionable.md`](0010-make-every-rule-complete-and-actionable.md) decides that each rule states where it applies, its check, its failure message, its fix and its severity.
- [`0011-list-each-part-a-contract-takes-from-others.md`](0011-list-each-part-a-contract-takes-from-others.md) decides that a contract lists by URN each part that it takes from another contract.
- [`0012-give-each-operation-ordered-outputs.md`](0012-give-each-operation-ordered-outputs.md) decides that each operation lists its answers in order, each with a guard, and has a body or none.
- [`0013-write-each-map-and-list-in-block-style.md`](0013-write-each-map-and-list-in-block-style.md) decides that a contract writes each map and each list in block style, and each empty one as `none`.
- [`0014-resolve-each-name-in-a-type.md`](0014-resolve-each-name-in-a-type.md) decides that each name in a type resolves to one part, and that the type arguments of a generic definition match its type parameters.
- [`0015-name-every-part-by-its-urn.md`](0015-name-every-part-by-its-urn.md) decides that a contract names each part by its full URN, and pins the exact version of each other contract it names.
- [`0016-check-contracts-as-one-given-set.md`](0016-check-contracts-as-one-given-set.md) decides that the check finds each contract of a given set of files by its URN, and resolves the parts of each pinned contract.
- [`0017-ship-one-core-contract-in-each-set.md`](0017-ship-one-core-contract-in-each-set.md) decides that URN Forge ships one core contract with the standard rules, and that each set holds it.
- [`0018-check-the-names-types-and-guards-of-each-body.md`](0018-check-the-names-types-and-guards-of-each-body.md) decides that the check resolves and type-checks each body, and that each read of an optional property or a variant needs a guard.
- [`0019-check-the-arguments-and-place-of-each-rule-use.md`](0019-check-the-arguments-and-place-of-each-rule-use.md) decides that the input of the check of a rule lists its parameters, and that each rule use gives literal arguments of their types at a place that its `applies-to` lists.
- [`0020-refuse-cycles-and-definitions-with-no-finite-value.md`](0020-refuse-cycles-and-definitions-with-no-finite-value.md) decides that no part reaches itself through calls, narrowings and the checks of rules, and that each definition has a finite value.
- [`0021-name-only-parameters-in-rule-messages.md`](0021-name-only-parameters-in-rule-messages.md) decides that each name in the messages of a rule is a parameter of the rule, and never the checked value.
- [`0022-check-identifiers-references-and-union-tags.md`](0022-check-identifiers-references-and-union-tags.md) decides that an identifier is a required string or decimal, that `identifies` names a contract with an identifier, and that a reader tells each union variant apart.
- [`0023-warn-on-deprecated-parts-of-other-contracts.md`](0023-warn-on-deprecated-parts-of-other-contracts.md) decides that each problem has a severity, and that naming a deprecated part of another contract is a warning.
- [`0024-check-a-set-of-domain-contracts-from-the-command-line.md`](0024-check-a-set-of-domain-contracts-from-the-command-line.md) decides that the `check` command checks the files and folders it gets as one set, prints a line for each problem and fails on errors, or on warnings with `--strict`.
- [`0025-model-each-domain-contract-on-its-own.md`](0025-model-each-domain-contract-on-its-own.md) decides that URN Forge builds a model of each contract of a checked set with no errors, keeps its generics and narrowings, and writes each value with its kind.
- [`0026-keep-each-body-as-a-typed-tree.md`](0026-keep-each-body-as-a-typed-tree.md) decides that the model keeps each body as a tree whose every node has its type, and each rule with its parameters and its messages in parts.
- [`0027-lock-the-models-with-golden-snapshots.md`](0027-lock-the-models-with-golden-snapshots.md) decides that the model of the core contract has a golden snapshot that locks all five sections, written by the same update command.
- [`0028-share-one-runtime-among-the-generated-files.md`](0028-share-one-runtime-among-the-generated-files.md) decides that each generated file imports one runtime with the exact decimal, `parse`, the rule issues and `Failure`.
- [`0029-emit-each-definition-as-a-branded-schema-and-a-type.md`](0029-emit-each-definition-as-a-branded-schema-and-a-type.md) decides that each definition gives a written-out type and a Valibot schema, branded with its URN.
- [`0030-compile-each-body-and-leave-the-rest-to-hand-code.md`](0030-compile-each-body-and-leave-the-rest-to-hand-code.md) decides that each body compiles to TypeScript, and that hand code runs each operation with no body.
- [`0031-build-the-core-through-the-emitter.md`](0031-build-the-core-through-the-emitter.md) decides that the emitter writes `core.gen.ts`, and that the build checks the committed file.
- [`0032-pin-the-unicode-and-tz-data-of-the-core.md`](0032-pin-the-unicode-and-tz-data-of-the-core.md) decides that the core pins its Unicode version and its tz database version.
- [`0033-build-a-set-of-domain-contracts-from-the-command-line.md`](0033-build-a-set-of-domain-contracts-from-the-command-line.md) decides that the `build` command picks the domain build by path suffix and writes the runtime, the core and a stub hand file, and that the `build` script builds the domain fixtures.
- [`0034-build-the-tools-with-the-public-command.md`](0034-build-the-tools-with-the-public-command.md) decides that each tool builds its contract with the public command, and that `update-snapshots` builds the contracts of URN Forge itself.
- [`0035-emit-the-type-arguments-that-the-check-inferred.md`](0035-emit-the-type-arguments-that-the-check-inferred.md) decides that the emitter writes the inferred type arguments, and that a `none` body with no output value needs no hand code.
- [`0036-move-a-tool-contract-to-a-domain-contract.md`](0036-move-a-tool-contract-to-a-domain-contract.md) decides how the capability contract of a tool moves to a domain contract `urn:urn-forge:<tool>` in the folder of the tool, with `gh` first.
- [`0037-check-the-tool-files-from-the-repository.md`](0037-check-the-tool-files-from-the-repository.md) decides that a repository tool, not the product, checks the files of each tool.
- [`0038-compute-a-value-that-the-contract-can-work-out.md`](0038-compute-a-value-that-the-contract-can-work-out.md) decides that an invariant becomes an operation when the contract can compute its value, and becomes a rule when the contract cannot.
- [`0039-stop-and-and-or-as-soon-as-the-left-side-decides.md`](0039-stop-and-and-or-as-soon-as-the-left-side-decides.md) decides that the core operations `and` and `or` become `&&` and `||`, so the right side runs only when it is necessary.
- [`0040-map-a-lifecycle-of-verdicts-to-guarded-outputs.md`](0040-map-a-lifecycle-of-verdicts-to-guarded-outputs.md) decides that a lifecycle of verdicts becomes one operation with a guarded output for each end state.
- [`0041-keep-the-examples-outside-the-product.md`](0041-keep-the-examples-outside-the-product.md) decides that the examples are `acme` domain contracts in the root `examples/` folder, and that the tests build, run and ratchet them.
