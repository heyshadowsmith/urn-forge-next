import type { BaseBranchOf, CreatesPullRequest, HeadBranchOf, RepoOf } from "./pr-request.core.gen.ts";

export const createsPullRequest: CreatesPullRequest = (toolName, command) =>
  toolName.endsWith("create_pull_request") ||
  /\bgh\s+pr\s+create\b/.test(command) ||
  (/\bgh\s+api\b/.test(command) && /\brepos\/[^\s/]+\/[^\s/]+\/pulls(?=["'\s]|$)/.test(command) && !/(-X|--method)\s*GET\b/.test(command));

export const headBranchOf: HeadBranchOf = (command) => /(?:-[fF]\s+head=|--head[=\s]+)["']?([^\s"']+)/.exec(command)?.[1] ?? "";

export const baseBranchOf: BaseBranchOf = (command) => /(?:-[fF]\s+base=|(?:--base|-B)[=\s]+)["']?([^\s"']+)/.exec(command)?.[1] ?? "";

export const repoOf: RepoOf = (command) => /\brepos\/([^\s/"']+\/[^\s/"']+)\/pulls\b/.exec(command)?.[1] ?? "";
