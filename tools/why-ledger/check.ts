import * as v from "valibot";
import { parseMessage, trailerValues } from "../risk-scan/message.ts";
import type { Answer } from "./ledger.ts";
import { type Answer as PickedAnswer, AnswerSchema, MessageCheckSchema, messageProblems, ReasonCheckSchema, reasonProblems, TitleCheckSchema, titleProblems } from "./why-ledger.generated.ts";

export interface Problem {
  rule: string;
  message: string;
}

export interface AddedLine {
  section: string;
  text: string;
}

const answersOf = (ledger: unknown[]): PickedAnswer[] =>
  ledger.flatMap((line) => {
    const { kind, text } = (line ?? {}) as Partial<Answer>;
    const read = v.safeParse(AnswerSchema, { kind, text });
    return read.success ? [read.output] : [];
  });

export const checkMessage = (raw: string, ledger: Answer[]): readonly Problem[] => {
  const message = parseMessage(raw);
  return messageProblems(v.parse(MessageCheckSchema, { header: message.header, body: message.body, decisions: trailerValues(message, "Decision"), answers: answersOf(ledger) }));
};

export const checkTitle = (title: string, ledger: Answer[]): readonly Problem[] => titleProblems(v.parse(TitleCheckSchema, { title, answers: answersOf(ledger) }));

export const checkReasons = (path: string, added: AddedLine[], ledger: Answer[]): readonly Problem[] => reasonProblems(v.parse(ReasonCheckSchema, { path, lines: added, answers: answersOf(ledger) }));

export const addedLinesBySection = (before: string | undefined, after: string): AddedLine[] => {
  const old = new Set((before ?? "").split("\n"));
  let section = "";
  const out: AddedLine[] = [];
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
