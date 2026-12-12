import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { GENERATED, hostedDriftErrors, typeErrors } from "../../gate.ts";
import { ratchetedModels } from "../../model/snapshots.ts";
import { hostedFiles, SELF_HOSTED_DOMAIN, writeHosted } from "./hosted.ts";

const FIXTURES = fileURLToPath(new URL("../../../fixtures/domain/", import.meta.url));

const scratch = (): string => {
  mkdirSync(GENERATED, { recursive: true });
  return mkdtempSync(join(GENERATED, "hosted-"));
};

const contract = (domain: string, uses: string[], definition: string): string =>
  [
    "contract:",
    "  namespace: acme",
    `  domain: ${domain}`,
    "  version: 1.0.0",
    "  description: A domain of the test",
    "  intent: Gives the test a contract",
    "  compatibility:",
    "    callers: refuse-unknown",
    ...(uses.length === 0 ? ["uses: none"] : ["uses:", ...uses.map((urn) => `  ${urn}: 1.0.0`)]),
    "definitions:",
    "  item:",
    "    description: The item of the test",
    "    intent: Gives the test a definition",
    `    type: ${definition}`,
    "    type-parameters: none",
    "    rules: none",
    "rules: none",
    "operations: none",
    "",
  ].join("\n");

test("a self-hosted contract in the product imports the runtime and the core of the product, and type-checks", () => {
  const out = scratch();
  try {
    const folder = join(out, "math");
    mkdirSync(folder);
    const hosted = hostedFiles({ math: folder }, { contracts: FIXTURES });
    assert.deepEqual(hosted.lines, []);
    assert.deepEqual(Object.keys(hosted.files), [join(folder, "math.gen.ts")]);
    assert.deepEqual(Object.keys(hosted.stubs), [join(folder, "math.core.ts")]);
    const text = hosted.files[join(folder, "math.gen.ts")] ?? "";
    assert.match(text, /^import \* as rt from "\.\.\/\.\.\/\.\.\/src\/emit\/domain\/runtime\.ts";$/m);
    assert.match(text, /^import \* as core from "\.\.\/\.\.\/\.\.\/src\/emit\/domain\/core\.gen\.ts";$/m);
    writeHosted(hosted);
    assert.deepEqual(typeErrors(folder), []);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("self-hosted contracts in different folders import each other by relative path", () => {
  const out = scratch();
  try {
    const [contracts, a, b] = ["contracts", "a", "b"].map((name) => join(out, name)) as [string, string, string];
    for (const folder of [contracts, a, b]) mkdirSync(folder);
    writeFileSync(join(contracts, "catalog.contract.yaml"), contract("catalog", [], "string"));
    writeFileSync(join(contracts, "billing.contract.yaml"), contract("billing", ["urn:acme:catalog"], "urn:acme:catalog:definition:item"));
    const hosted = hostedFiles({ catalog: a, billing: b }, { contracts });
    assert.deepEqual(hosted.lines, []);
    assert.deepEqual(Object.keys(hosted.files).sort(), [join(a, "catalog.gen.ts"), join(b, "billing.gen.ts")]);
    assert.match(hosted.files[join(b, "billing.gen.ts")] ?? "", /^import \* as catalog from "\.\.\/a\/catalog\.gen\.ts";$/m);
    writeHosted(hosted);
    assert.deepEqual([...typeErrors(a), ...typeErrors(b)], []);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("the drift check passes on the repository, and names each self-hosted file that differs from what the build writes", () => {
  assert.deepEqual(hostedDriftErrors(), []);
  const out = scratch();
  try {
    const folder = join(out, "math");
    mkdirSync(folder);
    const locations = { math: folder };
    const options = { contracts: FIXTURES };
    assert.deepEqual(hostedDriftErrors(locations, options), [`${join(folder, "math.gen.ts")} differs from what the build writes`]);
    writeHosted(hostedFiles(locations, options));
    assert.deepEqual(hostedDriftErrors(locations, options), []);
    writeFileSync(join(folder, "math.gen.ts"), "export {};\n");
    assert.deepEqual(hostedDriftErrors(locations, options), [`${join(folder, "math.gen.ts")} differs from what the build writes`]);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("the drift check prints each problem of a self-hosted contract and writes nothing for it", () => {
  const out = scratch();
  try {
    writeFileSync(join(out, "billing.contract.yaml"), contract("billing", ["urn:acme:catalog"], "urn:acme:catalog:definition:item"));
    const hosted = hostedFiles({ billing: out }, { contracts: out });
    assert.deepEqual(hosted.files, {});
    assert.ok(hosted.lines.length > 0 && hosted.lines.every((line) => line.startsWith(`${join(out, "billing.contract.yaml")}#`)), hosted.lines.join("\n"));
    assert.deepEqual(hostedDriftErrors({ billing: out }, { contracts: out }), hosted.lines);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("a self-hosted contract may not take the key core, which names the snapshot of the core contract", () => {
  const out = scratch();
  try {
    writeFileSync(join(out, "core.contract.yaml"), contract("core", [], "string"));
    const hosted = hostedFiles({ core: out }, { contracts: out });
    assert.deepEqual({ lines: hosted.lines, models: hosted.models, files: hosted.files }, { lines: ["core: the key core names the snapshot of the core contract, so give the contract a folder, such as urnforge/core"], models: {}, files: {} });
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("the ratchet locks the model of each self-hosted contract by its name in the list, which never meets the core's", () => {
  assert.deepEqual(
    ratchetedModels().map(({ name }) => name),
    ["domain/core", ...Object.keys(SELF_HOSTED_DOMAIN).map((name) => `domain/${name}`), "examples/account-management", "examples/invoice-management", "examples/shipment-management"],
  );
  const out = scratch();
  try {
    mkdirSync(join(out, "acme"));
    writeFileSync(join(out, "acme", "core.contract.yaml"), contract("core", [], "string"));
    assert.deepEqual(
      ratchetedModels({ "acme/core": out }, { contracts: out }).map(({ name }) => name),
      ["domain/core", "domain/acme/core", "examples/account-management", "examples/invoice-management", "examples/shipment-management"],
    );
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
