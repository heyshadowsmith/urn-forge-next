import { mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import ts from "typescript";
import { buildContractSet } from "./emit/typescript/build.ts";
import { RUNTIME_DIRECTORY, OWN_CONTRACT_FILES } from "./emit/typescript/emit.ts";
import { changedSnapshotSections } from "./model/compare-snapshots.ts";
import { snapshotModels } from "./model/snapshots.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const TEST_CONTRACT_SET = fileURLToPath(new URL("../fixtures/test-contract-set/", import.meta.url));

export const GENERATED = fileURLToPath(new URL("../generated/", import.meta.url));

const typeScriptFiles = (directory: string): string[] =>
  readdirSync(directory)
    .filter((file) => file.endsWith(".ts"))
    .sort()
    .map((file) => join(directory, file));

const read = (path: string): string | undefined => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
};

export const differenceErrors = (directory: string = RUNTIME_DIRECTORY): string[] =>
  Object.entries(OWN_CONTRACT_FILES).flatMap(([name, text]) => {
    const path = join(directory, name);
    return read(path) === text() ? [] : [`${path} differs from what the build writes`];
  });

export const snapshotErrors = (): string[] => changedSnapshotSections(snapshotModels());

const OPTIONS: ts.CompilerOptions = { strict: true, noEmit: true, allowImportingTsExtensions: true, target: ts.ScriptTarget.ES2024, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, skipLibCheck: true, types: ["node"], typeRoots: [join(ROOT, "node_modules", "@types")] };

const SOURCE = fileURLToPath(new URL("./", import.meta.url));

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

const diagnosticsOf = (files: string[], options: ts.CompilerOptions): string[] =>
  ts.getPreEmitDiagnostics(ts.createProgram(files, options, hostOf(options))).map((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, " ");
    if (diagnostic.file === undefined || diagnostic.start === undefined) return message;
    const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
    return `${diagnostic.file.fileName}(${String(line + 1)},${String(character + 1)}): ${message}`;
  });

export const typeErrors = (directory: string): string[] => diagnosticsOf(typeScriptFiles(directory), OPTIONS);

const everyTypeScriptFile = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap((entry) => (entry.isDirectory() ? everyTypeScriptFile(join(directory, entry.name)) : entry.name.endsWith(".ts") ? [join(directory, entry.name)] : []));

export const sourceTypeErrors = (directory: string = SOURCE): string[] =>
  diagnosticsOf(everyTypeScriptFile(directory), { ...OPTIONS, erasableSyntaxOnly: true, verbatimModuleSyntax: true });

export const lintErrors = async (directory: string): Promise<string[]> => {
  const eslint = new ESLint({ cwd: ROOT });
  const linted = await Promise.all(
    typeScriptFiles(directory).map(async (file) => {
      const [result] = await eslint.lintText(readFileSync(file, "utf8"), { filePath: relative(ROOT, file) });
      return (result?.messages ?? []).map((message) => `${file}:${String(message.line)}:${String(message.column)} ${message.message}`);
    }),
  );
  return linted.flat();
};

export const domainBuildErrors = async (out: string = join(GENERATED, "domain-build")): Promise<string[]> => {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const files = readdirSync(TEST_CONTRACT_SET)
    .filter((file) => file.endsWith(".contract.yaml"))
    .sort()
    .map((file) => ({ name: join(TEST_CONTRACT_SET, file), text: readFileSync(join(TEST_CONTRACT_SET, file), "utf8") }));
  const result = buildContractSet(files, out, true);
  if (result.failed) return result.lines;
  return [...typeErrors(out), ...(await lintErrors(out))];
};
