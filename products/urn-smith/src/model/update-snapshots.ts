import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RUNTIME_DIRECTORY, TOOL_FILES } from "../emit/domain/emit.ts";
import { modelSnapshotFile, ratchetedModels } from "./snapshots.ts";

for (const { name, current } of ratchetedModels()) {
  const file = modelSnapshotFile(name);
  mkdirSync(new URL(".", file), { recursive: true });
  writeFileSync(file, current);
  process.stdout.write(`${name}\n`);
}

for (const [name, text] of Object.entries(TOOL_FILES)) {
  writeFileSync(join(RUNTIME_DIRECTORY, name), text());
  process.stdout.write(`${name}\n`);
}

