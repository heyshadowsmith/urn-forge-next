import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { coreText, RUNTIME_DIRECTORY } from "../emit/domain/emit.ts";
import { modelSnapshotFile, ratchetedModels } from "./snapshots.ts";

for (const { name, current } of ratchetedModels()) {
  const file = modelSnapshotFile(name);
  mkdirSync(new URL(".", file), { recursive: true });
  writeFileSync(file, current);
  process.stdout.write(`${name}\n`);
}

writeFileSync(join(RUNTIME_DIRECTORY, "core.gen.ts"), coreText());
process.stdout.write("core.gen.ts\n");

