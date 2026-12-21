import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";

export interface Option {
  label: string;
  description?: string;
}

export interface Question {
  question: string;
  header?: string;
  options: Option[];
  multiSelect?: boolean;
}

export interface HookInput {
  session_id?: string;
  tool_use_id?: string;
  tool_name?: string;
  agent_id?: string;
  tool_input?: { questions?: Question[] };
  tool_response?: { questions?: Question[]; answers?: Record<string, string | string[]> };
}

export interface Answer {
  id: string;
  time: string;
  session: string;
  tool_use_id: string;
  question: string;
  kind: "option" | "typed";
  label?: string;
  text: string;
  recommended: boolean;
}

const RECOMMENDED = /\s*\(Recommended\)\s*$/;

export const normalize = (text: string): string => text.replace(/\s+/g, " ").trim();

const idOf = (parts: string[]): string => createHash("sha256").update(parts.join("\u0000")).digest("hex").slice(0, 12);

const picks = (question: Question, raw: string | string[]): { options: Option[]; typed?: string } => {
  if (Array.isArray(raw)) {
    const found = raw.flatMap((item) => question.options.filter((option) => option.label === item));
    const typed = raw.filter((item) => !question.options.some((option) => option.label === item));
    return typed.length > 0 ? { options: found, typed: typed.join(", ") } : { options: found };
  }
  const exact = question.options.find((option) => option.label === raw);
  if (exact !== undefined) return { options: [exact] };
  if (!question.multiSelect) return { options: [], typed: raw };
  const found: Option[] = [];
  let rest = raw;
  while (rest !== "") {
    const next = question.options.find((option) => rest === option.label || rest.startsWith(`${option.label}, `));
    if (next === undefined) return { options: found, typed: rest };
    found.push(next);
    rest = rest.slice(next.label.length).replace(/^, /, "");
  }
  return { options: found };
};

export const answersFrom = (input: HookInput, time: string): Answer[] => {
  if (input.tool_name !== "AskUserQuestion" || input.agent_id !== undefined) return [];
  const questions = input.tool_response?.questions ?? input.tool_input?.questions ?? [];
  const answers = input.tool_response?.answers ?? {};
  const session = input.session_id ?? "";
  const toolUse = input.tool_use_id ?? "";
  const out: Answer[] = [];
  for (const question of questions) {
    const raw = answers[question.question];
    if (raw === undefined) continue;
    const { options, typed } = picks(question, raw);
    for (const option of options) {
      const text = normalize(option.description !== undefined && option.description.trim() !== "" ? option.description : option.label);
      out.push({
        id: idOf([session, toolUse, question.question, "option", text]),
        time,
        session,
        tool_use_id: toolUse,
        question: question.question,
        kind: "option",
        label: option.label,
        text,
        recommended: RECOMMENDED.test(option.label),
      });
    }
    if (typed !== undefined && normalize(typed) !== "") {
      const text = normalize(typed);
      out.push({ id: idOf([session, toolUse, question.question, "typed", text]), time, session, tool_use_id: toolUse, question: question.question, kind: "typed", text, recommended: false });
    }
  }
  return out;
};

export const LEDGER_FILE = "why-ledger.jsonl";

export const ledgerPath = (cwd: string): string => {
  const dir = execFileSync("git", ["rev-parse", "--git-common-dir"], { cwd, encoding: "utf8" }).trim();
  return join(isAbsolute(dir) ? dir : join(cwd, dir), LEDGER_FILE);
};

export const readLedger = (path: string): Answer[] =>
  existsSync(path)
    ? readFileSync(path, "utf8")
        .split("\n")
        .filter((line) => line.trim() !== "")
        .flatMap((line) => {
          try {
            return [JSON.parse(line) as Answer];
          } catch {
            return [];
          }
        })
    : [];

export const appendLedger = (path: string, answers: Answer[]): void => {
  if (answers.length > 0) appendFileSync(path, answers.map((answer) => JSON.stringify(answer)).join("\n") + "\n");
};
