# URN Forge Decisions

This directory contains the decision records of the URN Forge product, numbered from 0001.

## Contents

- [`0001-govern-capabilities-through-contracts.md`](0001-govern-capabilities-through-contracts.md) decides that a person governs each capability through its contract, and URN Forge compiles the rest.
- [`0002-give-every-element-a-permanent-urn.md`](0002-give-every-element-a-permanent-urn.md) decides that each element of a contract has a URN of its own, made of the contract URN, a kind and a name.
- [`0003-lock-ir-sections-with-golden-snapshots.md`](0003-lock-ir-sections-with-golden-snapshots.md) decides that a golden snapshot locks the IR sections of each ratcheted contract, and that only a reviewed update changes one.
- [`0004-limit-never-the-file-to-generated-files.md`](0004-limit-never-the-file-to-generated-files.md) decides that a build rewrites only files with a `gen` marker, and creates the agent's core file once.
- [`0005-build-a-tools-files-next-to-the-tool.md`](0005-build-a-tools-files-next-to-the-tool.md) decides that the build writes the files of a tool's contract next to the tool, while the contract stays in [`../contracts/urnforge/`](../contracts/urnforge/README.md).
- [`0006-make-types-and-expressions-mece.md`](0006-make-types-and-expressions-mece.md) decides that version 2 of the meta-schema gives each type one of eight kinds and each expression construct one meaning, with absent as the only missing state and exact decimals.
