import type { Problem } from "./check-set.ts";

interface Shown extends Pick<Problem, "rule" | "message" | "found" | "allowed" | "example"> {
  fix?: string | undefined;
  severity?: string;
}

const labeled = (label: string, text: string | undefined): string[] => (text === undefined ? [] : [`  ${label}: ${text}`]);

export const problemLines = (place: string, { severity = "error", rule, message, found, allowed, fix, example }: Shown): string[] => [
  `${place} ${severity}: breaks ${rule}`,
  `  ${message}`,
  ...labeled("found", found),
  ...labeled("allowed", allowed),
  ...labeled("fix", fix),
  ...(example === undefined ? [] : ["  example:", ...example.split("\n").map((line) => `    ${line}`)]),
];

export const problemPlace = (name: string, { line, path }: Pick<Problem, "line" | "path">): string => `${name}:${String(line)}#${path}`;
