import { join } from "node:path";
import { buildAll, GENERATED, lintErrors, snapshotErrors, typeErrors } from "./gate.ts";

const [given] = process.argv.slice(2);
const directory = given ?? join(GENERATED, "build");
const errors = given === undefined ? [...buildAll(directory), ...snapshotErrors()] : [];
errors.push(...typeErrors(directory), ...(await lintErrors(directory)));
for (const error of errors) process.stdout.write(`${error}\n`);
process.exit(errors.length > 0 ? 1 : 0);
