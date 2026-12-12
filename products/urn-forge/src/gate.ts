import { mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import ts from "typescript";
import { buildDomain } from "./emit/domain/build.ts";
import { coreText, RUNTIME_DIRECTORY } from "./emit/domain/emit.ts";
import { hostedFiles } from "./emit/domain/hosted.ts";
import { ratchetSections } from "./model/ratchet.ts";
import { ratchetedModels } from "./model/snapshots.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const DOMAIN_FIXTURES = fileURLToPath(new URL("../fixtures/domain/", import.meta.url));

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

export const coreDriftErrors = (directory: string = RUNTIME_DIRECTORY): string[] => {
  const path = join(directory, "core.gen.ts");
  return read(path) === coreText() ? [] : [`${path} differs from what the build writes`];
};

export const hostedDriftErrors = (locations?: Record<string, string>): string[] => {
  const hosted = hostedFiles(locations);
  return [...hosted.lines, ...Object.entries(hosted.files).filter(([path, text]) => read(path) !== text).map(([path]) => `${path} differs from what the build writes`)];
};

export const snapshotErrors = (): string[] => ratchetSections(ratchetedModels());

export const typeErrors = (directory: string): string[] => {
  const options = { strict: true, noEmit: true, allowImportingTsExtensions: true, target: ts.ScriptTarget.ES2024, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, skipLibCheck: true, types: ["node"], typeRoots: [join(ROOT, "node_modules", "@types")] };
  const program = ts.createProgram(typeScriptFiles(directory), options);
  return ts.getPreEmitDiagnostics(program).map((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, " ");
    if (diagnostic.file === undefined || diagnostic.start === undefined) return message;
    const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
    return `${diagnostic.file.fileName}(${String(line + 1)},${String(character + 1)}): ${message}`;
  });
};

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
  const files = readdirSync(DOMAIN_FIXTURES)
    .filter((file) => file.endsWith(".contract.yaml"))
    .sort()
    .map((file) => ({ name: join(DOMAIN_FIXTURES, file), text: readFileSync(join(DOMAIN_FIXTURES, file), "utf8") }));
  const result = buildDomain(files, out, true);
  if (result.failed) return result.lines;
  return [...typeErrors(out), ...(await lintErrors(out))];
};
