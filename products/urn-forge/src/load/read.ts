import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseContract, type Contract } from "./parse.ts";

export const readContract = (path: string | URL): Contract => parseContract(path instanceof URL ? fileURLToPath(path) : path, readFileSync(path, "utf8"));
