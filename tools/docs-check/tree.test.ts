import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDocsMap } from "./config.ts";
import { OUTPUTS } from "./run.ts";
import { checkTree, indexTree, sortFailures } from "./tree.ts";

const MAP = parseDocsMap(`version: 1
mode: shadow
repo_url: https://github.com/o/r
sites: [site]
decisions: { dir: site/decisions, dirs: [product/decisions], triggers: [/rules.yml] }
readme_optional: [.vitepress]
unlisted: ["*.test.ts", .gitignore]
vendored: [/skills/vendor/]
vendored_dropped: [/skills/vendor/drop.md]
drift: []
duplicates: { min_words: 8, exempt: [] }
`);

const RECORD = "# 0002: Use YAML\n\nStatus: accepted\n\nDate: 2026-02-03\n\nPR: [#2](https://github.com/o/r/pull/2)\n\n## Context\n\nA.\n\n## Options considered\n\n- JSON lost.\n\n## Decision\n\nB.\n\n## Consequences\n\nC.\n\n## Code\n\n- [`rules.yml`](https://github.com/o/r/blob/main/rules.yml)\n";

const CLEAN: Record<string, string> = {
  "AGENTS.md": "@README.md\n@site/README.md\n",
  "README.md": "# Repo\n\nThis repository holds the tools.\n\n## Contents\n\n- [`AGENTS.md`](AGENTS.md) loads the READMEs.\n- [`package.json`](package.json) holds the scripts.\n- [`rules.yml`](rules.yml) holds the rules.\n- [`site/`](site) holds the docs site.\n- [`tool/`](tool/README.md) checks things.\n\n## Dependencies\n\n- [Node](https://nodejs.org) 24\n",
  ".gitignore": "x\n",
  "package.json": '{ "scripts": { "build": "x", "test": "y" } }\n',
  "rules.yml": "a: 1\n",
  "tool/README.md": "# Tool\n\nThe tool checks the files.\n\n## Contents\n\n- [`main.ts`](main.ts) runs the check.\n",
  "tool/main.ts": "export {};\n",
  "tool/main.test.ts": "export {};\n",
  "site/README.md": "# Site\n\nThe site holds the docs.\n\n## Contents\n\n- [`index.md`](index.md) lists the pages.\n- [`package.json`](package.json) builds the site.\n- [`.vitepress/config.mts`](.vitepress/config.mts) configures the site.\n",
  "site/package.json": "{}\n",
  "site/.vitepress/config.mts": "export default {};\n",
  "site/index.md": "---\nlayout: home\n---\n# Docs\n\nThese pages explain how the tools work.\n\n- [Guide](guide.md)\n- [Decisions](decisions/)\n",
  "site/guide.md": "# Guide\n\nThe guide shows how to run `tool/main.ts` with `npm run build`.\n\nRun `npm test` from [the root](https://github.com/o/r/blob/main/README.md) or see `tool/*.ts`.\n",
  "site/decisions/index.md": "# Decisions\n\nEach record explains one decision.\n\n- [0001](0001-use-node.md)\n- [0002](0002-use-yaml.md)\n",
  "site/decisions/0001-use-node.md": "# 0001: Use Node\n\nStatus: superseded by 0002\n\nDate: 2026-01-02\n\nPR: [#1](https://github.com/o/r/pull/1)\n\n## Context\n\nGone `old/path.ts`.\n\n## Options considered\n\n- Deno lost.\n\n## Decision\n\nX.\n\n## Consequences\n\nY.\n\n## Code\n\n- [gone](https://github.com/o/r/blob/main/old/path.ts)\n",
  "site/decisions/0002-use-yaml.md": RECORD,
};

const check = (changes: Record<string, string | null> = {}) => {
  const files = { ...CLEAN, ...changes };
  for (const [path, content] of Object.entries(changes)) if (content === null) delete files[path];
  const tree = { paths: Object.keys(files).filter((p) => files[p] !== null).sort(), read: (path: string) => files[path] ?? undefined };
  return sortFailures(checkTree(tree, MAP, indexTree(tree, MAP, ["out.json", ...OUTPUTS]))).map((f) => `${f.rule} ${f.path}${f.line === undefined ? "" : `:${f.line}`}`);
};

test("a clean tree passes", () => {
  assert.deepEqual(check(), []);
});

test("a folder with code needs a README, a Markdown-only or optional folder does not", () => {
  assert.deepEqual(check({ "tool/README.md": null }), ["readme-required tool/README.md", "readme-lists-children README.md", "links-resolve README.md:11"]);
  assert.deepEqual(check({ "agents/a.md": "# A\n", "README.md": CLEAN["README.md"].replace("## Dependencies", "- [`agents/a.md`](agents/a.md) is an agent.\n\n## Dependencies") }), []);
});

