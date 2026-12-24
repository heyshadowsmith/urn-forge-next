import { readFileSync } from "node:fs";
import * as opinion from "../value-generator/second-opinion.ts";
import * as time from "../value-generator/second-time.ts";
import { TzSource } from "../value-generator/tz-source.ts";

export const TZ = new TzSource(readFileSync(new URL("../value-generator/tzdata.zi", import.meta.url), "utf8"));

export const dateStart = (text: string, zone: string): string | undefined => time.dateStart(TZ, text, zone);

export const disagreements = (name: opinion.Checked, core: opinion.CoreUnderTest, count: number, seed = ""): string[] => opinion.disagreements(TZ, name, core, count, seed);
