import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

export const CLI = fileURLToPath(new URL("../../products/urn-smith/src/cli.ts", import.meta.url));
const TOOLS = fileURLToPath(new URL("..", import.meta.url));
const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SCRATCH = join(ROOT, "node_modules", ".cache", "tool-build");
const scratch = (): string => {
  mkdirSync(SCRATCH, { recursive: true });
  return mkdtempSync(join(SCRATCH, "build-"));
};

export const toolFolders = (root: string = TOOLS): string[] =>
  readdirSync(root)
    .map((name) => join(root, name))
    .filter((path) => statSync(path).isDirectory() && readdirSync(path).some((file) => file.endsWith(".contract.yaml")))
    .sort();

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

const run = (cli: string, out: string, folder: string) => spawnSync(process.execPath, [cli, "build", "--strict", "--out", out, folder], { encoding: "utf8" });

const failure = (folder: string, built: ReturnType<typeof run>): string[] => {
  const problems = built.stdout.split("\n").filter((line) => line !== "" && !line.startsWith("wrote "));
  return problems.length > 0 ? problems : [`${folder}: the build command failed: ${built.stderr.trim()}`];
};

export const toolBuildErrors = (folders: string[], cli: string = CLI): string[] =>
  folders.flatMap((folder) => {
    const fresh = scratch();
    const copy = scratch();
    try {
      const built = run(cli, fresh, folder);
      if (built.status !== 0) return failure(folder, built);
      cpSync(folder, copy, { recursive: true });
      const rebuilt = run(cli, copy, folder);
      if (rebuilt.status !== 0) return failure(folder, rebuilt);
      const names = readdirSync(fresh, { withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name)
        .sort();
      const changed = names.map((file) => ({ file, problem: read(join(folder, file)) === undefined ? "is missing" : read(join(folder, file)) === read(join(copy, file)) ? undefined : "differs from what the build writes" }));
      const left = readdirSync(folder)
        .filter((file) => file.endsWith(".gen.ts") && !names.includes(file))
        .map((file) => ({ file, problem: "is not written by the build" }));
      const drift = [...changed, ...left]
        .filter((entry): entry is { file: string; problem: string } => entry.problem !== undefined)
        .sort((a, b) => a.file.localeCompare(b.file))
        .map(({ file, problem }) => `${join(folder, file)} ${problem}`);
      const roots = names.filter((file) => file.endsWith(".ts")).map((file) => join(copy, file));
      const types = roots.length === 0 ? [] : typeErrors(roots).map((error) => (error.startsWith(join(copy, "")) ? join(folder, error.slice(join(copy, "").length)) : error));
      return [...drift, ...types];
    } finally {
      rmSync(fresh, { recursive: true, force: true });
      rmSync(copy, { recursive: true, force: true });
    }
  });
