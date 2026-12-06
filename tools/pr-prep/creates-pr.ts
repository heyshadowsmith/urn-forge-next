export const createsPr = (toolName: string, command: string): boolean =>
  toolName.endsWith("create_pull_request") ||
  /\bgh\s+pr\s+create\b/.test(command) ||
  (/\bgh\s+api\b/.test(command) &&
    /\brepos\/[^\s/]+\/[^\s/]+\/pulls(?=["'\s]|$)/.test(command) &&
    !/(-X|--method)\s*GET\b/.test(command));

export const headBranch = (command: string): string | undefined =>
  /(?:-[fF]\s+head=|--head[=\s]+)["']?([^\s"']+)/.exec(command)?.[1];

export const baseBranch = (command: string): string | undefined =>
  /(?:-[fF]\s+base=|(?:--base|-B)[=\s]+)["']?([^\s"']+)/.exec(command)?.[1];

export const repoOf = (command: string): string | undefined => /\brepos\/([^\s/"']+\/[^\s/"']+)\/pulls\b/.exec(command)?.[1];
