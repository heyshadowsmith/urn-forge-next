import * as v from "valibot";
import { baseBranch as baseOf, CommandTextSchema, createsPullRequest, hasDescription, hasVariableHead, headBranch as headOf, NewPullRequestSchema, repo, ToolCallSchema } from "./pr-prep.generated.ts";

export interface PrRequest {
  "creates-pr": boolean;
  "head-branch": string;
  "base-branch": string;
  repo: string;
}

const valueOf = (read: { output: "named"; value: string } | { output: "unnamed" }): string => (read.output === "named" ? read.value : "");

const readRequest = (toolName: string, command: string): PrRequest => {
  const call = v.parse(ToolCallSchema, { "tool-name": toolName, command });
  const text = v.parse(CommandTextSchema, { command });
  return {
    "creates-pr": createsPullRequest(call),
    "head-branch": valueOf(headOf(text)),
    "base-branch": valueOf(baseOf(text)),
    repo: valueOf(repo(text)),
  };
};

const named = (value: string): string | undefined => (value === "" ? undefined : value);

export const createsPr = (toolName: string, command: string): boolean => readRequest(toolName, command)["creates-pr"];

export const describesPr = (command: string, body: string): boolean => hasDescription(v.parse(NewPullRequestSchema, { command, body }));

export const hidesHead = (command: string): boolean => hasVariableHead(v.parse(CommandTextSchema, { command }));

export const headBranch = (command: string): string | undefined => named(readRequest("", command)["head-branch"]);

export const baseBranch = (command: string): string | undefined => named(readRequest("", command)["base-branch"]);

export const repoOf = (command: string): string | undefined => named(readRequest("", command).repo);
