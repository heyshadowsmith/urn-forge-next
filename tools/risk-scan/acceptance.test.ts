import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createRepo, lcov, range, SECTION_4_CONFIG, type Files, type Repo } from "./fixture.ts";
import { serialize } from "./report.ts";
import { scan, type ScanInput } from "./scan.ts";
import type { Adapters, Report, Unit } from "./types.ts";

const repos: Repo[] = [];
after(() => repos.forEach((r) => r.remove()));

const REGISTRY = "auth.webauthn_login:\n  default: off\n";
const SESSION = [
  "export function sessionTtl(role: string): number {",
  "  const base = 3600;",
  "  const extra = role.length;",
  "  const total = base + extra;",
  "  const capped = Math.min(total, 7200);",
  "  const result = capped * 1;",
  "  return result;",
  "}",
  "",
].join("\n");
const SESSION_FIXED = SESSION.replace("3600;", "1800;")
  .replace("role.length;", "role.length * 2;")
  .replace("base + extra;", "extra + base;")
  .replace("7200);", "3600);")
  .replace("capped * 1;", "capped * 1 + 0;");
const SESSION_FIX_LINES = range(2, 6);

const ordersFiles = (name: string): Files =>
  Object.fromEntries(
    range(1, 120).map((i) => [
      `services/orders/f${i}.ts`,
      range(1, 25).map((k) => `export const v${i}_${k} = (${name}: number): number => ${name} + ${k};`).join("\n") + "\n",
    ]),
  );

const commitMessage = (header: string, trailers: string[]): string => `${header}\n\nBecause it matters.\n\n${trailers.join("\n")}`;

interface Setup {
  base?: Files;
  commits: { files: Files; message: string }[];
  coverage?: string;
  adapters?: Adapters;
  prBody?: string;
  suite?: ScanInput["suite"];
}

const run = (setup: Setup): Report => {
  const repo = createRepo();
  repos.push(repo);
  repo.commit({ "risk-map.yml": SECTION_4_CONFIG, "flags/registry.yml": REGISTRY, "README.md": "# Fixture\n", ...setup.base }, "chore: start\n\nBecause.\n\nEffect: none");
  repo.branch("pr");
  for (const c of setup.commits) repo.commit(c.files, c.message);
  return scan({
    cwd: repo.dir,
    base: "main",
    head: "pr",
    coverage: setup.coverage ?? "",
    suite: setup.suite ?? "passed",
    prBody: setup.prBody,
    openPrs: [],
    adapters: setup.adapters,
  }).report;
};

const unit = (report: Report, path: string): Unit => {
  const found = report.units.find((u) => u.path === path);
  assert.ok(found, `no unit ${path}`);
  return found;
};

const sod = (u: Unit): string => `${u.S} × ${u.O} × ${u.D} = ${u.rpn}`;

const T1 = { files: ordersFiles("newTotal"), message: commitMessage("refactor: rename oldTotal to newTotal", ["Effect: none"]) };
const T2 = (lines = SESSION_FIX_LINES, hits = 2) => ({
  commit: { files: { "services/auth/session.ts": SESSION_FIXED }, message: commitMessage("fix: shorten sessions", ["Effect: modify"]) },
  coverage: hits < 0 ? "" : lcov({ "services/auth/session.ts": { hit: lines.slice(0, hits), miss: lines.slice(hits) } }),
});
const ordersBase = ordersFiles("oldTotal");
const authBase = { "services/auth/session.ts": SESSION };

test("T1: a 3,000-line verified rename is auto", () => {
  const report = run({ base: ordersBase, commits: [T1] });
  assert.equal(report.risk, 3);
  assert.equal(sod(unit(report, "services/orders/f1.ts")), "3 × 1 × 1 = 3");
  assert.equal(unit(report, "services/orders/f1.ts").verification, "mechanical");
  assert.equal(report.verdict, "auto");
});

