import type { Told } from "./told.ts";

export const slowTold = (slowest: string | undefined): Told => (slowest === undefined ? {} : { found: `most of the time went into values of ${slowest}` });
