import { setFullChecks as product } from "../products/urn-smith/src/contracts/runtime.ts";
import { setFullChecks as clauseCheck } from "./clause-check/runtime.ts";
import { setFullChecks as docsCheck } from "./docs-check/runtime.ts";
import { setFullChecks as doctor } from "./doctor/runtime.ts";
import { setFullChecks as eslintPluginNoComments } from "./eslint-plugin-no-comments/runtime.ts";
import { setFullChecks as githubRetry } from "./github-retry/runtime.ts";
import { setFullChecks as prPrep } from "./pr-prep/runtime.ts";
import { setFullChecks as prSummary } from "./pr-summary/runtime.ts";
import { setFullChecks as riskScan } from "./risk-scan/runtime.ts";
import { setFullChecks as toolBuild } from "./tool-build/runtime.ts";
import { setFullChecks as whyLedger } from "./why-ledger/runtime.ts";

for (const setFullChecks of [product, clauseCheck, docsCheck, doctor, eslintPluginNoComments, githubRetry, prPrep, prSummary, riskScan, toolBuild, whyLedger]) setFullChecks(true);
