import { Failure } from "./runtime.ts";

export const TZ_VERSION = "2026c";

export const requireTzVersion = (operation: string): void => {
  if (process.versions.tz !== TZ_VERSION) throw new Failure(operation, `needs the tz database ${TZ_VERSION}, and Node has ${process.versions.tz ?? "none"}`);
};
