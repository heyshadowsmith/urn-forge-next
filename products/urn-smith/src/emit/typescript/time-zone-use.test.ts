import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { folderUsesTimeZones, lacksTimeZoneData, usesTimeZones } from "../../shell/time-zone-files.ts";
import { NO_TIME_ZONE_DATA, TIME_ZONE_FILE } from "./time-zone-use.ts";

const within = (files: Record<string, string>, check: (folder: string) => void): void => {
  const folder = mkdtempSync(join(tmpdir(), "urn-smith-zones-"));
  try {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
    check(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

const uses = (implementation: string, others: Record<string, string> = {}): boolean => {
  let found = false;
  within({ "night.implementation.ts": implementation, ...others }, (folder) => {
    found = usesTimeZones(folder, "night");
  });
  return found;
};

test("an implementation that calls a zone operation of the core uses time zones", () => {
  for (const name of ["date", "parts", "fromParts", "resolveTime", "offsetAt", "formatTime"]) assert.ok(uses(`import { ${name} } from "./core.generated.ts";`), name);
  assert.ok(uses('import { date as midnight } from "./core.generated.ts";'));
  assert.ok(uses('import * as core from "./core.generated.ts";\nconst night = () => core.date;'));
  assert.ok(uses('import * as core from "./core.generated.ts";\nconst { parts: split } = core;'));
  assert.ok(uses('import * as core from "./core.generated.ts";\nexport const split = core["parts"];'));
  assert.ok(uses('import * as core from "./core.implementation.ts";\nexport const split = core["implementation"].parts;'));
  assert.ok(!uses('import * as core from "./core.generated.ts";\nexport const split = core["add"];'));
  assert.ok(uses('import { implementation as core } from "./core.implementation.ts";\ncore.formatTime();'));
  assert.ok(uses('import * as all from "./core.implementation.ts";\nall.implementation.fromParts();'));
  assert.ok(uses('import { night } from "./night.ts";', { "night.ts": 'import { date } from "./core.generated.ts";\nexport const night = date;' }));
});

test("an implementation that calls no zone operation of the core uses no time zones", () => {
  assert.ok(!uses('import { timestampOf, type Zone } from "./core.generated.ts";\nconst date = timestampOf;'));
  assert.ok(!uses('import { addDays, addMonths, daysBetween } from "./core.generated.ts";\nexport const counts = [addDays, addMonths, daysBetween];'));
  assert.ok(!uses('import * as core from "./core.generated.ts";\nconst found = core.timestampOf({}).date;\nconst { sha256: date } = core;'));
  assert.ok(!uses('import { date } from "./calendar.ts";', { "calendar.ts": "export const date = 1;" }));
  assert.ok(!uses('import "./core.generated.ts";\nimport type Core from "./core.generated.ts";'));
  within({}, (folder) => {
    assert.ok(!usesTimeZones(folder, "night"));
  });
});

test("a contract that names a zone or the parts of a time uses time zones", () => {
  assert.ok(uses("", { "night.generated.ts": "zone: core.ZoneSchema," }));
  assert.ok(uses("", { "night.generated.ts": "readonly parts: core.TimeParts;" }));
  assert.ok(!uses("", { "night.generated.ts": "at: core.TimestampSchema, zoned: core.ZonedSchema" }));
});

test("a folder uses time zones when one of its domains does, also a domain of an earlier build", () => {
  const files = { "core.implementation.ts": 'import { date } from "./core.generated.ts";', "day.implementation.ts": "", "night.implementation.ts": "" };
  within(files, (folder) => {
    assert.ok(!folderUsesTimeZones(folder, ["day"]));
    writeFileSync(join(folder, "night.implementation.ts"), 'import { date } from "./core.generated.ts";');
    assert.ok(folderUsesTimeZones(folder, ["day"]));
  });
});

test("a domain that uses time zones lacks the data when the file is missing or empty", () => {
  within({ "day.implementation.ts": "", "night.implementation.ts": 'import { date } from "./core.generated.ts";' }, (folder) => {
    assert.ok(lacksTimeZoneData(folder, "night"));
    assert.ok(!lacksTimeZoneData(folder, "day"));
    writeFileSync(join(folder, TIME_ZONE_FILE), NO_TIME_ZONE_DATA);
    assert.ok(lacksTimeZoneData(folder, "night"));
    writeFileSync(join(folder, TIME_ZONE_FILE), "export const TIME_ZONES = `UTC|0||`;");
    assert.ok(!lacksTimeZoneData(folder, "night"));
  });
});
