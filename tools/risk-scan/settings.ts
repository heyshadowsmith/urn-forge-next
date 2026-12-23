import * as v from "valibot";
import type { Git } from "./git.ts";
import * as riskScan from "./risk-scan.generated.ts";

export const settingsText = (git: Git, base: string | undefined, head: string, path: string): string | undefined => {
  const copies = { base: base === undefined ? undefined : git.show(base, path), head: git.show(head, path), none: undefined };
  const source = riskScan.settingsSource(v.parse(riskScan.SettingsCopiesSchema, { "on-base": copies.base !== undefined, "on-head": copies.head !== undefined }));
  return copies[source as keyof typeof copies];
};
