import { join } from "node:path";
import { COPIED_FILES, generatedFile } from "../emit/typescript/plan.ts";
import { NO_TIME_ZONE_DATA, TIME_ZONE_FILE } from "../emit/typescript/time-zone-use.ts";
import type { DomainModel } from "../model/model.ts";
import { textAt } from "./implementation-files.ts";
import { RUNTIME_DIRECTORY } from "./own-contracts.ts";
import { lacksTimeZoneData } from "./time-zone-files.ts";

export interface GeneratedFiles {
  missing: string[];
  old: string[];
  lacksTimeZones: boolean;
}

const unixLines = (text: string): string => text.replaceAll("\r\n", "\n");

const shippedText = (file: string): string => textAt(join(RUNTIME_DIRECTORY, file)) ?? "";

export const generatedFilesIn = (folder: string, models: DomainModel[], set: DomainModel[]): GeneratedFiles => {
  const lacksTimeZones = models.some(({ contract }) => lacksTimeZoneData(folder, contract.domain));
  const zoneTexts = [shippedText(TIME_ZONE_FILE), ...(lacksTimeZones ? [] : [NO_TIME_ZONE_DATA])];
  const wanted: [string, string[]][] = [
    ...models.map((model) => generatedFile(model, set)).map(({ file, text }): [string, string[]] => [file, [text]]),
    ...COPIED_FILES.map((file): [string, string[]] => [file, [shippedText(file)]]),
    [TIME_ZONE_FILE, zoneTexts],
  ];
  const found = wanted.map(([file, texts]) => {
    const path = join(folder, file);
    const text = textAt(path);
    return { path, missing: text === undefined, old: text !== undefined && !texts.includes(unixLines(text)) };
  });
  const old = found.filter((each) => each.old).map(({ path }) => path);
  return { missing: found.filter(({ missing }) => missing).map(({ path }) => path), old, lacksTimeZones: lacksTimeZones && old.length === 1 };
};
