import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

interface Item {
  text?: string;
  link?: string;
  items?: Item[];
}

interface Config {
  title?: string;
  description?: string;
  themeConfig?: { sidebar?: Item[] };
}

const root = new URL("../../", import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, root), "utf8");

const SITES = [
  { folder: "products/docs", title: "URN Smith" },
  { folder: "knowledge", title: "URN Smith Knowledge" },
];

const configOf = async (folder: string): Promise<Config> => ((await import(new URL(`${folder}/.vitepress/config.mts`, root).href)) as { default: Config }).default;

const indexLinks = (folder: string): { text: string; link: string }[] =>
  [...read(`${folder}/index.md`).matchAll(/^- \[([^\]]+)\]\(([^)]+)\.md\)$/gmu)].map((match) => ({
    text: match[1] ?? "",
    link: `/${(match[2] ?? "").replace(/(^|\/)index$/u, "$1")}`,
  }));

const sidebarLinks = (items: Item[]): { text: string; link: string }[] =>
  items.flatMap((item) => [...(item.link === undefined ? [] : [{ text: item.text ?? "", link: item.link.replace(/\.md$/u, "").replace(/(^|\/)index$/u, "$1") }]), ...sidebarLinks(item.items ?? [])]);

for (const site of SITES) {
  test(`the ${site.folder} site carries the name of the product in its title and its hero`, async () => {
    const config = await configOf(site.folder);
    assert.equal(config.title, site.title);
    assert.notEqual(config.description, site.folder.split("/").at(-1));
    const hero = read(`${site.folder}/index.md`);
    assert.match(hero, new RegExp(`^ {2}name: ${site.title}$`, "mu"));
    assert.doesNotMatch(hero, /powered by VitePress/iu);
  });

  test(`the sidebar of the ${site.folder} site lists the pages of its index, in the same order`, async () => {
    const config = await configOf(site.folder);
    assert.deepEqual(
      sidebarLinks(config.themeConfig?.sidebar ?? []).map((item) => item.link),
      indexLinks(site.folder).map((item) => item.link),
    );
  });

  test(`each page of the ${site.folder} site has a sentence-case title that its index and sidebar share`, async () => {
    const config = await configOf(site.folder);
    const titles = sidebarLinks(config.themeConfig?.sidebar ?? []).map((item) => item.text);
    assert.deepEqual(titles, indexLinks(site.folder).map((item) => item.text));
    for (const title of titles) assert.doesNotMatch(title, /\s(?!URN|Smith|TypeScript)[A-Z]/u, title);
  });
}
