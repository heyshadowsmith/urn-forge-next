import { type DoctorImplementation, hasMajor, majorOf, MajorSchema, valeVersionOf } from "./doctor.generated.ts";
import { parseOrFail, Decimal } from "./runtime.ts";

export const implementation: DoctorImplementation = {
  hasMajor: ({ version }) => /^[ \t\n\r]*v?[0-9]/.test(version),
  majorOf: ({ version }) => parseOrFail(MajorSchema, Decimal.of(/^[ \t\n\r]*v?(\d+)/.exec(version)?.at(1) ?? "0"), "urn:urn-smith-tools:doctor:operation:major-of"),
  valeVersionOf: ({ "vale-output": output }) => /\d+\.\d+\.\d+/.exec(output)?.shift() ?? "",
  nodeOk: ({ "node-range": range, "node-version": version }) => hasMajor({ version }) && majorOf({ version: range }).equals(majorOf({ version })),
  valeOk: ({ "vale-output": output, "vale-wanted": wanted }) => valeVersionOf({ "vale-output": output }) === wanted,
};
