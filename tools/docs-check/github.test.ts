import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { MARKER, serialize } from "./report.ts";
import type { Report } from "./run.ts";

const ADAPTER = new URL("./github.ts", import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), "docs-gh-"));
after(() => rmSync(dir, { recursive: true, force: true }));

writeFileSync(
  join(dir, "gh"),
  `#!/usr/bin/env node
const fs = require("node:fs");
const args = process.argv.slice(2);
fs.appendFileSync(process.env.GH_LOG, JSON.stringify(args) + "\\n");
const path = args.find((a) => a.startsWith("repos/")) ?? "";
const state = JSON.parse(process.env.GH_STATE);
if (args.includes("-X") && path.endsWith("/labels") && !path.includes("/issues/") && state.labelExists) { process.stderr.write("HTTP 422: Validation Failed"); process.exit(1); }
if (args.includes("-X")) process.stdout.write("{}");
else if (path.includes("/comments?")) process.stdout.write(JSON.stringify(path.endsWith("page=1") ? state.comments : []));
else process.stdout.write(JSON.stringify({ labels: state.labels.map((name) => ({ name })) }));
`,
);
chmodSync(join(dir, "gh"), 0o755);

const reportOf = (failures: number, mode: Report["mode"] = "shadow"): Report => ({
  schema_version: 1,
  mode,
  base: "b",
  head: "h",
  failures: Array.from({ length: failures }, (_, i) => ({ rule: "drift", path: `f${i}`, message: "m" })),
});

let count = 0;
const adapter = (report: Report | undefined, state: { comments?: { id: number; body: string }[]; labels?: string[]; labelExists?: boolean } = {}): string[] => {
  count++;
  const log = join(dir, `log-${count}`);
  const reportPath = join(dir, `report-${count}.json`);
  const commentPath = join(dir, `comment-${count}.md`);
  writeFileSync(log, "");
  if (report !== undefined) writeFileSync(reportPath, serialize(report));
  writeFileSync(commentPath, `${MARKER}\nnew`);
  const result = spawnSync(process.execPath, [ADAPTER, "o/r", "7", "abc", reportPath, commentPath], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${dir}:${process.env.PATH}`, GH_LOG: log, GH_STATE: JSON.stringify({ comments: [], labels: [], ...state }) },
  });
  assert.equal(result.status, 0, result.stderr);
  return readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line) as string[]).filter((c) => c.includes("-X")).map((c) => c.slice(1).join(" "));
};

test("a missing report sets an error status", () => {
  assert.deepEqual(adapter(undefined), ["-X POST repos/o/r/statuses/abc -f state=error -f context=docs-check -f description=The docs check could not run"]);
});

test("in shadow mode problems are reported but the status passes", () => {
  assert.deepEqual(adapter(reportOf(2), { labels: ["docs:ok", "other"] }), [
    `-X POST repos/o/r/issues/7/comments -f body=${MARKER}\nnew`,
    "-X DELETE repos/o/r/issues/7/labels/docs%3Aok",
    "-X POST repos/o/r/labels -f name=docs:problems -f color=d93f0b",
    "-X POST repos/o/r/issues/7/labels -f labels[]=docs:problems",
    "-X POST repos/o/r/statuses/abc -f state=success -f context=docs-check -f description=shadow: 2 problems",
  ]);
});

test("when enforced, problems fail and a clean PR passes", () => {
  assert.deepEqual(adapter(reportOf(1, "enforce"), { comments: [{ id: 5, body: `${MARKER}\nold` }], labels: ["docs:problems"] }), [
    `-X PATCH repos/o/r/issues/comments/5 -f body=${MARKER}\nnew`,
    "-X POST repos/o/r/statuses/abc -f state=failure -f context=docs-check -f description=1 problem",
  ]);
  assert.deepEqual(adapter(reportOf(0, "enforce"), { comments: [{ id: 5, body: `${MARKER}\nnew` }], labels: ["docs:problems"], labelExists: true }), [
    "-X DELETE repos/o/r/issues/7/labels/docs%3Aproblems",
    "-X POST repos/o/r/labels -f name=docs:ok -f color=0e8a16",
    "-X POST repos/o/r/issues/7/labels -f labels[]=docs:ok",
    "-X POST repos/o/r/statuses/abc -f state=success -f context=docs-check -f description=no problems",
  ]);
});
