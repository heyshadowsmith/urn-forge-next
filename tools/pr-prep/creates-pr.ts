import * as v from "valibot";
import { baseBranchOf, createsPullRequest, headBranchOf, repoOf as repoIn } from "./pr-request.core.ts";
import { type PrRequest, PrRequestCommandSchema, PrRequestToolNameSchema, parsePrRequest } from "./pr-request.gen.ts";

export const readRequest = (toolName: string, command: string): PrRequest => {
  const [tool, text] = [v.parse(PrRequestToolNameSchema, toolName), v.parse(PrRequestCommandSchema, command)];
  return parsePrRequest({
    "tool-name": tool,
    command: text,
    "creates-pr": createsPullRequest(tool, text),
    "head-branch": headBranchOf(text),
    "base-branch": baseBranchOf(text),
    repo: repoIn(text),
  });
};

const named = (value: string | undefined): string | undefined => (value === "" ? undefined : value);

export const createsPr = (toolName: string, command: string): boolean => readRequest(toolName, command)["creates-pr"] === true;

export const headBranch = (command: string): string | undefined => named(readRequest("", command)["head-branch"]);

export const baseBranch = (command: string): string | undefined => named(readRequest("", command)["base-branch"]);

export const repoOf = (command: string): string | undefined => named(readRequest("", command).repo);
