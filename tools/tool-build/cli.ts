import "../full-checks.ts";
import { toolBuildErrors, toolFolders, toolTypeErrors } from "./check.ts";

const errors = [...toolBuildErrors(toolFolders()), ...toolTypeErrors()];
for (const error of errors) process.stdout.write(`${error}\n`);
process.exit(errors.length > 0 ? 1 : 0);
