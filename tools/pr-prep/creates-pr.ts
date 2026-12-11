import * as v from "valibot";
import { baseBranch as baseOf, CommandTextSchema, createsPullRequest, headBranch as headOf, repo, ToolCallSchema } from "./pr-prep.gen.ts";

export interface PrRequest {
  "tool-name": string;
  command: string;
  "creates-pr": boolean;
  "head-branch": string;
  "base-branch": string;
  repo: string;
}

const valueOf = (read: { output: "named"; value: string } | { output: "unnamed" }): string => (read.output === "named" ? read.value : "");

export const readRequest = (toolName: string, command: string): PrRequest => {
  const call = v.parse(ToolCallSchema, { "tool-name": toolName, command });
  const text = v.parse(CommandTextSchema, { command });
  return {
    "tool-name": toolName,
    command,
    "creates-pr": createsPullRequest(call),
    "head-branch": valueOf(headOf(text)),
    "base-branch": valueOf(baseOf(text)),
    repo: valueOf(repo(text)),
  };
};

const named = (value: string): string | undefined => (value === "" ? undefined : value);

export const createsPr = (toolName: string, command: string): boolean => readRequest(toolName, command)["creates-pr"];

export const headBranch = (command: string): string | undefined => named(readRequest("", command)["head-branch"]);

export const baseBranch = (command: string): string | undefined => named(readRequest("", command)["base-branch"]);

export const repoOf = (command: string): string | undefined => named(readRequest("", command).repo);
