import type { DeletesBranchOf, HasTitleOf, IsPushOf, PushedBranchOf, TamperingReason, TitleOf } from "./why-guard.core.gen.ts";
import { LEDGER_FILE } from "./ledger.ts";

const TAMPERING: [RegExp, string][] = [
  [new RegExp(LEDGER_FILE.replace(".", "\\.")), "only the hook that records the human's answers may touch the why ledger"],
  [/--no-verify\b/, "commits and pushes must run their hooks"],
  [/\bgit\b[^|;&]*\bcommit\b[^|;&]*\s-[a-zA-Z]*n[a-zA-Z]*\b/, "commits must run their hooks"],
  [/core\.hooksPath/, "commits must run the hooks of the repository"],
  [/\bHUSKY=0\b/, "commits must run their hooks"],
  [/\bCLAUDECODE\b/, "the why check depends on the environment of the session"],
];

const PUSH = /\bgit\s+push\b(.*)$/m;
const TITLE = /(?:-[fF]\s+title=|--title[=\s]+)(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+))/;

export const tamperingReason: TamperingReason = (command) => TAMPERING.find(([pattern]) => pattern.test(command))?.[1] ?? "";

export const isPushOf: IsPushOf = (command) => PUSH.test(command);

export const deletesBranchOf: DeletesBranchOf = (command) => isPushOf(command) && /--delete\b|\s-d\b/.test(command);

export const pushedBranchOf: PushedBranchOf = (command) => {
  const args = (PUSH.exec(command)?.[1] ?? "").split(/[|;&]/)[0].trim().split(/\s+/).filter((arg) => arg !== "" && !arg.startsWith("-"));
  const ref = args[1]?.replace(/^\+/, "") ?? "";
  return ref.includes(":") ? ref.split(":")[1].replace(/^refs\/heads\//, "") : ref;
};

export const hasTitleOf: HasTitleOf = (command) => TITLE.test(command);

export const titleOf: TitleOf = (command) => {
  const match = TITLE.exec(command);
  return match === null ? "" : (match[1] ?? match[2] ?? match[3]).replace(/\\"/g, '"');
};
