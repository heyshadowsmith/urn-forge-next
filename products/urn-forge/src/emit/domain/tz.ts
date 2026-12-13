import { Failure } from "./runtime.ts";

export const TZ = "2026c";

export const needTz = (operation: string): void => {
  if (process.versions.tz !== TZ) throw new Failure(operation, `needs the tz database ${TZ}, and Node has ${process.versions.tz ?? "none"}`);
};
