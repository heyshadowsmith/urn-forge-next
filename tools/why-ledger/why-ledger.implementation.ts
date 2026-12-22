import type { WhyLedgerImplementation } from "./why-ledger.generated.ts";

const PUSH = /\bgit\s+push\b(.*)$/m;
const TITLE = /(?:-[fF]\s+title=|--title[=\s]+)(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+))/;

export const implementation: WhyLedgerImplementation = {
  namesLedger: ({ command, "ledger-file": name }) => command.includes(name),
  pushedBranch: {
    pushed: ({ command }) => {
      const [, rest = ""] = PUSH.exec(command) ?? [];
      const [segment = ""] = rest.split(/[|;&]/);
      const [, second = ""] = segment.trim().split(/\s+/).filter((arg) => arg !== "" && !arg.startsWith("-"));
      const ref = second.replace(/^\+/, "");
      if (!ref.includes(":")) return ref;
      const [, target = ""] = ref.split(":");
      return target.replace(/^refs\/heads\//, "");
    },
  },
  title: {
    titled: ({ command }) => {
      const [, double, single, bare] = TITLE.exec(command)!;
      return (double ?? single ?? bare).replace(/\\"/g, '"');
    },
  },
};
