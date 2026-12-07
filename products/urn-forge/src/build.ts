import { basename, join } from "node:path";
import { writeTypeScript } from "./emit/ts/write.ts";
import { normalize } from "./ir/normalize.ts";
import { parseContract } from "./load/parse.ts";
import { type Finding, validate } from "./validate.ts";

export const contractName = (file: string): string => basename(file).replace(/\.domain-contract\.(yaml|json)$/, "");

export const build = (file: string, text: string, out: string): { findings: Finding[]; written: string[] } => {
  const findings = validate(file, text);
  if (findings.length > 0) return { findings, written: [] };
  const written = writeTypeScript(out, contractName(file), normalize(parseContract(file, text)));
  return { findings: [], written: written.map((name) => join(out, name)) };
};
