import assert from "node:assert/strict";
import { test } from "node:test";
import * as v from "valibot";
import { hasMajor, majorOf, NodeCheckSchema, ValeCheckSchema, ValeTextSchema, valeOk, valeVersionOf, VersionTextSchema, nodeOk } from "./doctor.gen.ts";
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

test("has-major is true for a version that starts with digits after an optional v", () => {
  const cases: [string, boolean][] = [["v24.21.0", true], ["24.x", true], [" 26.0.0", true], ["\t24", true], ["\u00a024", false], ["", false], [">=24", false], ["v", false]];
  for (const [version, expected] of cases) assert.equal(hasMajor(v.parse(VersionTextSchema, { version })), expected, version);
});

test("major-of gives the digits at the start of the version, or 0", () => {
  const cases: [string, string][] = [["v24.21.0", "24"], ["24.x", "24"], [" 26.0.0", "26"], ["\t24", "24"], ["\u00a024", "0"], ["", "0"], [">=24", "0"]];
  for (const [version, expected] of cases) assert.equal(majorOf(v.parse(VersionTextSchema, { version })).toString(), expected, version);
});

test("vale-version-of gives the first version of three numbers in the output, or an empty text", () => {
  const cases: [string, string][] = [["vale version 3.29.0\n", "3.29.0"], ["vale version v3.12.1 (abc)", "3.12.1"], ["vale version unknown", ""]];
  for (const [output, expected] of cases) assert.equal(valeVersionOf(v.parse(ValeTextSchema, { "vale-output": output })), expected, output);
});

test("node-ok passes only with the pinned major version", () => {
  const cases: [string, string, boolean][] = [["24.x", "v24.21.0", true], ["24.x", "v26.0.0", false], ["24.x", "unknown", false], ["24.x", "v240.0.0", false]];
  for (const [range, version, expected] of cases) assert.equal(nodeOk(v.parse(NodeCheckSchema, { "node-range": range, "node-version": version })), expected, `${range} ${version}`);
});

test("vale-ok passes only at the pinned version", () => {
  const cases: [string, string, boolean][] = [["3.29.0", "vale version 3.29.0", true], ["3.29.0", "vale version 3.12.0", false], ["3.29.0", "vale version unknown", false]];
  for (const [wanted, output, expected] of cases) assert.equal(valeOk(v.parse(ValeCheckSchema, { "vale-wanted": wanted, "vale-output": output })), expected, output);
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
