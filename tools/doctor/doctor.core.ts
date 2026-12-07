import type { HasMajor, MajorOf, ValeVersionOf } from "./doctor.core.gen.ts";

const MAJOR = /^v?(\d+)/;

export const hasMajor: HasMajor = (version) => MAJOR.test(version.trim());

export const majorOf: MajorOf = (version) => BigInt(MAJOR.exec(version.trim())?.[1] ?? "0");

export const valeVersionOf: ValeVersionOf = (valeOutput) => /(\d+\.\d+\.\d+)/.exec(valeOutput)?.[1] ?? "";
