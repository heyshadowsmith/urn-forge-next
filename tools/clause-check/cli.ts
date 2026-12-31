import "../full-checks.ts";
import { parseArgs } from "node:util";
import { problemsOf } from "./check.ts";
import { stop } from "./stop.ts";

const { base } = parseArgs({ options: { base: { type: "string" } } }).values;
const problems = problemsOf(process.cwd(), base);
if (problems.length > 0) stop("urn:urn-smith-tools:clause-check:operation:clause-problems", problems.join("\n"), 1);
