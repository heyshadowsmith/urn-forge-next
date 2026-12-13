import assert from "node:assert/strict";
import { test } from "node:test";
import { checkGh, checkNode, checkVale, checkVercel, failed, format, type Probe } from "./doctor.ts";

const probe = (overrides: Partial<Probe> = {}): Probe => ({
  nodeVersion: "v24.21.0",
  ci: false,
  read: () => undefined,
  run: () => ({ status: 0, stdout: "", stderr: "" }),
  ...overrides,
});

const manifest = { engines: { node: "24.x" }, config: { vale: "3.29.0" } };

test("Node.js must match the major version in engines", () => {
  assert.equal(checkNode(manifest, "v24.21.0").ok, true);
  assert.equal(checkNode(manifest, "v26.0.0").ok, false);
  assert.equal(checkNode({}, "v24.21.0").ok, false);
  assert.equal(checkNode(manifest, "unknown").detail, "unknown does not match 24.x");
});

test("Vale must be installed at the pinned version", () => {
  assert.equal(checkVale(manifest, probe({ run: () => ({ status: 0, stdout: "vale version 3.29.0", stderr: "" }) })).ok, true);
  assert.equal(checkVale(manifest, probe({ run: () => ({ status: 0, stdout: "vale version 3.12.0", stderr: "" }) })).ok, false);
  const missing = checkVale(manifest, probe({ run: () => ({ status: null, stdout: "", stderr: "" }) }));
  assert.equal(missing.ok, false);
  assert.match(missing.fix ?? "", /pipx install vale==3\.29\.0\.0/);
  assert.equal(checkVale(manifest, probe({ run: () => ({ status: 0, stdout: "vale version unknown", stderr: "" }) })).detail, "an unknown version does not match 3.29.0");
});

test("the GitHub CLI is optional and skipped in CI", () => {
  assert.equal(checkGh(probe({ run: () => ({ status: 1, stdout: "", stderr: "" }) })).required, false);
  assert.equal(checkGh(probe({ ci: true, run: () => ({ status: 1, stdout: "", stderr: "" }) })).ok, true);
});

test("each site must set its Vercel build settings", () => {
  const full = JSON.stringify({ framework: "vitepress", installCommand: "npm install --ignore-scripts", outputDirectory: ".vitepress/dist", ignoreCommand: "true" });
  assert.equal(checkVercel("knowledge", probe({ read: () => full })).ok, true);
  assert.equal(checkVercel("knowledge", probe()).ok, false);
  assert.equal(checkVercel("knowledge", probe({ read: () => "{" })).ok, false);
  assert.match(checkVercel("knowledge", probe({ read: () => "{}" })).detail, /installCommand/);
});

test("hook output lists only problems, and a warning does not fail", () => {
  const warning = { name: "GitHub CLI", ok: false, required: false, detail: "not signed in" };
  const good = { name: "Vale", ok: true, required: true, detail: "3.29.0 matches 3.29.0" };
  assert.equal(failed([good, warning]), false);
  assert.equal(format([good], true), "");
  assert.match(format([good, warning], true), /warning: GitHub CLI/);
  assert.doesNotMatch(format([good, warning], true), /ok: Vale/);
});
