import type { Rule } from "../contracts/runtime.ts";
import type { Problem } from "./check-set.ts";

interface Shown extends Pick<Problem, "rule" | "message" | "found" | "allowed" | "nearest"> {
  fix?: string | undefined;
  severity?: string;
}

const labeled = (label: string, text: string | undefined): string[] => (text === undefined ? [] : [`  ${label}: ${text}`]);

export const problemLines = (place: string, { severity = "error", rule, message, found, allowed, nearest, fix }: Shown): string[] => [
  `${place} ${severity}: breaks ${rule}`,
  `  ${message}`,
  ...labeled("found", found),
  ...labeled("allowed", allowed),
  ...labeled("nearest", nearest),
  ...labeled("fix", fix),
];

const messageText = (parts: Rule["message"]): string => parts.map((part) => (typeof part === "string" ? part : part.parameter)).join("");

export const ruleLines = (place: string, { urn, message }: Rule, told: Partial<Shown> = {}): string[] => problemLines(place, { rule: urn, message: messageText(message), ...told });

export const blocksIn = (lines: string[]): string[][] => {
  const starts = lines.flatMap((line, index) => (line.startsWith("  ") ? [] : [index]));
  return starts.map((start, index) => lines.slice(start, starts[index + 1]));
};

export const problemPlace = (name: string, { line, path }: Pick<Problem, "line" | "path">): string => `${name}:${String(line)}#${path}`;
