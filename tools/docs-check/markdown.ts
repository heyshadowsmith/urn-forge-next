export interface Line {
  number: number;
  text: string;
}

export interface Reference {
  target: string;
  line: number;
}

export interface Doc {
  frontmatter: boolean;
  prose: Line[];
  fenced: Line[];
  links: Reference[];
  code: Reference[];
}

const FENCE = /^\s*(```|~~~)/;
const LINK = /(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const IMAGE = /!\[[^\]]*\]\(([^)\s]+)\)/g;
const CODE = /`([^`]+)`/g;

export const parseDoc = (text: string): Doc => {
  const all = text.replace(/\r\n/g, "\n").split("\n");
  const prose: Line[] = [];
  const fenced: Line[] = [];
  let index = 0;
  let frontmatter = false;
  if (all[0] === "---") {
    const end = all.indexOf("---", 1);
    if (end > 0) {
      frontmatter = true;
      index = end + 1;
    }
  }
  let fence: string | undefined;
  for (; index < all.length; index++) {
    const line = { number: index + 1, text: all[index] };
    const marker = FENCE.exec(line.text)?.[1];
    if (fence !== undefined) {
      if (marker === fence) fence = undefined;
      else fenced.push(line);
    } else if (marker !== undefined) fence = marker;
    else prose.push(line);
  }
  const links: Reference[] = [];
  const code: Reference[] = [];
  for (const line of prose) {
    const withoutCode = line.text.replace(CODE, "");
    for (const match of withoutCode.matchAll(LINK)) links.push({ target: match[1], line: line.number });
    for (const match of withoutCode.matchAll(IMAGE)) links.push({ target: match[1], line: line.number });
    for (const match of line.text.matchAll(CODE)) code.push({ target: match[1], line: line.number });
  }
  return { frontmatter, prose, fenced, links, code };
};

export interface Block {
  kind: "heading" | "list" | "paragraph" | "table" | "other";
  level?: number;
  title?: string;
  lines: Line[];
}

export const blocks = (doc: Doc): Block[] => {
  const out: Block[] = [];
  let current: Block | undefined;
  for (const line of doc.prose) {
    const text = line.text;
    if (text.trim() === "") {
      current = undefined;
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(text);
    if (heading) {
      out.push({ kind: "heading", level: heading[1].length, title: heading[2].trim(), lines: [line] });
      current = undefined;
      continue;
    }
    const kind: Block["kind"] = /^\s*([-*+]|\d+\.)\s/.test(text) ? "list" : /^\s*\|/.test(text) ? "table" : /^\s*(<|>)/.test(text) ? "other" : "paragraph";
    if (current !== undefined && (current.kind === kind || (current.kind === "list" && /^\s+\S/.test(text)))) current.lines.push(line);
    else {
      current = { kind, lines: [line] };
      out.push(current);
    }
  }
  return out;
};

export const plainText = (text: string): string =>
  text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/[*_~]/g, "")
    .replace(/^\s*(#{1,6}|[-*+]|\d+\.|>)\s+/, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
