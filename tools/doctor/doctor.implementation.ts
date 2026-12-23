import { type CheckResult, type CheckResultFields, CheckResultSchema, type DoctorImplementation, hasMajor, majorOf, MajorSchema, valeVersionOf } from "./doctor.generated.ts";
import { parseOrFail, Decimal } from "./runtime.ts";

const VERCEL_SETTINGS = ["framework", "installCommand", "outputDirectory", "ignoreCommand"];

const result = (fields: CheckResultFields, operation: string): CheckResult => parseOrFail(CheckResultSchema, fields, `urn:urn-smith-tools:doctor:operation:${operation}`);

const vercelResult = (file: string, state: string, settings: readonly string[]): Omit<CheckResultFields, "name" | "required"> => {
  if (state === "missing") return { ok: false, detail: "the file does not exist", fix: `Add ${file}. See knowledge/deployment.md.` };
  if (state === "broken") return { ok: false, detail: "the file is not valid JSON", fix: `Correct the JSON in ${file}.` };
  const missing = VERCEL_SETTINGS.filter((setting) => !settings.includes(setting)).join(", ");
  if (missing === "") return { ok: true, detail: `sets ${VERCEL_SETTINGS.join(", ")}` };
  return { ok: false, detail: `does not set ${missing}`, fix: `Set ${missing} in ${file}. See knowledge/deployment.md.` };
};

export const implementation: DoctorImplementation = {
  hasMajor: ({ version }) => /^[ \t\n\r]*v?[0-9]/.test(version),
  majorOf: ({ version }) => parseOrFail(MajorSchema, Decimal.of(/^[ \t\n\r]*v?(\d+)/.exec(version)?.at(1) ?? "0"), "urn:urn-smith-tools:doctor:operation:major-of"),
  valeVersionOf: ({ "vale-output": output }) => /\d+\.\d+\.\d+/.exec(output)?.shift() ?? "",
  nodeOk: ({ "node-range": range, "node-version": version }) => hasMajor({ version }) && majorOf({ version: range }).equals(majorOf({ version })),
  valeOk: ({ "vale-output": output, "vale-wanted": wanted }) => valeVersionOf({ "vale-output": output }) === wanted,
  checkGithub: ({ "in-ci": inCi, "signed-in": signedIn }) => {
    const passed = { name: "GitHub CLI", ok: true, required: false };
    if (inCi) return result({ ...passed, detail: "skipped in CI" }, "check-github");
    if (signedIn) return result({ ...passed, detail: "signed in" }, "check-github");
    return result({ ...passed, ok: false, detail: "not installed or not signed in", fix: "Install gh, then run: gh auth login" }, "check-github");
  },
  checkVercel: ({ site, state, settings }) => {
    const name = `${site}/vercel.json`;
    return result({ name, required: true, ...vercelResult(name, state, settings) }, "check-vercel");
  },
  fails: ({ results }) => results.some(({ required, ok }) => required && !ok),
};
