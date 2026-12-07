import { mkdirSync, writeFileSync } from "node:fs";
import { snapshotOf } from "./ratchet.ts";
import { ratchetedContracts, snapshotFile } from "./snapshots.ts";

for (const { name, model } of ratchetedContracts()) {
  const file = snapshotFile(name);
  mkdirSync(new URL(".", file), { recursive: true });
  writeFileSync(file, snapshotOf(model));
  process.stdout.write(`${name}\n`);
}
