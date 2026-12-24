import { differenceErrors, domainBuildErrors, lintErrors, snapshotErrors, sourceTypeErrors, typeErrors } from "./gate.ts";

const [given] = process.argv.slice(2);
const errors = given === undefined ? [...snapshotErrors(), ...differenceErrors(), ...sourceTypeErrors(), ...(await domainBuildErrors())] : [...typeErrors(given), ...(await lintErrors(given))];
for (const error of errors) process.stdout.write(`${error}\n`);
process.stdout.write("", () => {
  process.exit(errors.length > 0 ? 1 : 0);
});
