import { isPush, namesLedger, type WhyLedgerImplementation } from "./why-ledger.generated.ts";

const PUSH = /\bgit[ \t\n\r]+push\b(.*)$/m;
const TITLE = /(?:-[fF][ \t\n\r]+title=|--title[= \t\n\r]+)(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|([^ \t\n\r]+))/;

const restOf = (pattern: RegExp, text: string): string => {
  const [, rest = ""] = pattern.exec(text) ?? [];
  return rest;
};

const commitsWithoutHooks = (command: string): boolean =>
  command.split(/[|;&]/).some((part) => /[ \t\n\r]-(?=[a-zA-Z]+\b)[a-zA-Z]*n/.test(restOf(/\Wcommit\b([^]*)/, restOf(/\bgit(\W[^]*)/, part))));

const TAMPERING: { reason: string; breaks: (command: string) => boolean }[] = [
  { reason: "commits and pushes must run their hooks", breaks: (command) => /--no-verify\b/.test(command) },
  { reason: "commits must run their hooks", breaks: commitsWithoutHooks },
  { reason: "commits must run the hooks of the repository", breaks: (command) => command.includes("core.hooksPath") },
  { reason: "commits must run their hooks", breaks: (command) => /\bHUSKY=0\b/.test(command) },
  { reason: "the why check depends on the environment of the session", breaks: (command) => /\bCLAUDECODE\b/.test(command) },
];

export const implementation: WhyLedgerImplementation = {
  namesLedger: ({ command, "ledger-file": name }) => command.includes(name),
  tamperingReason: ({ command, "ledger-file": name }) =>
    namesLedger({ command, "ledger-file": name })
      ? "only the hook that records the human's answers may touch the why ledger"
      : (TAMPERING.find(({ breaks }) => breaks(command))?.reason ?? ""),
  isPush: ({ command }) => PUSH.test(command),
  deletesBranch: ({ command }) => isPush({ command }) && /(?:--delete|[ \t\n\r]-d)\b/.test(command),
  pushedBranch: {
    pushed: ({ command }) => {
      const [, rest = ""] = PUSH.exec(command)!;
      const [segment = ""] = rest.split(/[|;&]/);
      const [, second = ""] = segment.trim().split(/\s+/).filter((arg) => !arg.startsWith("-"));
      const ref = second.replace(/^\+/, "");
      if (!ref.includes(":")) return ref;
      const [, target = ""] = ref.split(":");
      return target.replace(/^refs\/heads\//, "");
    },
  },
  hasTitle: ({ command }) => TITLE.test(command),
  title: {
    titled: ({ command }) => {
      const [, double, single, bare] = TITLE.exec(command)!;
      return (double ?? single ?? bare).replace(/\\"/g, '"');
    },
  },
};
