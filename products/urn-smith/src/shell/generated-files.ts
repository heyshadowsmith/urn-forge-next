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
  const found = wanted.map(([file, texts]) => ({ path: join(folder, file), text: textAt(join(folder, file)), texts }));
  const old = found.filter(({ text, texts }) => text !== undefined && !texts.includes(unixLines(text))).map(({ path }) => path);
  return { missing: found.filter(({ text }) => text === undefined).map(({ path }) => path), old, lacksTimeZones: lacksTimeZones && old.length === 1 };
};