test("a README links every file it owns and every child README", () => {
  assert.deepEqual(check({ "tool/extra.ts": "export {};\n" }), ["readme-lists-children tool/README.md"]);
  assert.deepEqual(check({ "README.md": CLEAN["README.md"].replace("- [`tool/`](tool/README.md) checks things.\n", "") }), ["readme-lists-children README.md"]);
  assert.deepEqual(check({ "site/README.md": CLEAN["site/README.md"].replace("- [`index.md`](index.md) lists the pages.\n", "") }), ["readme-lists-children site/README.md"]);
});

test("an index links every page and child index", () => {
  assert.deepEqual(check({ "site/more.md": "# More\n\nMore words.\n" }), ["index-lists-pages site/index.md"]);
  assert.deepEqual(check({ "site/sub/page.md": "# Page\n\nA page.\n" }), ["index-lists-pages site/sub/index.md"]);
});

test("AGENTS.md holds only imports and imports the root README", () => {
  assert.deepEqual(check({ "AGENTS.md": "Be nice.\n@missing.md\n" }), ["agents-imports-only AGENTS.md", "agents-imports-only AGENTS.md:1", "agents-imports-only AGENTS.md:2"]);
});

test("each layer keeps its shape", () => {
  assert.deepEqual(check({ "tool/README.md": "# Tool\n\nOne.\nTwo.\n" }), ["readme-lists-children tool/README.md", "readme-shape tool/README.md:3"]);
  assert.deepEqual(check({ "tool/README.md": CLEAN["tool/README.md"] + "\n## Usage\n\n- run it\n" }), ["readme-shape tool/README.md:9"]);
  assert.deepEqual(check({ "tool/README.md": CLEAN["tool/README.md"] + "\nA stray paragraph.\n" }), ["readme-shape tool/README.md:9"]);
  assert.deepEqual(check({ "tool/README.md": CLEAN["tool/README.md"].replace("- [`main.ts`](main.ts) runs the check.", "- `main.ts` runs [it](main.ts).") }), ["readme-shape tool/README.md:7"]);
  assert.deepEqual(check({ "site/index.md": CLEAN["site/index.md"] + "\nA paragraph.\n" }), ["index-shape site/index.md:11"]);
  assert.deepEqual(check({ "site/guide.md": "# Guide\n\n- a list first\n" }), ["page-summary site/guide.md:3"]);
});

test("decision records are numbered, have a status, a date, a pull request and five sections, and link live code", () => {
  assert.deepEqual(check({ "site/decisions/0003-x.md": RECORD.replace("## Consequences\n\nC.\n\n", "") }), ["index-lists-pages site/decisions/index.md", "decision-shape site/decisions/0003-x.md"]);
  assert.deepEqual(
    check({ "site/decisions/0002-use-yaml.md": null, "site/decisions/0004-later.md": RECORD.replace("accepted", "maybe"), "site/decisions/index.md": "# Decisions\n\nEach record explains one decision.\n\n- [1](0001-use-node.md)\n- [4](0004-later.md)\n" }),
    ["decision-shape site/decisions/0001-use-node.md:3", "decision-shape site/decisions/0004-later.md", "decision-shape site/decisions/0004-later.md:3"],
  );
  assert.deepEqual(check({ "site/decisions/0002-use-yaml.md": RECORD.replace("2026-02-03", "2026-02-30") }), ["decision-shape site/decisions/0002-use-yaml.md:5"]);
  assert.deepEqual(check({ "site/decisions/0002-use-yaml.md": RECORD.replace("[#2](https://github.com/o/r/pull/2)", "pending") }), ["decision-shape site/decisions/0002-use-yaml.md:7"]);
  assert.deepEqual(check({ "site/decisions/0002-use-yaml.md": RECORD.replace("pull/2)", "pull/3)") }), ["decision-shape site/decisions/0002-use-yaml.md:7"]);
  assert.deepEqual(check({ "site/decisions/0002-use-yaml.md": RECORD.replace("- JSON lost.\n", "Nothing.\n") }), ["decision-shape site/decisions/0002-use-yaml.md:13"]);
  assert.deepEqual(check({ "site/decisions/0002-use-yaml.md": RECORD.replace("main/rules.yml", "main/gone.yml") }), ["decision-shape site/decisions/0002-use-yaml.md:27"]);
  assert.deepEqual(check({ "site/decisions/0002-use-yaml.md": RECORD.replace("https://github.com/o/r/blob/main/rules.yml", "../../rules.yml") }), ["decision-shape site/decisions/0002-use-yaml.md:27"]);
  assert.deepEqual(check({ "site/decisions/0002-use-yaml.md": RECORD.replace("- [`rules.yml`](https://github.com/o/r/blob/main/rules.yml)\n", "Nothing.\n") }), ["decision-shape site/decisions/0002-use-yaml.md:25"]);
  assert.deepEqual(check({ "site/decisions/notes.md": "# Notes\n\nSome notes.\n", "site/decisions/index.md": CLEAN["site/decisions/index.md"] + "- [Notes](notes.md)\n" }), ["decision-shape site/decisions/notes.md"]);
});

