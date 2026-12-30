import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { paint, usesColor } from "./paint.ts";

const ESC = "\u001b[";

test("a problem line shows its place dim, its severity bold in red or yellow, and each colon of its rule URN in green", () => {
  assert.equal(
    paint("a.contract.yaml#/urn error: breaks urn:urn-smith:core:rule:known-key"),
    `${ESC}2ma.contract.yaml#/urn${ESC}22m ${ESC}1;31merror${ESC}22;39m: breaks urn${ESC}32m:${ESC}39murn-smith${ESC}32m:${ESC}39mcore${ESC}32m:${ESC}39mrule${ESC}32m:${ESC}39mknown-key`,
  );
  assert.equal(paint("b#/x warning: breaks urn:a:b"), `${ESC}2mb#/x${ESC}22m ${ESC}1;33mwarning${ESC}22;39m: breaks urn${ESC}32m:${ESC}39ma${ESC}32m:${ESC}39mb`);
});

test("the fix and cause labels are bold, and a written path is dim after a green word", () => {
  assert.equal(paint("  fix: Remove the key"), `  ${ESC}1mfix:${ESC}22m Remove the key`);
  assert.equal(paint("  cause: ENOENT"), `  ${ESC}1mcause:${ESC}22m ENOENT`);
  assert.equal(paint("  decided by: wholeCheck in the implementation"), `  ${ESC}1mdecided by:${ESC}22m wholeCheck in the implementation`);
  assert.equal(paint("wrote out/core.generated.ts"), `${ESC}32mwrote${ESC}39m ${ESC}2mout/core.generated.ts${ESC}22m`);
});

test("a line of any other shape keeps its text, with each URN colon in green", () => {
  assert.equal(paint("  Must have contract"), "  Must have contract");
  assert.equal(paint("  see urn:a:b"), `  see urn${ESC}32m:${ESC}39ma${ESC}32m:${ESC}39mb`);
});

test("color is on only for a terminal, and NO_COLOR with any value turns it off", () => {
  assert.equal(usesColor({ isTTY: true }, {}), true);
  assert.equal(usesColor({ isTTY: false }, {}), false);
  assert.equal(usesColor({}, {}), false);
  assert.equal(usesColor({ isTTY: true }, { NO_COLOR: "1" }), false);
  assert.equal(usesColor({ isTTY: true }, { NO_COLOR: "" }), true);
});

test("the output of the command through a pipe holds no escape code", () => {
  const cli = fileURLToPath(new URL("shell/cli.ts", import.meta.url));
  const result = spawnSync(process.execPath, [cli, "check", "contract", fileURLToPath(new URL("../../../examples", import.meta.url)), "/no/such/path"], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /error: breaks urn:/);
  assert.equal(result.stdout.includes(ESC), false);
});