test("T2: a 5-line auth fix at 40% coverage is elevated", () => {
  const t2 = T2();
  const report = run({ base: authBase, commits: [t2.commit], coverage: t2.coverage });
  assert.equal(sod(unit(report, "services/auth/session.ts")), "5 × 3 × 4 = 60");
  assert.equal(report.verdict, "elevated");
  assert.deepEqual(report.overrides, ["S4_min_review", "S5_min_elevated"]);
});

test("T3: the same fix with no coverage is blocked by the S4 and D5 override", () => {
  const t2 = T2(SESSION_FIX_LINES, 0);
  const report = run({ base: authBase, commits: [t2.commit], coverage: t2.coverage });
  assert.equal(sod(unit(report, "services/auth/session.ts")), "5 × 3 × 5 = 75");
  assert.equal(report.verdict, "blocked");
  assert.ok(report.overrides.includes("S4_D5_blocked"));
});

test("T4: a rename and a fix in separate commits split by cherry-pick", () => {
  const t2 = T2();
  const report = run({ base: { ...ordersBase, ...authBase }, commits: [T1, t2.commit], coverage: t2.coverage });
  assert.equal(report.risk, 60);
  assert.equal(report.verdict, "split");
  assert.ok(report.homogeneity.failed.includes("H1"));
  const plan = report.split_plan!;
  assert.equal(plan.strategy, "cherry-pick");
  assert.deepEqual(plan.groups.map((g) => [g.step, g.band]), [["prepare", "auto"], ["modify", "elevated"]]);
  assert.deepEqual(plan.manual, []);
});

test("T5: the same changes in one commit split file by file", () => {
  const t2 = T2();
  const report = run({
    base: { ...ordersBase, ...authBase },
    commits: [{ files: { ...T1.files, ...t2.commit.files }, message: commitMessage("fix: rename and shorten sessions", ["Effect: modify"]) }],
    coverage: t2.coverage,
  });
  assert.equal(report.verdict, "split");
  assert.ok(report.homogeneity.failed.includes("H1"));
  assert.equal(report.split_plan!.strategy, "file-level");
  assert.equal(report.split_plan!.manual.length, 1);
});

test("T6: 2,000 lines of docs are auto", () => {
  const report = run({
    commits: [{ files: { "docs/guide.md": range(1, 2000).map((n) => `Line ${n}.`).join("\n") + "\n" }, message: commitMessage("docs: add the guide", ["Effect: none"]) }],
  });
  assert.equal(sod(unit(report, "docs/guide.md")), "1 × 1 × 1 = 1");
  assert.equal(report.verdict, "auto");
});

const WEBAUTHN = [
  'export const FLAG = "auth.webauthn_login";',
  ...range(1, 249).map((n) => `export const step${n} = (x: number): number => x + ${n};`),
].join("\n") + "\n";

test("T7: a new endpoint behind a default-off flag is elevated by the S5 override", () => {
  const report = run({
    base: authBase,
    commits: [
      {
        files: { "services/auth/webauthn.ts": WEBAUTHN, "tests/auth/webauthn.test.ts": 'import "../../services/auth/webauthn.ts";\n' },
        message: commitMessage("feat: add WebAuthn login endpoint behind flag", ["Effect: additive", "Flag: auth.webauthn_login"]),
      },
    ],
    coverage: lcov({ "services/auth/webauthn.ts": { hit: range(1, 17), miss: range(18, 20) } }),
  });
  assert.equal(sod(unit(report, "services/auth/webauthn.ts")), "5 × 2 × 2 = 20");
  assert.equal(report.verdict, "elevated");
});

const FLIP = { files: { "flags/registry.yml": "auth.webauthn_login:\n  default: on\n" }, message: commitMessage("feat: enable auth.webauthn_login", ["Effect: modify"]) };

test("T8: a one-line flag flip is review", () => {
  const report = run({ base: { "services/auth/webauthn.ts": WEBAUTHN }, commits: [FLIP] });
  assert.equal(sod(unit(report, "flags/registry.yml")), "3 × 3 × 2 = 18");
  assert.equal(report.verdict, "review");
});

