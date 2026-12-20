import * as v from "valibot";
import * as docs from "./docs-check.generated.ts";
import { Decimal } from "./runtime.ts";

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

const count = (value: number): Decimal => Decimal.of(String(value));
const number = (value: Decimal): number => Number(value.toString());
const lineOf = (line: { number: Decimal; text: string }): Line => ({ number: number(line.number), text: line.text });
const referenceOf = (reference: { target: string; line: Decimal }): Reference => ({ target: reference.target, line: number(reference.line) });

export const parseDoc = (text: string): Doc => {
  const doc = docs.parseDoc(v.parse(docs.MarkdownTextSchema, { text }));
  return { frontmatter: doc.frontmatter, prose: doc.prose.map(lineOf), fenced: doc.fenced.map(lineOf), links: doc.links.map(referenceOf), code: doc.code.map(referenceOf) };
};

export interface Block {
  kind: "heading" | "list" | "paragraph" | "table" | "other";
  level?: number;
  title?: string;
  lines: Line[];
}

export const coreDoc = (doc: Doc): docs.Doc => {
  const lines = (list: Line[]) => list.map((line) => ({ number: count(line.number), text: line.text }));
  const references = (list: Reference[]) => list.map((reference) => ({ target: reference.target, line: count(reference.line) }));
  return v.parse(docs.DocSchema, { frontmatter: doc.frontmatter, prose: lines(doc.prose), fenced: lines(doc.fenced), links: references(doc.links), code: references(doc.code) });
};

export const blocks = (doc: Doc): Block[] =>
  docs.docBlocks(coreDoc(doc)).map((block) => ({
    kind: String(block.kind) as Block["kind"],
    ...(block.level === undefined ? {} : { level: number(block.level) }),
    ...(block.title === undefined ? {} : { title: block.title }),
    lines: block.lines.map(lineOf),
  }));

export const plainText = (text: string): string => docs.plainText(v.parse(docs.MarkdownTextSchema, { text }));
