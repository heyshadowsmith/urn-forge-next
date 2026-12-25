import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { mutantsOf } from "./mutate.ts";
import { readWaivers } from "../shell/implementation-files.ts";
import { waives } from "./survivors.ts";
import type { WaiversRead } from "./waivers.ts";

const WHOLE = { function: "half", from: "0", to: "1", occurrence: "1", reason: "An even number has a whole half" };
const entry = (fields: Record<string, string | undefined>): string =>
  Object.entries({ ...WHOLE, ...fields })
    .filter(([, value]) => value !== undefined)
    .map(([key, value], index) => `${index === 0 ? "- " : "  "}${key}: ${String(value)}\n`)
    .join("");

const reading = (text: string): WaiversRead => {
  const folder = mkdtempSync(join(tmpdir(), "waivers-"));
  try {
    const path = join(folder, "a.waivers.yaml");
    writeFileSync(path, text);
    return readWaivers(path);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

test("each waiver is read with the line where it starts, and a number or a boolean with no quotes stays text", () => {
  assert.deepEqual(reading(`# reviewed\n${entry({})}${entry({ file: "rules.ts", from: "true", to: "false", occurrence: "12" })}`), {
    waivers: [
      { line: 2, ...WHOLE, occurrence: 1 },
      { line: 7, ...WHOLE, file: "rules.ts", from: "true", to: "false", occurrence: 12 },
    ],
    malformed: [],
  });
});

test("a missing file and a file with only comments hold no waiver", () => {
  assert.deepEqual(readWaivers(join(tmpdir(), "no-such.waivers.yaml")), { waivers: [], malformed: [] });
  assert.deepEqual(reading("# none yet\n"), { waivers: [], malformed: [] });
  assert.deepEqual(reading(""), { waivers: [], malformed: [] });
});

test("an entry that lacks a key, has another key or has a wrong value is malformed, and the entries around it are read", () => {
  const cases = [{ function: undefined }, { from: undefined }, { to: undefined }, { occurrence: undefined }, { reason: undefined }, { reason: '" "' }, { reason: "" }, { line: "3" }, { occurrence: "0" }, { occurrence: "one" }, { occurrence: "1.5" }, { from: "[a]" }];
  for (const fields of cases) {
    const { waivers, malformed } = reading(`${entry({})}${entry(fields)}${entry({})}`);
    assert.deepEqual([malformed, waivers.length], [[6], 2], JSON.stringify(fields));
  }
  assert.deepEqual(reading("- half\n").malformed, [1]);
});

test("a file that is not a list, or that is not YAML, is malformed", () => {
  assert.deepEqual(reading("function: double\n"), { waivers: [], malformed: [1] });
  assert.deepEqual(reading("half\n"), { waivers: [], malformed: [1] });
  assert.deepEqual(reading(`${entry({})}- function: [\n`).waivers, []);
  assert.notDeepEqual(reading(`${entry({})}- function: [\n`).malformed, []);
  assert.deepEqual(reading("- function: a\n  function: b\n").malformed, [2]);
});

test("a waiver matches only the mutant with its function, its text, its replacement and its occurrence", () => {
  const [found] = mutantsOf("const f = (a: number) => a + a;\n");
  assert.ok(found !== undefined);
  const mutant = { ...found, path: "f.ts", shown: "f.ts" };
  const right = { path: "f.ts", line: 1, function: "f", from: "+", to: "-", occurrence: 1, reason: "Shows the edge" };
  assert.equal(waives(right, mutant), true);
  for (const wrong of [{ path: "g.ts" }, { function: "g" }, { from: "-" }, { to: "*" }, { occurrence: 2 }]) assert.equal(waives({ ...right, ...wrong }, mutant), false, JSON.stringify(wrong));
});
