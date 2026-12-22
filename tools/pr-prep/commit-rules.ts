import * as v from "valibot";
import { ChangedFilesSchema, checksOfFiles as checksOf, commitType as commitTypeOf, SubjectTextSchema } from "./pr-prep.generated.ts";

export const commitType = (subject: string): string => {
  const read = commitTypeOf(v.parse(SubjectTextSchema, { subject }));
  return read.output === "typed" ? read.value : "untyped";
};

export const checksOfFiles = (paths: string[]): string[] => [...checksOf(v.parse(ChangedFilesSchema, { paths }))];
