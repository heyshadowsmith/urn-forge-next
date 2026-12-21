import { type ToolBuildImplementation, ValuesSchema } from "./tool-build.generated.ts";
import { parseOrFail } from "./runtime.ts";

const OPERATION = "urn:urn-smith-tools:tool-build:operation:";

const values = (lines: string[], operation: string) => parseOrFail(ValuesSchema, lines, `${OPERATION}${operation}`);

const inFolder = (folder: string, file: string): string => `${folder}/${file}`;

export const implementation: ToolBuildImplementation = {
  toolFolders: ({ folders }) =>
    values(
      folders
        .filter(({ files }) => files.some((file) => file.endsWith(".contract.yaml")))
        .map(({ path }) => path)
        .sort(),
      "tool-folders",
    ),
  buildFailure: ({ folder, stdout, stderr }) => {
    const problems = stdout.split("\n").filter((line) => line !== "" && !line.startsWith("wrote "));
    return values(problems.length > 0 ? problems : [`${folder}: the build command failed: ${stderr.trim()}`], "build-failure");
  },
  buildDifferences: ({ folder, written, files }) => {
    const names = written.map(({ file }) => file);
    const changed = written.flatMap(({ file, present, same }) => (!present ? [{ file, problem: "is missing" }] : same ? [] : [{ file, problem: "differs from what the build writes" }]));
    const left = files.filter((file) => file.endsWith(".generated.ts") && !names.includes(file)).map((file) => ({ file, problem: "is not written by the build" }));
    return values([...changed, ...left].map(({ file, problem }) => `${inFolder(folder, file)} ${problem}`).sort(), "build-differences");
  },
  typeRoots: ({ path, files }) => values(files.filter((file) => file.endsWith(".ts")).map((file) => inFolder(path, file)), "type-roots"),
  rebaseErrors: ({ folder, copy, errors }) => {
    const prefix = inFolder(copy, "");
    return values(errors.map((error) => (error.startsWith(prefix) ? inFolder(folder, error.slice(prefix.length)) : error)), "rebase-errors");
  },
};