test("T9: a flip before its code is on main is blocked", () => {
  const report = run({ commits: [FLIP] });
  assert.equal(report.risk, 18);
  assert.equal(report.verdict, "blocked");
  assert.deepEqual(report.atomicity.failed, ["flag-flips-last"]);
});

const passingSchema: Adapters = { schema: { migrationChecks: () => true } };
const ADD_COLUMN = { "db/migrations/0002_add_note.sql": "ALTER TABLE invoices ADD COLUMN note text;\n" };

test("T10: a nullable column is elevated by the S5 override", () => {
  const report = run({ commits: [{ files: ADD_COLUMN, message: commitMessage("feat: add a note to invoices", ["Effect: additive"]) }], adapters: passingSchema });
  assert.equal(sod(unit(report, "db/migrations/0002_add_note.sql")), "5 × 2 × 2 = 20");
  assert.equal(report.verdict, "elevated");
});

test("T11: a migration with code that reads it must split", () => {
  const report = run({
    commits: [
      { files: ADD_COLUMN, message: commitMessage("feat: add a note to invoices", ["Effect: additive"]) },
      { files: { "services/billing/notes.ts": "export const noteOf = (row: { note: string }): string => row.note;\n" }, message: commitMessage("feat: read invoice notes", ["Effect: additive"]) },
    ],
    adapters: passingSchema,
  });
  assert.equal(report.verdict, "split");
  assert.deepEqual(report.homogeneity.failed, ["H3"]);
});

test("T12: DROP COLUMN declared as modify is invalid", () => {
  const report = run({
    commits: [{ files: { "db/migrations/0003_drop.sql": "ALTER TABLE invoices DROP COLUMN amount_cents;\n" }, message: commitMessage("fix: drop the old amount column", ["Effect: modify"]) }],
    adapters: passingSchema,
  });
  assert.equal(report.verdict, "invalid");
  assert.ok(report.invalid.some((f) => f.rule === "effect-under-declared"));
});

test("T13: a refactor that edits an existing test is invalid", () => {
  const calc = "export function price(n: number): number {\n  return n * 1.2;\n}\n";
  const extracted = "const tax = (n: number): number => n * 0.2;\nexport function price(n: number): number {\n  return n + tax(n);\n}\n";
  const report = run({
    base: { "services/orders/calc.ts": calc, "tests/orders/calc.test.ts": "price(1);\n" },
    commits: [{ files: { "services/orders/calc.ts": extracted, "tests/orders/calc.test.ts": "price(2);\n" }, message: commitMessage("refactor: extract the tax rate", ["Effect: none"]) }],
    coverage: lcov({ "services/orders/calc.ts": { hit: range(1, 4), miss: [] } }),
  });
  assert.equal(report.verdict, "invalid");
  assert.ok(report.invalid.some((f) => f.rule === "effect-none"));
});

