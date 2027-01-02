import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { implementationFileName } from "../emit/typescript/names.ts";
import { codeUsesTimeZones, NO_TIME_ZONE_DATA, TIME_ZONE_FILE } from "../emit/typescript/time-zone-use.ts";
import { SHIPPED } from "../scenarios/purity.ts";
import { sourcesFrom, textAt } from "./implementation-files.ts";

export const usesTimeZones = (folder: string, domain: string): boolean => {
  const implementation = resolve(folder, implementationFileName(domain));
  return codeUsesTimeZones({ generated: textAt(join(folder, `${domain}.generated.ts`)), implementation, sources: sourcesFrom(implementation) });
};

const domainsIn = (folder: string): string[] =>
  readdirSync(folder)
    .filter((name) => name.endsWith(".implementation.ts") && !SHIPPED.includes(name))
    .map((name) => name.slice(0, -".implementation.ts".length));

export const folderUsesTimeZones = (folder: string, domains: string[]): boolean => [...new Set([...domains, ...domainsIn(folder)])].some((domain) => usesTimeZones(folder, domain));

export const lacksTimeZoneData = (folder: string, domain: string): boolean => {
  const data = textAt(join(folder, TIME_ZONE_FILE));
  return (data === undefined || data === NO_TIME_ZONE_DATA) && usesTimeZones(folder, domain);
};
