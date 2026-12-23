import * as v from "valibot";
import { checkGithub, checkVercel as vercelResult, fails, GithubFactsSchema, hasMajor, majorOf, NodeCheckSchema, nodeOk, ResultsTextSchema, ValeCheckSchema, valeOk, valeVersionOf, VercelFactsSchema, VersionTextSchema } from "./doctor.generated.ts";

export interface Result {
  name: string;
  ok: boolean;
  required: boolean;
  detail: string;
  fix?: string;
}

export interface Probe {
  nodeVersion: string;
  run: (command: string, args: string[]) => { status: number | null; stdout: string };
  read: (path: string) => string | undefined;
  ci: boolean;
}

export interface Manifest {
  engines?: { node?: string };
  config?: { vale?: string };
}

export const checkNode = (manifest: Manifest, nodeVersion: string): Result => {
  const range = manifest.engines?.node ?? "";
  const wanted = v.parse(VersionTextSchema, { version: range });
  if (!hasMajor(wanted)) return { name: "Node.js", ok: false, required: true, detail: "package.json has no engines.node", fix: "Add engines.node to package.json." };
  const major = majorOf(wanted).toString();
  const ok = nodeOk(v.parse(NodeCheckSchema, { "node-range": range, "node-version": nodeVersion }));
  return {
    name: "Node.js",
    ok,
    required: true,
    detail: ok ? `${nodeVersion} matches ${manifest.engines!.node}` : `${nodeVersion} does not match ${manifest.engines!.node}`,
    fix: ok ? undefined : `Install Node.js ${major}. With Volta, run: volta install node@${major}`,
  };
};

export const checkVale = (manifest: Manifest, probe: Probe): Result => {
  const wanted = manifest.config?.vale;
  if (wanted === undefined) return { name: "Vale", ok: false, required: true, detail: "package.json has no config.vale", fix: "Add config.vale to package.json." };
  const install = `pipx install vale==${wanted}.0`;
  const result = probe.run("vale", ["--version"]);
  if (result.status !== 0) return { name: "Vale", ok: false, required: true, detail: "vale is not installed", fix: `Run: ${install}` };
  const check = v.parse(ValeCheckSchema, { "vale-wanted": wanted, "vale-output": result.stdout });
  const actual = valeVersionOf({ "vale-output": check["vale-output"] });
  const ok = valeOk(check);
  return {
    name: "Vale",
    ok,
    required: true,
    detail: ok ? `${actual} matches ${wanted}` : `${actual || "an unknown version"} does not match ${wanted}`,
    fix: ok ? undefined : `Run: ${install} --force`,
  };
};

export const checkGh = (probe: Probe): Result => checkGithub(v.parse(GithubFactsSchema, { "in-ci": probe.ci, "signed-in": !probe.ci && probe.run("gh", ["auth", "status"]).status === 0 }));

const settingsOf = (text: string | undefined): { state: string; settings: string[] } => {
  if (text === undefined) return { state: "missing", settings: [] };
  try {
    return { state: "read", settings: Object.entries((JSON.parse(text) ?? {}) as Record<string, unknown>).flatMap(([name, value]) => (typeof value === "string" ? [name] : [])) };
  } catch {
    return { state: "broken", settings: [] };
  }
};

export const checkVercel = (site: string, probe: Probe): Result => vercelResult(v.parse(VercelFactsSchema, { site, ...settingsOf(probe.read(`${site}/vercel.json`)) }));

export const doctor = (manifest: Manifest, sites: string[], probe: Probe): Result[] => [
  checkNode(manifest, probe.nodeVersion),
  checkVale(manifest, probe),
  checkGh(probe),
  ...sites.map((site) => checkVercel(site, probe)),
];

export const format = (results: Result[], onlyProblems: boolean): string => {
  const shown = onlyProblems ? results.filter((result) => !result.ok) : results;
  const lines = shown.map((result) => {
    const mark = result.ok ? "ok" : result.required ? "missing" : "warning";
    return `- ${mark}: ${result.name}: ${result.detail}${result.fix === undefined ? "" : `. ${result.fix}`}`;
  });
  if (onlyProblems && lines.length > 0) lines.unshift("Some tools that this repository needs are missing. Run `npm run doctor` for details.");
  return lines.length === 0 ? "" : `${lines.join("\n")}\n`;
};

const definedOnly = (result: Result): Partial<Result> => Object.fromEntries(Object.entries(result).filter(([, value]) => value !== undefined));

export const failed = (results: Result[]): boolean => fails(v.parse(ResultsTextSchema, { results: results.map(definedOnly) }));
