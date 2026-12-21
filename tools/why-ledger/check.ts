import { parseMessage, trailerValues } from "../risk-scan/message.ts";
import { normalize, type Answer } from "./ledger.ts";

export interface Problem {
  rule: string;
  message: string;
}

const usable = (ledger: Answer[]): Map<string, Answer> => new Map(ledger.filter((answer) => answer.kind === "option").map((answer) => [answer.id, answer]));

const pointer = (number: string): string => `Follows decision ${number}.`;

export const checkMessage = (raw: string, ledger: Answer[]): Problem[] => {
  const message = parseMessage(raw);
  if (/^Merge /.test(message.header)) return [];
  const texts = new Set([...usable(ledger).values()].map((answer) => answer.text));
  const pointers = new Set(trailerValues(message, "Decision").map(pointer));
  const lines = message.body.split("\n").map(normalize).filter((line) => line !== "");
  if (lines.length === 0) return [{ rule: "why-from-human", message: "the body must hold the human's answers: ask with AskUserQuestion" }];
  return lines
    .filter((line) => !texts.has(line) && !pointers.has(line))
    .map((line) => ({ rule: "why-from-human", message: `"${line}" is not the text of an option that the human picked` }));
};

export const STANDING_DECISION = "0038";

export const followsStanding = (raw: string): boolean => trailerValues(parseMessage(raw), "Decision").includes(STANDING_DECISION);

const standingTitle = (title: string, commits: readonly string[]): boolean =>
  commits.length > 0 && commits.every(followsStanding) && commits.some((raw) => parseMessage(raw).header === normalize(title));

export const checkTitle = (title: string, ledger: Answer[], commits: readonly string[] = []): Problem[] =>
  standingTitle(title, commits) || [...usable(ledger).values()].some((answer) => answer.text === normalize(title))
    ? []
    : [{ rule: "why-title-from-human", message: `the pull request title "${title}" is not the text of an option that the human picked` }];

const REASON_SECTIONS = ["Options considered", "Consequences"];

const reasonLines = (added: { section: string; text: string }[]): string[] =>
  added
    .filter((line) => REASON_SECTIONS.includes(line.section) && line.text.trim() !== "")
    .map((line) => {
      if (line.section !== "Options considered") return normalize(line.text);
      const bullet = /^\s*-\s+[^:]+:\s+(.*)$/.exec(line.text);
      return normalize(bullet === null ? line.text.replace(/^\s*-\s+/, "") : bullet[1]);
    });

export const checkReasons = (path: string, added: { section: string; text: string }[], ledger: Answer[]): Problem[] => {
  const texts = new Set([...usable(ledger).values()].map((answer) => answer.text));
  return reasonLines(added)
    .filter((line) => !texts.has(line) && !texts.has(line.replace(/[.]$/, "")) && ![...texts].some((text) => normalize(text.replace(/[.]$/, "")) === line.replace(/[.]$/, "")))
    .map((line) => ({ rule: "why-reason-from-human", message: `${path}: "${line}" is not the text of an option that the human picked` }));
};

export const addedLinesBySection = (before: string | undefined, after: string): { section: string; text: string }[] => {
  const old = new Set((before ?? "").split("\n"));
  let section = "";
  const out: { section: string; text: string }[] = [];
  for (const line of after.split("\n")) {
    const heading = /^##\s+(.*)$/.exec(line);
    if (heading !== null) {
      section = heading[1].trim();
      continue;
    }
    if (!old.has(line)) out.push({ section, text: line });
  }
  return out;
};
