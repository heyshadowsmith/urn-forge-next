import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { Report, Unit } from "./types.ts";

export const SECTION_4_CONFIG = `version: 1

defaults:
  surface: code          # fail-safe for unmatched paths
  tier: 3

surfaces:
  schema:   ["db/migrations/**", "**/*.sql"]
  contract: ["api/openapi/**", "proto/**", "libs/*/src/index.ts"]
  config:   ["risk-map.yml", "flags/**", "infra/**/*.tf", "helm/**"]
  deps:     ["**/package.json", "**/package-lock.json", "**/go.sum"]
  code:     ["services/**", "libs/**", "web/src/**"]
  build:    [".github/**", "Makefile", "scripts/ci/**"]
  test:     ["**/*.test.*", "**/*_test.go", "**/__fixtures__/**"]
  docs:     ["**/*.md", "docs/**"]

tiers:
  5: ["services/auth/**", "services/billing/**", "db/**", "infra/**", "risk-map.yml"]
  4: ["libs/**", "services/gateway/**"]
  3: ["services/**"]
  2: ["web/src/copy/**", "tools/**"]
  1: ["docs/**", "examples/**"]

irreversible_paths: ["db/migrations/**/backfill_*"]

occurrence:
  logic_lines: { o3_max: 50, o4_max: 400 }
  complexity_delta: { o3_max: 2, o4_max: 10 }
  hotspot: { lookback_days: 180, o4_incidents: 1, o5_incidents: 2 }
  concurrency_patterns: ["\\\\bgoroutine\\\\b", "\\\\bMutex\\\\b", "\\\\basync\\\\b.*\\\\block\\\\b", "SELECT .* FOR UPDATE"]

detection:
  coverage_report: coverage/lcov.info
  d2_min_coverage: 80
  d3_min_coverage: 50
  flags:
    registry: flags/registry.yml   # must declare default: off for gated changes
  canary_services: ["services/gateway", "services/billing"]

bands:
  auto:     [1, 12]
  review:   [13, 40]
  elevated: [41, 75]
  blocked:  [76, 125]

split:
  dilution_share: 0.20      # H2: top-band share of logic lines
  dilution_min_lines: 100   # H2: lower-band logic lines
`;

export type Files = Record<string, string | null>;

export interface Repo {
  dir: string;
  commit(files: Files, message: string): string;
  branch(name: string, from?: string): void;
  remove(): void;
}

export const createRepo = (): Repo => {
  const dir = mkdtempSync(join(tmpdir(), "risk-scan-fixture-"));
  let tick = 0;
  const git = (...args: string[]): string => {
    const date = `2026-01-01T00:00:00Z`;
    const stamp = new Date(Date.parse(date) + tick * 60_000).toISOString();
    return execFileSync("git", args, {
      cwd: dir,
      encoding: "utf8",
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: "Fixture",
        GIT_AUTHOR_EMAIL: "fixture@example.com",
        GIT_COMMITTER_NAME: "Fixture",
        GIT_COMMITTER_EMAIL: "fixture@example.com",
        GIT_AUTHOR_DATE: stamp,
        GIT_COMMITTER_DATE: stamp,
        GIT_CONFIG_NOSYSTEM: "1",
        HOME: dir,
      },
    });
  };
  git("init", "--quiet", "--initial-branch=main");
  return {
    dir,
    commit(files, message) {
      tick++;
      for (const [path, content] of Object.entries(files)) {
        const full = join(dir, path);
        if (content === null) rmSync(full, { force: true });
        else {
          mkdirSync(dirname(full), { recursive: true });
          writeFileSync(full, content);
        }
      }
      git("add", "--all");
      git("commit", "--quiet", "--allow-empty", "-m", message);
      return git("rev-parse", "HEAD").trim();
    },
    branch(name, from) {
      git("switch", "--quiet", "-c", name, ...(from ? [from] : []));
    },
    remove() {
      rmSync(dir, { recursive: true, force: true });
    },
  };
};

export const lcov = (files: Record<string, { hit: number[]; miss: number[] }>): string =>
  Object.entries(files)
    .map(([path, { hit, miss }]) =>
      [
        `SF:${path}`,
        ...[...hit.map((n) => [n, 1]), ...miss.map((n) => [n, 0])].sort((a, b) => a[0] - b[0]).map(([n, h]) => `DA:${n},${h}`),
        "end_of_record",
      ].join("\n"),
    )
    .join("\n");

export const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const unitOf = (path: string, rpn: number): Unit => ({
  path,
  status: "M",
  surface: "code",
  tier: 3,
  effect: "modify",
  reversible: true,
  companion: false,
  lockfile: false,
  logic_lines: 1,
  complexity_delta: 0,
  hotspot_incidents: 0,
  diff_coverage: 100,
  rollout_control: false,
  verification: null,
  S: 1,
  O: 1,
  D: rpn,
  rpn,
  band: "auto",
  chance_of_a_bug: "changes 1 logic line",
  chance_we_miss_it: "has 100% test coverage",
  reasons: ["S: tier 3"],
  commits: [],
});

export const reportOf = (overrides: Partial<Report> = {}): Report => ({
  schema_version: 1,
  rollout: "shadow",
  base: "main",
  head: "pr",
  verdict: "review",
  risk: 18,
  band: "review",
  overrides: [],
  units: [],
  unmatched: [],
  invalid: [],
  homogeneity: { failed: [], effects: ["modify"] },
  atomicity: { failed: [] },
  split_plan: null,
  ...overrides,
});
