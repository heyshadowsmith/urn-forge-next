import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import * as v from "valibot";
import { BuildOutputSchema, buildDifferences, buildFailure, DifferenceFactsSchema, FolderFilesSchema, rebaseErrors, ToolCandidatesSchema, toolFolders as pickTools, TypeErrorFactsSchema, typeRoots } from "./tool-build.generated.ts";

export const CLI = fileURLToPath(new URL("../../products/urn-smith/src/shell/cli.ts", import.meta.url));
const TOOLS = fileURLToPath(new URL("..", import.meta.url));
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SCRATCH = join(ROOT, "node_modules", ".cache", "tool-build");
const scratch = (): string => {
  mkdirSync(SCRATCH, { recursive: true });
  return mkdtempSync(join(SCRATCH, "build-"));
};

export const toolFolders = (root: string = TOOLS): string[] => [
  ...pickTools(
    v.parse(ToolCandidatesSchema, {
      folders: readdirSync(root)
        .map((name) => join(root, name))
        .filter((path) => statSync(path).isDirectory())
        .map((path) => ({ path, files: readdirSync(path) })),
    }),
  ),
];

const OPTIONS: ts.CompilerOptions = { strict: true, noEmit: true, allowImportingTsExtensions: true, target: ts.ScriptTarget.ES2024, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, skipLibCheck: true, types: ["node"], typeRoots: [join(ROOT, "node_modules", "@types")] };

const SHARED = new Map<string, ts.SourceFile | undefined>();

const hostOf = (options: ts.CompilerOptions): ts.CompilerHost => {
  const host = ts.createCompilerHost(options);
  const own = host.getSourceFile.bind(host);
  host.getSourceFile = (name, version, onError, fresh) => {
    if (!name.includes(join("node_modules", ""))) return own(name, version, onError, fresh);
    const key = `${JSON.stringify(version)} ${name}`;
    if (!SHARED.has(key)) SHARED.set(key, own(name, version, onError, fresh));
    return SHARED.get(key);
  };
  return host;
};

const typeErrors = (files: string[], options: ts.CompilerOptions = OPTIONS): string[] =>
  ts.getPreEmitDiagnostics(ts.createProgram(files, options, hostOf(options))).map((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, " ");
    if (diagnostic.file === undefined || diagnostic.start === undefined) return message;
    const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
    return `${diagnostic.file.fileName}(${String(line + 1)},${String(character + 1)}): ${message}`;
  });

const typeScriptFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap((entry) => (entry.isDirectory() ? typeScriptFiles(join(directory, entry.name)) : entry.name.endsWith(".ts") ? [join(directory, entry.name)] : []));

export const toolTypeErrors = (root: string = TOOLS): string[] => typeErrors(typeScriptFiles(root), { ...OPTIONS, erasableSyntaxOnly: true, verbatimModuleSyntax: true });

const read = (path: string): string | undefined => (existsSync(path) ? readFileSync(path, "utf8") : undefined);

const run = (cli: string, ...words: string[]) => spawnSync(process.execPath, [cli, ...words], { encoding: "utf8" });

const generated = (cli: string, out: string, folder: string): ReturnType<typeof run> => {
  const stub = run(cli, "generate", "implementation-stub", "--out", out, folder);
  return stub.status === 0 ? run(cli, "generate", "code", "--out", out, folder) : stub;
};

const failure = (folder: string, built: ReturnType<typeof run>): string[] => [...buildFailure(v.parse(BuildOutputSchema, { folder, stdout: built.stdout, stderr: built.stderr }))];

export const toolBuildErrors = (folders: string[], cli: string = CLI): string[] =>
  folders.flatMap((folder) => {
    const fresh = scratch();
    const copy = scratch();
    try {
      const checked = run(cli, "check", "contract", "--strict", folder);
      if (checked.status !== 0) return failure(folder, checked);
      const built = generated(cli, fresh, folder);
      if (built.status !== 0) return failure(folder, built);
      cpSync(folder, copy, { recursive: true });
      const rebuilt = generated(cli, copy, folder);
      if (rebuilt.status !== 0) return failure(folder, rebuilt);
      const names = readdirSync(fresh, { withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name)
        .sort();
      const written = names.map((file) => {
        const here = read(join(folder, file));
        return { file, present: here !== undefined, same: here === read(join(copy, file)) };
      });
      const differences = buildDifferences(v.parse(DifferenceFactsSchema, { folder, written, files: readdirSync(folder) }));
      const roots = typeRoots(v.parse(FolderFilesSchema, { path: copy, files: names }));
      const types = roots.length === 0 ? [] : rebaseErrors(v.parse(TypeErrorFactsSchema, { folder, copy, errors: typeErrors([...roots]) }));
      return [...differences, ...types];
    } finally {
      rmSync(fresh, { recursive: true, force: true });
      rmSync(copy, { recursive: true, force: true });
    }
  });
