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

export const problemPlace = (name: string, { line, path }: Pick<Problem, "line" | "path">): string => `${name}:${String(line)}#${path}`;
