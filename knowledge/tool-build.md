# Tool build

The tool build check fails when the files of a tool are different from the files that the public command writes for it.

## Find the tools

Each folder directly in `tools/` that holds a `<domain>.contract.yaml` file is a tool.
No list names the tools.
For now, only these folders hold a contract:

- [the folder of the GitHub helper](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/gh)
- [the folder of the doctor](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/doctor)
- [the folder of the why guard](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/why)
- [the folder of the pr-prep checks](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/pr-prep)
- [the folder of the ESLint rule that bans comments](https://github.com/heyshadowsmith/urn-forge-next/tree/main/tools/eslint-plugin-no-comments)

## Build each tool

For each tool, [`check.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/tools/tool-build/check.ts) runs the public command, as the [product docs](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/docs/domain-typescript.md#tool-contracts) give it:

```sh
node products/urn-forge/src/cli.ts build --strict --out <out folder> <tool folder>
```

It runs the command two times:

1. It runs the command into an empty scratch folder.
   This gives the names of the files that the build writes.
   The check ignores the folders that the build writes, such as the folders of scenario stubs.
2. It runs the command into a copy of the tool folder.
   When the copy holds a `<domain>.core.ts` hand file, the build keeps that file, so the copy shows what the build changes.

The scratch folders are in `node_modules/.cache/tool-build/`, so that the built files can import packages such as Valibot.
The check removes them when it ends, and never changes the tool folder.

## Problems

The check prints one line for each problem:

- A file that the build writes and the tool folder lacks gives `is missing`.
- A file in the tool folder that is different from the same file in the copy gives `differs from what the build writes`.
- A `<name>.gen.ts` file in the tool folder that the build does not write gives `is not written by the build`.
- Each type error gives one line, with the path of its file in the tool folder.
  The strict TypeScript check finds these errors in the TypeScript files that the build writes.
  The tool build check reads these files from the copy, so the TypeScript check also checks the hand file that the tool folder holds.

When the command fails, the check prints each problem line of the command.
When the command fails and prints no problem, the check prints what the command wrote to stderr.

## Run it

The root `build` script runs the check after the `build` script of each workspace:

```sh
npm run build
```

To run only the check, run `node tools/tool-build/cli.ts` in the root folder of the repository.
It exits with 1 when it prints a problem.
The test of the check, which `npm test` runs, also checks the tools in `tools/`.

[Decision 0037](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/decisions/0037-check-the-tool-files-from-the-repository.md) tells why the repository, not the product, runs this check.
