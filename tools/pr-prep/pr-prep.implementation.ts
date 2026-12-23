import { type PrPrepImplementation, ScriptsSchema } from "./pr-prep.generated.ts";
import { parseOrFail } from "./runtime.ts";

const MARKDOWN_SCRIPTS = ["lint:markdown", "lint:prose", "build:sites"];
const ALL_SCRIPTS = ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"];

const GH_PR_CREATE = /\bgh[ \t\n\r]+pr[ \t\n\r]+create\b/;
const GH_API = /\bgh[ \t\n\r]+api\b/;
const PULLS_LIST = /\brepos\/[^ \t\n\r/]+\/[^ \t\n\r/]+\/pulls(?=["' \t\n\r]|$)/;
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
};
