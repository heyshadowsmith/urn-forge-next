import { type PrPrepImplementation, type PullRequestFactsFields, ScriptsSchema } from "./pr-prep.generated.ts";
import { parseOrFail } from "./runtime.ts";

const MARKDOWN_SCRIPTS = ["lint:markdown", "lint:prose", "build:sites"];
const ALL_SCRIPTS = ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"];

const GH_PR_CREATE = /\bgh[ \t\n\r]+pr[ \t\n\r]+create\b/;
const GH_API = /\bgh[ \t\n\r]+api\b/;
const PULLS_LIST = /\brepos\/(?:[^ \t\n\r/]+\/[^ \t\n\r/]+|["']?\$[^ \t\n\r/]+)\/pulls(?=["' \t\n\r]|$)/;
const GET_REQUEST = /(?:-X|--method)[ \t\n\r]*GET\b/;

const DESCRIPTIONS = [
  /(?:^|[ \t\n\r])(?:-[fF]|--field|--raw-field)[= \t\n\r]*(?:["']body=[^"']|body=(?:["'][ \t\n\r]*)?[^ \t\n\r"'])/,
  /(?:^|[ \t\n\r])(?:--body[= \t\n\r]+|-b[= \t\n\r]*)(?:["'][ \t\n\r]*)?[^ \t\n\r"']/,
  /(?:^|[ \t\n\r])(?:--input|--body-file|--fill|--fill-first|--fill-verbose|--template|-T)(?=[= \t\n\r]|$)/,
];

const TYPED = /^(\w+)(?:\([^)]*\))?!?:/;
const HEAD = /(?:-[fF][ \t\n\r]+head=|--head[= \t\n\r]+)["']?([^ \t\n\r"']+)/;
const BASE = /(?:-[fF][ \t\n\r]+base=|(?:--base|-B)[= \t\n\r]+)["']?([^ \t\n\r"']+)/;
const REPO = /\brepos\/([^ \t\n\r/"']+\/[^ \t\n\r/"']+)\/pulls\b/;

const fillsDescription = (command: string): boolean => {
  const [, ...calls] = command.split(/\bgh[ \t\n\r]+pr[ \t\n\r]+create(?=[ \t\n\r])/);
  return calls.some((call) => /[ \t\n\r]-[fF]/.test(call));
};

const first = (pattern: RegExp, text: string): string => {
  const [, found = ""] = pattern.exec(text)!;
  return found;
};

const DEFAULT_BRANCH = "main";

const stackRefusal = ({ base, "base-pull": below, stacks, "stacks-error": error }: PullRequestFactsFields): string => {
  if (base === DEFAULT_BRANCH) return "";
  if (error !== undefined) return `The PR gate could not read the stacks of the repository, so it cannot tell if a pull request on ${base} can join a stack: ${error}`;
  if (below === undefined) return `No open pull request has the branch ${base} as its head. Point the new pull request at ${DEFAULT_BRANCH}, or at the branch of an open pull request.`;
  const [top] = stacks.filter(({ open, pulls }) => open && pulls.some(({ number }) => number.equals(below))).flatMap(({ number: owner, pulls }) => pulls.slice(-1).map(({ number, state }) => ({ owner, number, state })));
  if (top === undefined || top.number.equals(below)) return "";
  return `Pull request #${below.toString()} is not the top of stack #${top.owner.toString()}: its top is #${top.number.toString()}, which is ${top.state}. GitHub cannot add a pull request on #${below.toString()} to that stack, so it could merge into ${base} in place of ${DEFAULT_BRANCH}. Ask the human to take #${top.number.toString()} out of the stack on GitHub, then create the pull request.`;
};

const refusal = (facts: PullRequestFactsFields): string => {
  const { branch, "head-commit": head, "prepared-commit": prepared, verdict } = facts;
  if (prepared === undefined) return `Branch ${branch} has not been prepared. Run the pr-prep skill, then create the pull request.`;
  if (prepared !== head) return `Branch ${branch} has commits after it was prepared. Run the pr-prep skill again, then create the pull request.`;
  if (verdict === undefined) return `Branch ${branch} has no risk report for ${head}. Run node tools/pr-prep/risk-scan.ts <base> ${branch}, then create the pull request.`;
  if (verdict === "invalid") return `The risk report of ${branch} is invalid. Fix the trailers, run the risk scan again, then create the pull request.`;
  return stackRefusal(facts);
};

export const implementation: PrPrepImplementation = {
  isTyped: ({ subject }) => TYPED.test(subject),
  commitType: {
    typed: ({ subject }) => first(TYPED, subject),
  },
  checksOfFiles: ({ paths }) =>
    parseOrFail(ScriptsSchema, paths.every((path) => /\.md$/i.test(path)) ? MARKDOWN_SCRIPTS : ALL_SCRIPTS, "urn:urn-smith-tools:pr-prep:operation:checks-of-files"),
  createsPullRequest: ({ "tool-name": toolName, command }) =>
    toolName.endsWith("create_pull_request") || GH_PR_CREATE.test(command) || (GH_API.test(command) && PULLS_LIST.test(command) && !GET_REQUEST.test(command)),
  hasDescription: ({ command, body }) => /[^ \t\n\r]/.test(body) || DESCRIPTIONS.some((description) => description.test(command)) || fillsDescription(command),
  hasHead: ({ command }) => HEAD.test(command),
  hasVariableHead: ({ command }) => HEAD.test(command) && /[$`]/.test(first(HEAD, command)),
  headBranch: {
    named: ({ command }) => first(HEAD, command),
  },
  hasBase: ({ command }) => BASE.test(command),
  baseBranch: {
    named: ({ command }) => first(BASE, command),
  },
  hasRepo: ({ command }) => REPO.test(command),
  repo: {
    named: ({ command }) => first(REPO, command),
  },
  isBlocked: (facts) => refusal(facts) !== "",
  openPullRequest: {
    refused: refusal,
  },
};