const COPY_BASE = range(1, 150).map((k) => `export const s${k} = "old ${k}";`).join("\n") + "\n";
const COPY_HEAD = COPY_BASE.replace(/"old /g, '"new ');

test("T14: a risky fix diluted by 300 copy lines must split", () => {
  const t2 = T2();
  const report = run({
    base: { ...authBase, "web/src/copy/strings.ts": COPY_BASE },
    commits: [t2.commit, { files: { "web/src/copy/strings.ts": COPY_HEAD }, message: commitMessage("fix: update checkout copy", ["Effect: modify"]) }],
    coverage: `${t2.coverage}\n${lcov({ "web/src/copy/strings.ts": { hit: range(1, 150), miss: [] } })}`,
  });
  assert.equal(sod(unit(report, "web/src/copy/strings.ts")), "2 × 4 × 3 = 24");
  assert.equal(report.risk, 60);
  assert.equal(report.verdict, "split");
  assert.deepEqual(report.homogeneity.failed, ["H2"]);
  assert.equal(report.homogeneity.top_band_share, 0.032);
});

test("T15: a 600-line change at 85% coverage is elevated", () => {
  const before = range(1, 300).map((k) => `export const b${k} = ${k};`).join("\n") + "\n";
  const afterText = range(1, 300).map((k) => `export const b${k} = ${k + 1};`).join("\n") + "\n";
  const report = run({
    base: { "services/orders/big.ts": before },
    commits: [{ files: { "services/orders/big.ts": afterText }, message: commitMessage("fix: shift the order values", ["Effect: modify"]) }],
    coverage: lcov({ "services/orders/big.ts": { hit: range(1, 255), miss: range(256, 300) } }),
  });
  assert.equal(sod(unit(report, "services/orders/big.ts")), "3 × 5 × 3 = 45");
  assert.equal(report.verdict, "elevated");
});

test("T16: an unmatched script with no coverage is elevated and listed", () => {
  const before = range(1, 20).map((k) => `value_${k} = ${k}`).join("\n") + "\n";
  const afterText = range(1, 20).map((k) => (k <= 10 ? `value_${k} = ${k * 10}` : `value_${k} = ${k}`)).join("\n") + "\n";
  const report = run({
    base: { "scripts/report.py": before },
    commits: [{ files: { "scripts/report.py": afterText }, message: commitMessage("fix: scale the report", ["Effect: modify"]) }],
    coverage: lcov({ "services/other.ts": { hit: [1], miss: [] } }),
  });
  assert.equal(sod(unit(report, "scripts/report.py")), "3 × 3 × 5 = 45");
  assert.equal(report.verdict, "elevated");
  assert.deepEqual(report.unmatched, ["scripts/report.py"]);
});

test("T17: a minor dependency bump with its lockfile is review", () => {
  const manifest = (v: string) => JSON.stringify({ name: "app", dependencies: { "left-pad": v } }, null, 2) + "\n";
  const lock = (v: string) => JSON.stringify({ name: "app", lockfileVersion: 3, packages: { "node_modules/left-pad": { version: v } } }, null, 2) + "\n";
  const report = run({
    base: { "package.json": manifest("^1.2.0"), "package-lock.json": lock("1.2.0") },
    commits: [{ files: { "package.json": manifest("^1.3.0"), "package-lock.json": lock("1.3.0") }, message: commitMessage("chore: bump left-pad", ["Effect: modify"]) }],
  });
  assert.equal(sod(unit(report, "package.json")), "3 × 3 × 3 = 27");
  assert.equal(sod(unit(report, "package-lock.json")), "1 × 1 × 1 = 1");
  assert.equal(report.verdict, "review");
});

test("T18: a feat commit that declares Effect none is invalid", () => {
  const report = run({
    commits: [{ files: { "services/orders/new.ts": "export const x = 1;\n" }, message: commitMessage("feat: add x", ["Effect: none"]) }],
  });
  assert.equal(report.verdict, "invalid");
  assert.ok(report.invalid.some((f) => f.rule === "trailer-effect-type-compat"));
});

test("T19: a risk map edit that still validates is elevated by the S5 override", () => {
  const report = run({
    commits: [{ files: { "risk-map.yml": SECTION_4_CONFIG.replace("d3_min_coverage: 50", "d3_min_coverage: 55") }, message: commitMessage("fix: raise the partial coverage bar", ["Effect: modify"]) }],
  });
  assert.equal(sod(unit(report, "risk-map.yml")), "5 × 3 × 2 = 30");
  assert.equal(report.verdict, "elevated");
});

test("T20: scanning twice on different days gives byte-identical reports", (t) => {
  const t2 = T2();
  const repo = createRepo();
  repos.push(repo);
  repo.commit({ "risk-map.yml": SECTION_4_CONFIG, "flags/registry.yml": REGISTRY, ...authBase }, "chore: start\n\nBecause.\n\nEffect: none");
  repo.branch("pr");
  repo.commit(t2.commit.files, t2.commit.message);
  const once = (): string => serialize(scan({ cwd: repo.dir, base: "main", head: "pr", coverage: t2.coverage, suite: "passed", openPrs: [] }).report);
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-03-01T00:00:00Z") });
  const first = once();
  t.mock.timers.setTime(Date.parse("2027-09-15T12:00:00Z"));
  const second = once();
  assert.equal(first, second);
});

test("a pure move of a build file joins the change around it, but a moved code file still splits", () => {
  const ci = "name: ci\non: push\njobs: {}\n";
  const build = run({
    base: { ".github/old/ci.yml": ci, "Makefile": "all:\n\techo one\n" },
    commits: [
      { files: { ".github/old/ci.yml": null, ".github/new/ci.yml": ci }, message: commitMessage("build: move ci", ["Effect: none"]) },
      { files: { "Makefile": "all:\n\techo two\n" }, message: commitMessage("feat: change make", ["Effect: modify"]) },
    ],
  });
  assert.equal(build.homogeneity.failed.includes("H1"), false);
  const code = run({
    base: { ...ordersBase, ...authBase },
    commits: [{ files: { "services/orders/f1.ts": null, "services/orders/moved.ts": ordersBase["services/orders/f1.ts"], ...T2().commit.files }, message: commitMessage("fix: move f1 and shorten sessions", ["Effect: modify"]) }],
    coverage: T2().coverage,
  });
  assert.ok(code.homogeneity.failed.includes("H1"));
});

const CART = ["export function cartTotal(prices: number[]): number {", "  const sum = prices.reduce((a, b) => a + b, 0);", "  return sum;", "}", ""].join("\n");
const CART_FIXED = CART.replace("a + b, 0);", "a + b, 0) + 0;");
const CART_TEST = 'import { cartTotal } from "../../services/cart/cart.ts";\nexport const sumsTwo = cartTotal([1, 2]) === 3;\n';
const cartFix = { files: { "services/cart/cart.ts": CART_FIXED }, message: commitMessage("fix: sum the cart", ["Effect: modify"]) };
const cartTest = { files: { "tests/cart/cart.test.ts": CART_TEST }, message: commitMessage("test: sum the cart", ["Effect: none"]) };
const cartCoverage = lcov({ "services/cart/cart.ts": { hit: [2, 3], miss: [] } });

test("a covered fix that brings its own new test scores auto", () => {
  const report = run({ base: { "services/cart/cart.ts": CART }, commits: [cartTest, cartFix], coverage: cartCoverage });
  assert.equal(sod(unit(report, "services/cart/cart.ts")), "3 × 3 × 1 = 9");
  assert.equal(report.verdict, "auto");
});

test("the same fix without a new test scores review", () => {
  const report = run({ base: { "services/cart/cart.ts": CART }, commits: [cartFix], coverage: cartCoverage });
  assert.equal(sod(unit(report, "services/cart/cart.ts")), "3 × 3 × 3 = 27");
  assert.equal(report.verdict, "review");
});

test("a fix that edits an existing test gets no credit for a new test", () => {
  const report = run({
    base: { "services/cart/cart.ts": CART, "tests/cart/old.test.ts": "export const ok = true;\n" },
    commits: [{ files: { "tests/cart/old.test.ts": "export const ok = 1 === 1;\n", "tests/cart/cart.test.ts": CART_TEST }, message: commitMessage("test: sum the cart", ["Effect: none"]) }, cartFix],
    coverage: cartCoverage,
  });
  assert.equal(sod(unit(report, "services/cart/cart.ts")), "3 × 3 × 3 = 27");
});

test("a docs file at a guarded tier keeps its pull request out of auto", () => {
  const report = run({ base: { "infra/guide.md": "# Guide\n" }, commits: [{ files: { "infra/guide.md": "# Guide\n\nMore.\n" }, message: commitMessage("docs: say more", ["Effect: none"]) }] });
  assert.equal(unit(report, "infra/guide.md").S, 4);
  assert.equal(report.verdict, "review");
});

test("the scan gives the same report each time for the same diff", () => {
  const setup = { base: { "services/cart/cart.ts": CART }, commits: [cartTest, cartFix], coverage: cartCoverage };
  assert.equal(serialize(run(setup)), serialize(run(setup)));
});
