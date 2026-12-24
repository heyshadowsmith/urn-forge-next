import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { type OffsetAt, timeZoneTable, zoneText } from "../contracts/time-zone-table.ts";
import { TZ_VERSION } from "../contracts/tz-version.ts";
import { RUNTIME_DIRECTORY } from "./own-contracts.ts";
import { TZ } from "./time-zones.ts";

const WORKERS = 4;
const GMT = /^GMT(?:([+-])(\d\d):(\d\d)(?::(\d\d))?)?$/;

export const intlOffsets = (zone: string): OffsetAt => {
  const format = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" });
  return (seconds) => {
    const text = format.formatToParts(new Date(seconds * 1000)).find((part) => part.type === "timeZoneName")?.value ?? "";
    const [, sign, hours = "0", minutes = "0", rest = "0"] = GMT.exec(text) ?? [];
    return (sign === "-" ? -1 : 1) * (Number(hours) * 3600 + Number(minutes) * 60 + Number(rest));
  };
};

const textsOf = async (names: string[]): Promise<Map<string, string>> => {
  const parts = Array.from({ length: WORKERS }, (_, turn) => names.filter((_name, index) => index % WORKERS === turn));
  const found = await Promise.all(
    parts.map((part) => new Promise<[string, string][]>((resolve, reject) => new Worker(new URL(import.meta.url), { workerData: part }).on("message", resolve).on("error", reject))),
  );
  return new Map(found.flat());
};

if (!isMainThread && import.meta.main) parentPort?.postMessage((workerData as string[]).map((zone) => [zone, zoneText(intlOffsets(zone), zone)]));
else if (import.meta.main) {
  if (process.versions.tz !== TZ_VERSION) throw new Error(`the tz database of Node.js is ${process.versions.tz ?? "missing"}, not ${TZ_VERSION}`);
  writeFileSync(join(RUNTIME_DIRECTORY, "time-zone-data.generated.ts"), timeZoneTable(await textsOf(TZ.names().filter((name) => name !== "Factory"))));
  process.stdout.write("time-zone-data.generated.ts\n");
}
