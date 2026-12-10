import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { coreText, RUNTIME_DIRECTORY } from "../emit/domain/emit.ts";
import { hostedFiles, writeHosted } from "../emit/domain/hosted.ts";
import { snapshotOf } from "./ratchet.ts";
import { ratchetedContracts, snapshotFile } from "./snapshots.ts";
import { modelSnapshotFile, ratchetedModels } from "../model/snapshots.ts";

for (const { name, model } of ratchetedContracts()) {
  const file = snapshotFile(name);
  mkdirSync(new URL(".", file), { recursive: true });
  writeFileSync(file, snapshotOf(model));
  process.stdout.write(`${name}\n`);
}

for (const { name, current } of ratchetedModels()) {
  const file = modelSnapshotFile(name);
  mkdirSync(new URL(".", file), { recursive: true });
  writeFileSync(file, current);
  process.stdout.write(`${name}\n`);
}

writeFileSync(join(RUNTIME_DIRECTORY, "core.gen.ts"), coreText());
process.stdout.write("core.gen.ts\n");

const hosted = hostedFiles();
for (const line of hosted.lines) process.stderr.write(`${line}\n`);
for (const path of writeHosted(hosted)) process.stdout.write(`${path}\n`);
if (hosted.lines.length > 0) process.exitCode = 1;
