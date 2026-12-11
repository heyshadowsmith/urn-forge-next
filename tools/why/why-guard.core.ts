import type { WhyGuardCore } from "./why-guard.gen.ts";

const PUSH = /\bgit\s+push\b(.*)$/m;
const TITLE = /(?:-[fF]\s+title=|--title[=\s]+)(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+))/;

export const core: WhyGuardCore = {
  pushedBranch: {
    pushed: ({ command }) => {
      const args = (PUSH.exec(command)?.[1] ?? "").split(/[|;&]/)[0].trim().split(/\s+/).filter((arg) => arg !== "" && !arg.startsWith("-"));
      const ref = args[1]?.replace(/^\+/, "") ?? "";
      return ref.includes(":") ? ref.split(":")[1].replace(/^refs\/heads\//, "") : ref;
    },
  },
  title: {
    titled: ({ command }) => {
      const match = TITLE.exec(command);
      return match === null ? "" : (match[1] ?? match[2] ?? match[3]).replace(/\\"/g, '"');
    },
  },
};
