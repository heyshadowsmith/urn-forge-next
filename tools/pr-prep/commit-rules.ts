import * as v from "valibot";
import { ChangedFilesSchema, checksOfCommit as checksOf, CommitFilesSchema, commitType as commitTypeOf, markdownInCodeCommit as markdownIn, SubjectTextSchema } from "./pr-prep.generated.ts";

export const commitType = (subject: string): string => {
  const read = commitTypeOf(v.parse(SubjectTextSchema, { subject }));
  return read.output === "typed" ? read.value : "untyped";
};

export const markdownInCodeCommit = (subject: string, paths: string[]): string[] => [...markdownIn(v.parse(CommitFilesSchema, { subject, paths }))].sort();

export const checksOfCommit = (paths: string[]): string[] => [...checksOf(v.parse(ChangedFilesSchema, { paths }))];
