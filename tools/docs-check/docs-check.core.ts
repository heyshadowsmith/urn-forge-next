import { BlocksSchema, type DocLine, DocSchema, type DocsCheckCore } from "./docs-check.gen.ts";
import { cast, Decimal } from "./runtime.ts";

const OPERATION = "urn:urn-smith-tools:docs-check:operation:";
const MARKER = "<!-- docs-check -->";
const FENCE = /^\s*(```|~~~)/;
const LINK = /(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const IMAGE = /!\[[^\]]*\]\(([^)\s]+)\)/g;
const CODE = /`([^`]+)`/g;
const HEADING = /^(#{1,6})\s+(.*)$/;

const TITLES = new Map([
  ["readme-required", "Folders without a README"],
  ["readme-lists-children", "READMEs that miss what is in their folder"],
  ["index-lists-pages", "Indexes that miss pages"],
  ["agents-imports-only", "AGENTS.md"],
  ["readme-shape", "READMEs that hold more than a purpose and lists"],
  ["index-shape", "Indexes that hold more than a purpose and lists"],
  ["page-summary", "Pages without a one-sentence summary"],
  ["decision-shape", "Decision records in the wrong shape"],
  ["vendored-dropped", "Dropped files that came back in a copied skill"],
  ["no-duplicates", "Facts written in two places"],
  ["links-resolve", "Broken links"],
  ["paths-exist", "Paths that do not exist"],
  ["scripts-exist", "npm scripts that do not exist"],
  ["drift", "Changes without a doc update"],
  ["decision-needed", "Changes without a decision record"],
]);

const count = (value: number): Decimal => Decimal.of(String(value));

const kindOf = (text: string): "list" | "table" | "other" | "paragraph" =>
  /^\s*([-*+]|\d+\.)\s/.test(text) ? "list" : /^\s*\|/.test(text) ? "table" : /^\s*(<|>)/.test(text) ? "other" : "paragraph";

export const core: DocsCheckCore = {
  parseDoc: ({ text }) => {
    const all = text.replace(/\r\n/g, "\n").split("\n");
    const end = all.indexOf("---", 1);
    const frontmatter = all.at(0) === "---" && end !== -1;
    const body = all.map((line, index) => ({ number: count(index + 1), text: line })).slice(frontmatter ? end + 1 : 0);
    const prose: { number: Decimal; text: string }[] = [];
    const fenced: { number: Decimal; text: string }[] = [];
    let fence: string | undefined;
    for (const line of body) {
      const [, marker] = FENCE.exec(line.text) ?? [];
      if (fence !== undefined) {
        if (marker === fence) fence = undefined;
        else fenced.push(line);
      } else if (marker !== undefined) fence = marker;
      else prose.push(line);
    }
    const links = prose.flatMap((line) => {
      const withoutCode = line.text.replace(CODE, "");
      return [...withoutCode.matchAll(LINK), ...withoutCode.matchAll(IMAGE)].map(([, target = ""]) => ({ target, line: line.number }));
    });
    const code = prose.flatMap((line) => [...line.text.matchAll(CODE)].map(([, target = ""]) => ({ target, line: line.number })));
    return cast(DocSchema, { frontmatter, prose, fenced, links, code }, `${OPERATION}parse-doc`);
  },
  docBlocks: ({ prose }) => {
    const out: { kind: string; level?: Decimal; title?: string; lines: DocLine[] }[] = [];
    let current: { kind: string; lines: DocLine[] } | undefined;
    for (const line of prose) {
      const { text } = line;
      const [, hashes, title = ""] = HEADING.exec(text) ?? [];
      if (text.trim() === "") current = undefined;
      else if (hashes !== undefined) {
        out.push({ kind: "heading", level: count(hashes.length), title: title.trim(), lines: [line] });
        current = undefined;
      } else {
        const kind = kindOf(text);
        if (current !== undefined && (current.kind === kind || (current.kind === "list" && /^\s+\S/.test(text)))) current.lines.push(line);
        else {
          current = { kind, lines: [line] };
          out.push(current);
        }
      }
    }
    return cast(BlocksSchema, out, `${OPERATION}doc-blocks`);
  },
  plainText: ({ text }) =>
    text
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/[*_~]/g, "")
      .replace(/^\s*(#{1,6}|[-*+]|\d+\.|>)\s+/, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
      .replace(/\s+/g, " ")
      .trim(),
  docsComment: ({ rollout, failures }) => {
    const gaps = failures.length;
    const verdict =
      gaps === 0
        ? "**Docs: `ok`.** Every fact has one home and every reference resolves."
        : `**Docs: \`${String(gaps)} gap${gaps === 1 ? "" : "s"}\`.** Run the \`knowledge-manager\` agent to close them.`;
    const rules = [...new Set(failures.map((failure) => String(failure.rule)))];
    return `${[
      MARKER,
      verdict,
      ...(String(rollout) === "shadow" ? ["", "> [!NOTE]", "> Shadow mode: these gaps are reported but not enforced."] : []),
      ...rules.flatMap((rule) => [
        "",
        `**${TITLES.get(rule) ?? ""}** (\`${rule}\`)`,
        "",
        ...failures
          .filter((failure) => String(failure.rule) === rule)
          .map((failure) => `- \`${failure.path}${failure.line === undefined ? "" : `:${failure.line.toString()}`}\` ${failure.message}`),
      ]),
    ].join("\n")}\n`;
  },
};
