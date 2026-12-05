import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { doctor, failed, format, type Manifest } from "./doctor.ts";

const root = join(import.meta.dirname, "..", "..");
const hook = process.argv.includes("--hook");

const read = (path: string): string | undefined => {
  try {
    return readFileSync(join(root, path), "utf8");
  } catch {
    return undefined;
  }
};

const manifest = JSON.parse(read("package.json") ?? "{}") as Manifest;
const sites = ((parse(read("docs-map.yml") ?? "") ?? {}) as { sites?: string[] }).sites ?? [];

const results = doctor(manifest, sites, {
  nodeVersion: process.version,
  ci: process.env.CI !== undefined,
  read,
  run: (command, args) => {
    const result = spawnSync(command, args, { encoding: "utf8" });
    return { status: result.error === undefined ? result.status : null, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
  },
});

process.stdout.write(format(results, hook));
process.exit(hook || !failed(results) ? 0 : 1);
