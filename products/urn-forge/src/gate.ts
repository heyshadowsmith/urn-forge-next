import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { spawnSync } from "node:child_process";
import ts from "typescript";
import { build, contractName } from "./build.ts";
import { buildDomain, SHIPPED } from "./emit/domain/build.ts";
import { coreText, RUNTIME_DIRECTORY } from "./emit/domain/emit.ts";
import { hostedFiles, type HostedOptions } from "./emit/domain/hosted.ts";
import { emitTypeScript } from "./emit/ts/emit.ts";
import { emitSignatures } from "./emit/ts/signatures.ts";
import { normalize } from "./ir/normalize.ts";
import { readContract } from "./load/read.ts";
import { ratchet, ratchetSections } from "./ir/ratchet.ts";
import { ratchetedContracts, ratchetedNames } from "./ir/snapshots.ts";
import { ratchetedModels } from "./model/snapshots.ts";
import { format } from "./validate.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const CONTRACTS = fileURLToPath(new URL("../contracts/", import.meta.url));
const DOMAIN_FIXTURES = fileURLToPath(new URL("../fixtures/domain/", import.meta.url));

export const GENERATED = fileURLToPath(new URL("../generated/", import.meta.url));

const typeScriptFiles = (directory: string): string[] =>
  readdirSync(directory)
    .filter((file) => file.endsWith(".ts"))
    .sort()
    .map((file) => join(directory, file));

export const buildAll = (out: string): string[] => {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  return ratchetedNames().flatMap((name) => {
    const file = join(CONTRACTS, `${name}.domain-contract.yaml`);
    return build(file, readFileSync(file, "utf8"), out).findings.map(format);
  });
};

export const SELF_HOSTED: Record<string, string> = {
  "urnforge/commit-rules": fileURLToPath(new URL("../../../tools/pr-prep/", import.meta.url)),
  "urnforge/doctor": fileURLToPath(new URL("../../../tools/doctor/", import.meta.url)),
  "urnforge/gh": fileURLToPath(new URL("../../../tools/gh/", import.meta.url)),
  "urnforge/linter": fileURLToPath(new URL("lint/", import.meta.url)),
  "urnforge/parser": fileURLToPath(new URL("load/", import.meta.url)),
  "urnforge/pr-request": fileURLToPath(new URL("../../../tools/pr-prep/", import.meta.url)),
  "urnforge/ratchet": fileURLToPath(new URL("ir/", import.meta.url)),
  "urnforge/why-guard": fileURLToPath(new URL("../../../tools/why/", import.meta.url)),
};

const read = (path: string): string | undefined => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
};

export const driftErrors = (locations: Record<string, string> = SELF_HOSTED): string[] =>
  Object.entries(locations).flatMap(([name, directory]) => {
    const model = normalize(readContract(join(CONTRACTS, `${name}.domain-contract.yaml`)));
    const base = contractName(name);
    const expected: [string, string][] = [[`${base}.gen.ts`, emitTypeScript(model)], ...(model.derivations.length > 0 ? [[`${base}.core.gen.ts`, emitSignatures(model, base)] as [string, string]] : [])];
    return expected.filter(([file, text]) => read(join(directory, file)) !== text).map(([file]) => `${join(directory, file)} differs from what the build writes`);
  });

export const coreDriftErrors = (directory: string = RUNTIME_DIRECTORY): string[] => {
  const path = join(directory, "core.gen.ts");
  return read(path) === coreText() ? [] : [`${path} differs from what the build writes`];
};

export const hostedDriftErrors = (locations?: Record<string, string>, options: HostedOptions = {}): string[] => {
  const hosted = hostedFiles(locations, options);
  return [...hosted.lines, ...Object.entries(hosted.files).filter(([path, text]) => read(path) !== text).map(([path]) => `${path} differs from what the build writes`)];
};

export const TOOLS: string[] = [];

const CLI = fileURLToPath(new URL("cli.ts", import.meta.url));

export const toolDriftErrors = (folders: string[] = TOOLS, cli: string = CLI): string[] =>
  folders.flatMap((folder) => {
    mkdirSync(GENERATED, { recursive: true });
    const out = mkdtempSync(join(GENERATED, "tool-"));
    try {
      const built = spawnSync(process.execPath, [cli, "build", "--strict", "--out", out, folder], { encoding: "utf8" });
      if (built.status !== 0) {
        const lines = built.stdout.split("\n").filter((line) => line !== "" && !line.startsWith("wrote "));
        return lines.length > 0 ? lines : [`${folder}: the build command failed: ${built.stderr.trim()}`];
      }
      const written = readdirSync(out);
      const hand = (file: string): boolean => file.endsWith(".core.ts") && !SHIPPED.includes(file);
      const differ = written.filter((file) => !hand(file) && read(join(folder, file)) !== readFileSync(join(out, file), "utf8")).map((file) => ({ file, problem: "differs from what the build writes" }));
      const missing = written.filter((file) => hand(file) && read(join(folder, file)) === undefined).map((file) => ({ file, problem: "is missing" }));
      const left = readdirSync(folder).filter((file) => file.endsWith(".gen.ts") && !written.includes(file)).map((file) => ({ file, problem: "is not written by the build" }));
      const drift = [...differ, ...missing, ...left].sort((a, b) => a.file.localeCompare(b.file)).map(({ file, problem }) => `${join(folder, file)} ${problem}`);
      return [...drift, ...typeErrors(out).map((error) => (error.startsWith(join(out, "")) ? join(folder, error.slice(join(out, "").length)) : error))];
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });

export const snapshotErrors = (): string[] => [...ratchet(ratchetedContracts()), ...ratchetSections(ratchetedModels())];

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
