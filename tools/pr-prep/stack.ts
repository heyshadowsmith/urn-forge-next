export interface StackPull {
  number: number;
  state: string;
}

export interface Stack {
  number: number;
  open: boolean;
  pull_requests: StackPull[];
}

const defaultBranch = "main";

export const stackProblem = (base: string, below: number | undefined, stacks: Stack[]): string | undefined => {
  if (base === defaultBranch) return undefined;
  if (below === undefined) return `No open pull request has the branch ${base} as its head. Point the new pull request at ${defaultBranch}, or at the branch of an open pull request.\n`;
  const stack = stacks.find((candidate) => candidate.open && candidate.pull_requests.some((pull) => pull.number === below));
  const top = stack?.pull_requests.at(-1);
  if (stack === undefined || top === undefined || top.number === below) return undefined;
  return `Pull request #${below} is not the top of stack #${stack.number}: its top is #${top.number}, which is ${top.state}. GitHub cannot add a pull request on #${below} to that stack, so it could merge into ${base} in place of ${defaultBranch}. Ask the human to take #${top.number} out of the stack on GitHub, then create the pull request.\n`;
};
