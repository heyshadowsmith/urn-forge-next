import * as v from "valibot";
import { hasMajor, majorOf, valeVersionOf } from "./doctor.core.ts";
import { DoctorValeOutputSchema, parseDoctor } from "./doctor.gen.ts";

export interface Result {
  name: string;
  ok: boolean;
  required: boolean;
  detail: string;
  fix?: string;
}

export interface Probe {
  nodeVersion: string;
  run: (command: string, args: string[]) => { status: number | null; stdout: string; stderr: string };
  read: (path: string) => string | undefined;
  ci: boolean;
}

export interface Manifest {
  engines?: { node?: string };
  config?: { vale?: string };
}

const major = (version: string): bigint | undefined => (hasMajor(version) ? majorOf(version) : undefined);

export const checkNode = (manifest: Manifest, nodeVersion: string): Result => {
  const range = manifest.engines?.node ?? "";
  const [wanted, actual] = [major(range), major(nodeVersion)];
  if (wanted === undefined) return { name: "Node.js", ok: false, required: true, detail: "package.json has no engines.node", fix: "Add engines.node to package.json." };
  const verdict = parseDoctor({ "node-range": range, "node-version": nodeVersion, "wanted-major": wanted, ...(actual === undefined ? {} : { "actual-major": actual }), "node-ok": actual === wanted });
  const ok = verdict["node-ok"] === true;
  return {
    name: "Node.js",
    ok,
    required: true,
    detail: ok ? `${nodeVersion} matches ${manifest.engines!.node}` : `${nodeVersion} does not match ${manifest.engines!.node}`,
    fix: ok ? undefined : `Install Node.js ${String(wanted)}. With Volta, run: volta install node@${String(wanted)}`,
  };
};

export const checkVale = (manifest: Manifest, probe: Probe): Result => {
  const wanted = manifest.config?.vale;
  if (wanted === undefined) return { name: "Vale", ok: false, required: true, detail: "package.json has no config.vale", fix: "Add config.vale to package.json." };
  const install = `pipx install vale==${wanted}.0`;
  const result = probe.run("vale", ["--version"]);
  if (result.status !== 0) return { name: "Vale", ok: false, required: true, detail: "vale is not installed", fix: `Run: ${install}` };
  const actual = valeVersionOf(v.parse(DoctorValeOutputSchema, result.stdout));
  const verdict = parseDoctor({ "vale-wanted": wanted, "vale-output": result.stdout, "vale-version": actual, "vale-ok": actual === wanted });
  const ok = verdict["vale-ok"] === true;
  return {
    name: "Vale",
    ok,
    required: true,
    detail: ok ? `${actual} matches ${wanted}` : `${actual || "an unknown version"} does not match ${wanted}`,
    fix: ok ? undefined : `Run: ${install} --force`,
  };
};

export const checkGh = (probe: Probe): Result => {
  if (probe.ci) return { name: "GitHub CLI", ok: true, required: false, detail: "skipped in CI" };
  const result = probe.run("gh", ["auth", "status"]);
  const ok = result.status === 0;
  return {
    name: "GitHub CLI",
    ok,
    required: false,
    detail: ok ? "signed in" : "not installed or not signed in",
    fix: ok ? undefined : "Install gh, then run: gh auth login",
  };
};

export const VERCEL_KEYS = ["framework", "installCommand", "outputDirectory", "ignoreCommand"] as const;

export const checkVercel = (site: string, probe: Probe): Result => {
  const name = `${site}/vercel.json`;
  const text = probe.read(name);
  if (text === undefined) return { name, ok: false, required: true, detail: "the file does not exist", fix: `Add ${name}. See knowledge/deployment.md.` };
  let config: Record<string, unknown>;
  try {
    config = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { name, ok: false, required: true, detail: "the file is not valid JSON", fix: `Correct the JSON in ${name}.` };
  }
  const missing = VERCEL_KEYS.filter((key) => typeof config[key] !== "string");
  const ok = missing.length === 0;
  return {
    name,
    ok,
    required: true,
    detail: ok ? `sets ${VERCEL_KEYS.join(", ")}` : `does not set ${missing.join(", ")}`,
    fix: ok ? undefined : `Set ${missing.join(", ")} in ${name}. See knowledge/deployment.md.`,
  };
};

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

export const failed = (results: Result[]): boolean => results.some((result) => result.required && !result.ok);
