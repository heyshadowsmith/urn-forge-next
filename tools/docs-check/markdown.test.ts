import assert from "node:assert/strict";
import { test } from "node:test";
import { blocks, parseDoc, plainText } from "./markdown.ts";

test("frontmatter and fenced code are kept out of the prose", () => {
  const doc = parseDoc("---\ntitle: x\n---\n# A\n\nSee [b](b.md) and `c/d.ts`.\n\n```sh\nnpm run x [e](e.md)\n```\n");
  assert.equal(doc.frontmatter, true);
  assert.deepEqual(doc.prose.map((l) => l.number), [4, 5, 6, 7, 11]);
  assert.deepEqual(doc.fenced.map((l) => l.text), ["npm run x [e](e.md)"]);
  assert.deepEqual(doc.links, [{ target: "b.md", line: 6 }]);
  assert.deepEqual(doc.code, [{ target: "c/d.ts", line: 6 }]);
});

test("links inside inline code are not links, and images are", () => {
  const doc = parseDoc("`[a](a.md)` ![i](i.png)\n");
  assert.deepEqual(doc.links, [{ target: "i.png", line: 1 }]);
});

test("blocks group headings, paragraphs, lists and tables", () => {
  const kinds = blocks(parseDoc("# T\n\nOne.\nTwo.\n\n## L\n\n- a\n  more\n- b\n\n| x |\n| - |\n\n> q\n")).map((b) => `${b.kind}:${b.lines.length}`);
  assert.deepEqual(kinds, ["heading:1", "paragraph:2", "heading:1", "list:3", "table:2", "other:1"]);
});

test("plain text drops Markdown, case and punctuation", () => {
  assert.equal(plainText("- The **`risk`** [map](x.md) holds *every* rule!"), "the risk map holds every rule");
});
