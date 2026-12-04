import type { Change, Line } from "./diff.ts";
import { codeLines, isScript } from "./ts-analysis.ts";

const HASH = /\.(?:py|sh|bash|ya?ml|toml|ini|rb|tf|cfg|conf)$|(?:^|\/)(?:Makefile|Dockerfile|\.gitignore|\.gitattributes)$/;
const DASH = /\.sql$/;
const MARKUP = /\.(?:md|html?|xml|svg|vue)$/;

const lineComment = (path: string, text: string): boolean => {
  const trimmed = text.trim();
  if (HASH.test(path)) return trimmed.startsWith("#") || (path.endsWith(".ini") && trimmed.startsWith(";"));
  if (DASH.test(path)) return trimmed.startsWith("--");
  if (MARKUP.test(path)) return /^<!--.*-->$/.test(trimmed);
  return false;
};

const meaningful = (path: string, lines: Line[], source: string | undefined): Line[] => {
  const code = isScript(path) && source !== undefined ? safeCodeLines(path, source) : undefined;
  return lines.filter((line) => {
    if (line.text.trim() === "") return false;
    if (code !== undefined) return code.has(line.number);
    return !lineComment(path, line.text);
  });
};

const safeCodeLines = (path: string, source: string): Set<number> | undefined => {
  try {
    return codeLines(path, source);
  } catch {
    return undefined;
  }
};

const squash = (text: string): string => text.replace(/\s+/g, "");

export interface LogicLines {
  added: Line[];
  deleted: Line[];
  count: number;
}

export const logicLines = (change: Change): LogicLines => {
  const added = meaningful(change.path, change.added, change.head);
  const deleted = meaningful(change.oldPath, change.deleted, change.base);
  const pool = new Map<string, number>();
  for (const line of deleted) pool.set(squash(line.text), (pool.get(squash(line.text)) ?? 0) + 1);
  const keptAdded: Line[] = [];
  const matched = new Map<string, number>();
  for (const line of added) {
    const key = squash(line.text);
    const left = pool.get(key) ?? 0;
    if (left > 0) {
      pool.set(key, left - 1);
      matched.set(key, (matched.get(key) ?? 0) + 1);
    } else keptAdded.push(line);
  }
  const keptDeleted: Line[] = [];
  for (const line of deleted) {
    const key = squash(line.text);
    const used = matched.get(key) ?? 0;
    if (used > 0) matched.set(key, used - 1);
    else keptDeleted.push(line);
  }
  return { added: keptAdded, deleted: keptDeleted, count: keptAdded.length + keptDeleted.length };
};
