import { coreDriftErrors, domainBuildErrors, lintErrors, snapshotErrors, typeErrors } from "./gate.ts";

const [given] = process.argv.slice(2);
const errors = given === undefined ? [...snapshotErrors(), ...coreDriftErrors(), ...(await domainBuildErrors())] : [...typeErrors(given), ...(await lintErrors(given))];
for (const error of errors) process.stdout.write(`${error}\n`);
process.exit(errors.length > 0 ? 1 : 0);
