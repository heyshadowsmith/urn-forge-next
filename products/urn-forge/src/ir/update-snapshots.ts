import { mkdirSync, writeFileSync } from "node:fs";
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
