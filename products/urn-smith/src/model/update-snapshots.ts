import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RUNTIME_DIRECTORY, OWN_CONTRACT_FILES } from "../emit/typescript/emit.ts";
import { modelSnapshotFile, snapshotModels } from "./snapshots.ts";

for (const { name, current } of snapshotModels()) {
  const file = modelSnapshotFile(name);
  mkdirSync(new URL(".", file), { recursive: true });
  writeFileSync(file, current);
  process.stdout.write(`${name}\n`);
}

for (const [name, text] of Object.entries(OWN_CONTRACT_FILES)) {
  writeFileSync(join(RUNTIME_DIRECTORY, name), text());
  process.stdout.write(`${name}\n`);
}