test("a sentence of eight or more words lives in one doc", () => {
  const sentence = "The risk map holds every rule and every threshold.";
  assert.deepEqual(check({ "site/guide.md": `${CLEAN["site/guide.md"]}\n${sentence}\n`, "site/other.md": `# Other\n\n${sentence.toUpperCase()}\n`, "site/index.md": `${CLEAN["site/index.md"]}- [Other](other.md)\n` }), ["no-duplicates site/other.md:3"]);
  assert.deepEqual(check({ "site/guide.md": `${CLEAN["site/guide.md"]}\nShort shared words here.\n`, "site/other.md": "# Other\n\nShort shared words here.\n", "site/index.md": `${CLEAN["site/index.md"]}- [Other](other.md)\n` }), []);
});

test("links, paths and npm scripts must exist", () => {
  const guide = `${CLEAN["site/guide.md"]}\n[gone](gone.md) [web](https://x.y) [anchor](#top) \`tool/gone.ts\` \`origin/main\` \`out.json\` \`main.ts\` \`--flag\` \`npm run nope\`\n`;
  assert.deepEqual(check({ "site/guide.md": guide }), ["links-resolve site/guide.md:7", "paths-exist site/guide.md:7", "scripts-exist site/guide.md:7"]);
});

test("a site page links outside the site through GitHub, and the GitHub link must resolve", () => {
  const page = (link: string) => ({ "site/guide.md": `${CLEAN["site/guide.md"]}\nSee ${link}.\n` });
  assert.deepEqual(check(page("[the rules](../rules.yml)")), ["links-resolve site/guide.md:7"]);
  assert.deepEqual(check(page("[the rules](https://github.com/o/r/blob/main/rules.yml#L1)")), []);
  assert.deepEqual(check(page("[the tool](https://github.com/o/r/tree/main/tool/)")), []);
  assert.deepEqual(check(page("[gone](https://github.com/o/r/blob/main/gone.yml)")), ["links-resolve site/guide.md:7"]);
  assert.deepEqual(check(page("[other repo](https://github.com/o/other/blob/main/gone.yml)")), []);
  assert.deepEqual(check(page("[repo](https://github.com/o/r)")), []);
  assert.deepEqual(check({ "site/README.md": CLEAN["site/README.md"].replace("- [`index.md`]", "- [`rules.yml`](../rules.yml) is read on GitHub.\n- [`index.md`]") }), []);
});

test("a vendored folder is listed as one entry and its files are not checked", () => {
  const vendor = { "skills/vendor/SKILL.md": "Read `docs/gone.md` and [this](gone.md).\n", "skills/vendor/refs/more.md": "No H1 here.\n" };
  assert.deepEqual(check(vendor), ["readme-lists-children README.md"]);
  assert.deepEqual(check({ ...vendor, "README.md": CLEAN["README.md"].replace("## Dependencies", "- [`skills/vendor/`](skills/vendor) is a vendored skill.\n\n## Dependencies") }), []);
});

test("a file dropped from a copy must stay deleted", () => {
  const readme = CLEAN["README.md"].replace("## Dependencies", "- [`skills/vendor/`](skills/vendor) is a vendored skill.\n\n## Dependencies");
  assert.deepEqual(check({ "skills/vendor/SKILL.md": "# S\n", "README.md": readme }), []);
  assert.deepEqual(check({ "skills/vendor/SKILL.md": "# S\n", "skills/vendor/drop.md": "# D\n", "README.md": readme }), ["vendored-dropped skills/vendor/drop.md"]);
});

test("a path under node_modules is an installed file, not a problem", () => {
  assert.deepEqual(check({ "site/guide.md": `${CLEAN["site/guide.md"]}\nRead \`node_modules/pkg/docs/llms.txt\`.\n` }), []);
});

test("a product keeps its own records outside the site, numbered from 0001 and checked the same way", () => {
  const record = RECORD.replace("# 0002: Use YAML", "# 0001: Serve agents");
  const readme = CLEAN["README.md"].replace("## Dependencies", "- [`product/decisions/0001-serve-agents.md`](product/decisions/0001-serve-agents.md) is the first product decision.\n\n## Dependencies");
  assert.deepEqual(check({ "product/decisions/0001-serve-agents.md": record, "README.md": readme }), []);
  assert.deepEqual(check({ "product/decisions/0002-serve-agents.md": record, "README.md": readme.replace(/0001-serve-agents/g, "0002-serve-agents") }), ["decision-shape product/decisions/0002-serve-agents.md"]);
  assert.deepEqual(check({ "product/decisions/0001-serve-agents.md": record.replace("## Consequences\n\nC.\n\n", ""), "README.md": readme }), ["decision-shape product/decisions/0001-serve-agents.md"]);
});

test("a docs map from before the rename reads its rollout key as the mode", () => {
  const old = parseDocsMap("version: 1\nrollout: enforce\nsites: []\ndecisions: { dir: d, triggers: [] }\nreadme_optional: []\nunlisted: []\ndrift: []\nduplicates: { min_words: 8, exempt: [] }\n");
  assert.equal(old.mode, "enforce");
  assert.equal("rollout" in old, false);
});
