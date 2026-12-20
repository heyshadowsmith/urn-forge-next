import { type DoctorImplementation, MajorSchema } from "./doctor.generated.ts";
import { cast, Decimal } from "./runtime.ts";

export const implementation: DoctorImplementation = {
  majorOf: ({ version }) => cast(MajorSchema, Decimal.of(/^[ \t\n\r]*v?(\d+)/.exec(version)?.at(1) ?? "0"), "urn:urn-smith-tools:doctor:operation:major-of"),
  valeVersionOf: ({ "vale-output": output }) => /\d+\.\d+\.\d+/.exec(output)?.shift() ?? "",
};
