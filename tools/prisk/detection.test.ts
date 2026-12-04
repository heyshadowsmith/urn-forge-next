import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createRepo, lcov, SECTION_4_CONFIG, type Repo } from "./fixture.ts";
import { scan } from "./scan.ts";

const repos: Repo[] = [];
after(() => repos.forEach((r) => r.remove()));

const CONFIG = SECTION_4_CONFIG.replace('config:   ["risk-map.yml",', 'config:   ["risk-map.yml", ".github/workflows/**",');
const MESSAGE = "feat: change it\n\nWhy.\n\nEffect: modify";

const detection = (files: Record<string, string>, coverage: string, suite: "passed" | "failed" = "passed"): Record<string, string> => {
  const repo = createRepo();
  repos.push(repo);
  repo.commit({ "risk-map.yml": CONFIG, "services/orders/load.ts": 'import data from "./data.json" with { type: "json" };\nexport const load = () => data;\n' }, "chore: start\n\nWhy.\n\nEffect: none");
  repo.branch("pr");
  repo.commit(files, MESSAGE);
  const { report } = scan({ cwd: repo.dir, base: "main", head: "pr", coverage, suite });
  return Object.fromEntries(report.units.map((u) => [u.path, u.reasons.find((r) => r.startsWith("D: "))!]));
};

test("a data file that tested code imports is detected by the suite", () => {
  const files = { "services/orders/data.json": '{ "a": 1 }\n', "services/orders/other.json": '{ "b": 1 }\n' };
  const hit = lcov({ "services/orders/load.ts": { hit: [1, 2], miss: [] } });
  assert.deepEqual(detection(files, hit), {
    "services/orders/data.json": "D: loaded by tested code, suite passes",
    "services/orders/other.json": "D: no coverage data",
  });
  assert.equal(detection(files, hit, "failed")["services/orders/data.json"], "D: loaded by tested code, suite not passing");
  assert.equal(detection(files, lcov({ "services/orders/load.ts": { hit: [], miss: [1, 2] } }))["services/orders/data.json"], "D: no coverage data");
});

test("a workflow is detected only when it runs on the pull request itself", () => {
  const steps = "jobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - run: true\n";
  const found = detection(
    {
      ".github/workflows/map.yml": `on:\n  pull_request:\n    types: [opened]\n${steps}`,
      ".github/workflows/list.yml": `on: [push, pull_request]\n${steps}`,
      ".github/workflows/one.yml": `on: pull_request\n${steps}`,
      ".github/workflows/target.yml": `on: pull_request_target\n${steps}`,
    },
    lcov({}),
  );
  assert.deepEqual(found, {
    ".github/workflows/list.yml": "D: workflow, runs on this pull request",
    ".github/workflows/map.yml": "D: workflow, runs on this pull request",
    ".github/workflows/one.yml": "D: workflow, runs on this pull request",
    ".github/workflows/target.yml": "D: not executable, no test signal",
  });
});
