import "../full-checks.ts";
import type { Plugin } from "@commitlint/types";
import { checkMessage } from "./check.ts";
import { ledgerPath, readLedger } from "./ledger.ts";

const plugin: Plugin = {
  rules: {
    "why-from-human": (parsed, when = "always") => {
      if (when === "never" || process.env.CLAUDECODE !== "1") return [true];
      const problems = checkMessage(parsed.raw ?? "", readLedger(ledgerPath(process.cwd())));
      return [problems.length === 0, problems.map((problem) => problem.message).join("; ")];
    },
  },
};

export default plugin;
