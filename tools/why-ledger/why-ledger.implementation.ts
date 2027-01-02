import { parseOrFail } from "./runtime.ts";
import { type Answers, isPush, namesLedger, type Problems, ProblemsSchema, type WhyLedgerImplementation } from "./why-ledger.generated.ts";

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

const REASON_SECTIONS = ["Options considered", "Consequences"];

const oneSpace = (text: string): string => text.replace(/\s+/g, " ").trim();
const withoutPeriod = (text: string): string => oneSpace(text).replace(/[.]$/, "");

const picked = (answers: Answers): string[] => answers.filter(({ kind }) => kind === "option").map(({ text }) => oneSpace(text));

const reasonOf = ({ section, text }: { section: string; text: string }): string =>
  oneSpace(section === "Options considered" ? text.replace(/^\s*-\s+(?:[^:]+:\s+)?/, "") : text);

const problems = (found: { rule: string; message: string }[], operation: string): Problems =>
  parseOrFail(ProblemsSchema, found, `urn:urn-smith-tools:why-ledger:operation:${operation}`);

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
      return (double ?? single ?? bare)!.replace(/\\"/g, '"');
    },
  },
  messageProblems: ({ header, body, decisions, answers }) => {
    const allowed = [...picked(answers), ...decisions.map((number) => `Follows decision ${number}.`)];
    const lines = body.split("\n").map(oneSpace).filter((line) => line !== "");
    const messages = lines.length === 0 ? ["the body must hold the human's answers: ask with AskUserQuestion"] : lines.filter((line) => !allowed.includes(line)).map((line) => `"${line}" is not the text of an option that the human picked`);
    return problems(header.startsWith("Merge ") ? [] : messages.map((message) => ({ rule: "why-from-human", message })), "message-problems");
  },
  titleProblems: ({ title, answers }) =>
    problems(picked(answers).includes(oneSpace(title)) ? [] : [{ rule: "why-title-from-human", message: `the pull request title "${title}" is not the text of an option that the human picked` }], "title-problems"),
  reasonProblems: ({ path, lines, answers }) => {
    const allowed = picked(answers).map(withoutPeriod);
    const reasons = lines.filter(({ section, text }) => REASON_SECTIONS.includes(section) && oneSpace(text) !== "").map(reasonOf);
    return problems(reasons.filter((reason) => !allowed.includes(withoutPeriod(reason))).map((reason) => ({ rule: "why-reason-from-human", message: `${path}: "${reason}" is not the text of an option that the human picked` })), "reason-problems");
  },
};
