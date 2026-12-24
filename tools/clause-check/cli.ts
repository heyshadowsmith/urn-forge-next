import { parseArgs } from "node:util";
import { clauseLines, decisionLines, readAtBase } from "./check.ts";
import { stop } from "./stop.ts";

const { base } = parseArgs({ options: { base: { type: "string" } } }).values;
const root = process.cwd();
const atBase = base === undefined ? undefined : readAtBase(root, base);
const clauses = clauseLines(root, atBase);
const decisions = decisionLines(root, atBase);
if (clauses.length + decisions.length > 0) stop(clauses.length > 0 ? "urn:urn-smith-tools:clause-check:operation:clause-problems" : "urn:urn-smith-tools:clause-check:operation:decision-problems", [...clauses, ...decisions].join("\n"), 1);
