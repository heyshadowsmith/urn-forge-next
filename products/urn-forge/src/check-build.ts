import { join } from "node:path";
import { buildAll, coreDriftErrors, domainBuildErrors, driftErrors, GENERATED, lintErrors, snapshotErrors, typeErrors } from "./gate.ts";

const [given] = process.argv.slice(2);
const directory = given ?? join(GENERATED, "build");
const errors = given === undefined ? [...buildAll(directory), ...snapshotErrors(), ...driftErrors(), ...coreDriftErrors()] : [];
errors.push(...typeErrors(directory), ...(await lintErrors(directory)));
if (given === undefined) errors.push(...(await domainBuildErrors()));
for (const error of errors) process.stdout.write(`${error}\n`);
process.exit(errors.length > 0 ? 1 : 0);
