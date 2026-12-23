import * as v from "valibot";
import { type PullNumber, PullNumberSchema, type Stacks, StacksSchema } from "./pr-prep.generated.ts";

export interface GithubStack {
  number: number;
  open: boolean;
  pull_requests: { number: number; state: string }[];
}

export interface StackFacts {
  "base-pull"?: PullNumber;
  stacks: Stacks;
}

export const stackFacts = (below: number | undefined, stacks: GithubStack[]): StackFacts => ({
  ...(below === undefined ? {} : { "base-pull": v.parse(PullNumberSchema, String(below)) }),
  stacks: v.parse(StacksSchema, stacks.map(({ number, open, pull_requests: pulls }) => ({ number: String(number), open, pulls: pulls.map((pull) => ({ number: String(pull.number), state: pull.state })) }))),
});
