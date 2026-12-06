import { posix } from "node:path";
import picomatch from "picomatch";
import { gitignoreMatcher } from "../prisk/globs.ts";
import type { DocsMap } from "./config.ts";
import { blocks, parseDoc, plainText, type Block, type Doc } from "./markdown.ts";

export interface Failure {
  rule: string;
  path: string;
  line?: number;
  message: string;
}

export interface Tree {
  paths: string[];
  read(path: string): string | undefined;
}

export const RULES = [
  "readme-required",
  "readme-lists-children",
  "index-lists-pages",
  "agents-imports-only",
  "readme-shape",
  "index-shape",
  "page-summary",
  "decision-shape",
  "vendored-dropped",
  "no-duplicates",
  "links-resolve",
  "paths-exist",
  "scripts-exist",
  "drift",
  "decision-needed",
] as const;

export const sortFailures = (failures: Failure[]): Failure[] =>
  [...failures].sort(
    (a, b) =>
      RULES.indexOf(a.rule as (typeof RULES)[number]) - RULES.indexOf(b.rule as (typeof RULES)[number]) ||
      (a.path < b.path ? -1 : a.path > b.path ? 1 : 0) ||
      (a.line ?? 0) - (b.line ?? 0),
  );

export const TOP_FILES = ["AGENTS.md"];

const DECISION = /^(\d{4})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const EXTENSION = /\.(?:md|mdx|ts|mts|cts|js|mjs|cjs|json|ya?ml|ini|sh|txt|toml)$/;

export const dirOf = (path: string): string => {
  const dir = posix.dirname(path);
  return dir === "." ? "" : dir;
};
const join = (dir: string, name: string): string => (dir === "" ? name : `${dir}/${name}`);
const inside = (path: string, dir: string): boolean => dir === "" || path === dir || path.startsWith(`${dir}/`);
const isMarkdown = (path: string): boolean => path.endsWith(".md");
const basename = (path: string): string => posix.basename(path);

export interface Index {
  files: Set<string>;
  dirs: Set<string>;
  exists(path: string): boolean;
  site(path: string): string | undefined;
  decisionsDir: string;
  recordDirs: string[];
  isDecision(path: string): boolean;
  layer(path: string): "top" | "readme" | "index" | "page" | "decision" | "other";
  resolveLink(doc: string, target: string): string | undefined;
  pathReference(doc: string, target: string): { checked: boolean; found: boolean; resolved?: string };
  repoPath(raw: string): string | undefined;
  docs: string[];
  parsed(path: string): Doc;
}

export const indexTree = (tree: Tree, map: DocsMap, outputs: string[] = []): Index => {
  const files = new Set(tree.paths);
  const dirs = new Set<string>();
  for (const path of tree.paths) for (let dir = dirOf(path); dir !== ""; dir = dirOf(dir)) dirs.add(dir);
  const exists = (path: string): boolean => path === "" || files.has(path) || dirs.has(path);
  const sites = [...map.sites].sort((a, b) => b.length - a.length);
  const site = (path: string): string | undefined => sites.find((s) => inside(path, s));
  const decisionsDir = map.decisions.dir;
  const recordDirs = [decisionsDir, ...(map.decisions.dirs ?? [])];
  const isDecision = (path: string): boolean => recordDirs.includes(dirOf(path)) && DECISION.test(basename(path));
  const layer: Index["layer"] = (path) => {
    if (TOP_FILES.includes(path)) return "top";
    if (basename(path) === "README.md") return "readme";
    if (isDecision(path)) return "decision";
    if (site(path) === undefined || !isMarkdown(path)) return "other";
    if (basename(path) === "index.md") return "index";
    return isDecision(path) ? "decision" : "page";
  };
  const isOutput = picomatch(outputs.length > 0 ? outputs : ["\0"], { dot: true });
  const cache = new Map<string, Doc>();
  const parsed = (path: string): Doc => {
    let doc = cache.get(path);
    if (doc === undefined) {
      doc = parseDoc(tree.read(path) ?? "");
      cache.set(path, doc);
    }
    return doc;
  };

  const repoPath = (raw: string): string | undefined => {
    if (map.repo_url === undefined || !raw.startsWith(`${map.repo_url}/`)) return undefined;
    const match = /^(?:blob|tree)\/[^/]+\/?(.*)$/.exec(raw.slice(map.repo_url.length + 1).replace(/[#?].*$/, ""));
    return match === null ? undefined : match[1].replace(/\/$/, "");
  };
  const resolveLink = (doc: string, raw: string): string | undefined => {
    const target = raw.replace(/[#?].*$/, "");
    const onGitHub = repoPath(raw);
    if (onGitHub !== undefined) return onGitHub;
    if (target === "" || /^[a-z][a-z0-9+.-]*:/i.test(raw)) return undefined;
    const siteRoot = site(doc);
    const base = target.startsWith("/") ? (siteRoot ?? "") : dirOf(doc);
    const joined = posix.normalize(join(base, target.replace(/^\//, ""))).replace(/\/$/, "").replace(/^\.$/, "");
    if (joined.startsWith("..")) return joined;
    const candidates = siteRoot !== undefined ? [joined, `${joined}.md`, join(joined, "index.md")] : [joined];
    return candidates.find(exists) ?? joined;
  };

  const pathReference: Index["pathReference"] = (doc, raw) => {
    const target = raw.replace(/^\.\//, "");
    if (/\s|:\/\/|^[-@$~]|[<>{}=|"'()]/.test(target) || target === "" || target === "/") return { checked: false, found: false };
    const glob = /[*?[\]]/.test(target);
    const trimmed = target.replace(/\/$/, "").replace(/^\//, "");
    const first = trimmed.split("/")[0];
    const pathy =
      EXTENSION.test(trimmed) ||
      target.endsWith("/") ||
      (trimmed.includes("/") && (exists(first) || exists(join(dirOf(doc), first))));
    if (!pathy) return { checked: false, found: false };
    if (isOutput(trimmed)) return { checked: true, found: true };
    const bases = [dirOf(doc), ""];
    if (glob) {
      const found = bases.some((base) => {
        const test = picomatch(join(base, trimmed), { dot: true });
        return tree.paths.some((path) => test(path)) || [...dirs].some((dir) => test(dir));
      });
      return { checked: true, found };
    }
    for (const base of bases) {
      const resolved = posix.normalize(join(base, trimmed));
      if (exists(resolved)) return { checked: true, found: true, resolved };
    }
    if (!trimmed.includes("/")) {
      const match = tree.paths.find((path) => basename(path) === trimmed);
      if (match !== undefined) return { checked: true, found: true, resolved: match };
    }
    return { checked: true, found: false };
  };

  const docs = tree.paths.filter(isMarkdown).sort();
  return { files, dirs, exists, site, decisionsDir, recordDirs, isDecision, layer, resolveLink, pathReference, repoPath, docs, parsed };
};

export const targetsOf = (index: Index, doc: string): Set<string> => {
  const parsed = index.parsed(doc);
  const targets = new Set<string>();
  for (const link of parsed.links) {
    const resolved = index.resolveLink(doc, link.target);
    if (resolved !== undefined) targets.add(resolved);
  }
  for (const code of parsed.code) {
    const ref = index.pathReference(doc, code.target);
    if (ref.resolved !== undefined) targets.add(ref.resolved);
  }
  return targets;
};

const oneLineParagraph = (block: Block | undefined): boolean => block?.kind === "paragraph" && block.lines.length === 1;

const checkReadmeShape = (path: string, doc: Doc): Failure | undefined => {
  const all = blocks(doc);
  const fail = (line: number | undefined, message: string): Failure => ({ rule: "readme-shape", path, line, message });
  if (all[0]?.kind !== "heading" || all[0].level !== 1) return fail(all[0]?.lines[0].number, "a README starts with one H1");
  if (!oneLineParagraph(all[1])) return fail(all[1]?.lines[0].number ?? all[0].lines[0].number, "the H1 is followed by exactly one purpose sentence");
  let section: string | undefined;
  for (const block of all.slice(2)) {
    const line = block.lines[0].number;
    if (block.kind === "heading") {
      if (block.level !== 2 || (block.title !== "Contents" && block.title !== "Tools")) {
        return fail(line, `only "## Contents" and "## Tools" sections are allowed; move "${block.title}" to a page and link it`);
      }
      section = block.title;
      continue;
    }
    if (section === undefined || block.kind !== "list") return fail(line, "everything after the purpose sentence is a list under ## Contents or ## Tools");
    for (const item of block.lines) {
      if (!/^[-*+]\s/.test(item.text)) return fail(item.number, "each list item is one line");
      if (section === "Contents" && !/^[-*+]\s+\[[^\]]+\]\([^)]+\)/.test(item.text)) return fail(item.number, "each Contents item starts with a link");
    }
  }
  return undefined;
};

const checkIndexShape = (path: string, doc: Doc): Failure | undefined => {
  const all = blocks(doc);
  const fail = (line: number | undefined, message: string): Failure => ({ rule: "index-shape", path, line, message });
  if (all[0]?.kind !== "heading" || all[0].level !== 1) return fail(all[0]?.lines[0].number, "an index starts with one H1");
  if (!oneLineParagraph(all[1])) return fail(all[1]?.lines[0].number ?? all[0].lines[0].number, "the H1 is followed by exactly one purpose sentence");
  const extra = all.slice(2).find((block) => block.kind !== "heading" && block.kind !== "list");
  if (extra !== undefined) return fail(extra.lines[0].number, "after the purpose sentence, an index holds only headings and lists of links");
  return undefined;
};

const checkPageSummary = (path: string, doc: Doc): Failure | undefined => {
  const all = blocks(doc);
  if (all[0]?.kind !== "heading" || all[0].level !== 1) return { rule: "page-summary", path, line: all[0]?.lines[0].number, message: "a page starts with one H1" };
  if (!oneLineParagraph(all[1])) {
    return { rule: "page-summary", path, line: all[1]?.lines[0].number ?? all[0].lines[0].number, message: "the H1 is followed by a one-sentence summary" };
  }
  return undefined;
};

export const DECISION_SECTIONS = ["Context", "Options considered", "Decision", "Consequences", "Code"];

const checkDecision = (path: string, doc: Doc, numbers: Set<string>, index: Index, repoUrl: string | undefined): Failure[] => {
  const fail = (line: number | undefined, message: string): Failure => ({ rule: "decision-shape", path, line, message });
  const all = blocks(doc);
  if (all[0]?.kind !== "heading" || all[0].level !== 1) return [fail(all[0]?.lines[0].number, "a decision record starts with one H1")];
  const field = (name: string): { line: number | undefined; value: string | undefined } => {
    const found = doc.prose.find((line) => line.text.startsWith(`${name}: `));
    return { line: found?.number, value: found?.text.slice(name.length + 2) };
  };
  const failures: Failure[] = [];
  const status = field("Status");
  const superseded = /^superseded by (\d{4})$/.exec(status.value ?? "");
  if (status.value !== "accepted" && (superseded === null || !numbers.has(superseded[1]))) {
    failures.push(fail(status.line, 'needs a "Status: accepted" or "Status: superseded by NNNN" line naming an existing record'));
  }
  const date = field("Date");
  if (date.value === undefined || !/^\d{4}-\d{2}-\d{2}$/.test(date.value) || Number.isNaN(Date.parse(date.value)) || new Date(date.value).toISOString().slice(0, 10) !== date.value) {
    failures.push(fail(date.line, 'needs a "Date: YYYY-MM-DD" line with the day of the decision'));
  }
  const pr = field("PR");
  const prLink = /^\[#(\d+)\]\((\S+)\/pull\/(\d+)\)$/.exec(pr.value ?? "");
  if (pr.value === "pending") {
    failures.push(fail(pr.line, 'says "PR: pending"; once the pull request is open, replace it with a link such as "PR: [#12](…/pull/12)"'));
  } else if (prLink === null || prLink[1] !== prLink[3] || (repoUrl !== undefined && prLink[2] !== repoUrl)) {
    failures.push(fail(pr.line, `needs a "PR: [#N](${repoUrl ?? "<repo_url>"}/pull/N)" line linking the pull request that made the decision`));
  }
  const headings = all.filter((block) => block.kind === "heading" && block.level === 2);
  if (headings.map((block) => block.title).join("|") !== DECISION_SECTIONS.join("|")) {
    failures.push(fail(undefined, `has exactly the sections ${DECISION_SECTIONS.map((s) => `## ${s}`).join(", ")}, in that order`));
    return failures;
  }
  const sectionLines = (title: string): [number, number] => {
    const at = headings.findIndex((block) => block.title === title);
    return [headings[at].lines[0].number, headings[at + 1]?.lines[0].number ?? Infinity];
  };
  const [optionsStart, optionsEnd] = sectionLines("Options considered");
  if (!all.some((block) => block.kind === "list" && block.lines[0].number > optionsStart && block.lines[0].number < optionsEnd)) {
    failures.push(fail(optionsStart, "## Options considered lists each option that lost, with why it lost"));
  }
  const [codeStart] = sectionLines("Code");
  const codeLinks = doc.links.filter((link) => link.line > codeStart);
  if (codeLinks.length === 0) failures.push(fail(codeStart, "## Code links each file or folder that carries out the decision"));
  if (status.value === "accepted") {
    for (const link of codeLinks) {
      const resolved = index.resolveLink(path, link.target);
      if (resolved === undefined || !index.exists(resolved)) failures.push(fail(link.line, `## Code links to \`${link.target}\`, which does not exist`));
      else if (index.repoPath(link.target) === undefined && index.site(path) !== undefined && index.site(resolved) !== index.site(path)) {
        failures.push(fail(link.line, `## Code links to \`${link.target}\` outside the docs site; link to it on GitHub${repoUrl === undefined ? "" : ` at ${repoUrl}/blob/main/${resolved}`}`));
      }
    }
  }
  return failures;
};

export const checkTree = (tree: Tree, map: DocsMap, index: Index = indexTree(tree, map)): Failure[] => {
  const failures: Failure[] = [];
  const unlisted = gitignoreMatcher(map.unlisted);
  const optional = gitignoreMatcher(map.readme_optional);
  const vendored = gitignoreMatcher(map.vendored ?? []);
  const vendorRoot = (path: string): string | undefined => {
    let root: string | undefined;
    for (let dir = dirOf(path); dir !== "" && vendored(dir); dir = dirOf(dir)) root = dir;
    return root;
  };
  const hasReadme = (dir: string): boolean => index.files.has(join(dir, "README.md"));

  for (const dropped of map.vendored_dropped ?? []) {
    const path = dropped.replace(/^\//, "");
    if (index.files.has(path)) failures.push({ rule: "vendored-dropped", path, message: "this file was dropped from a copy from another project, so delete it again after each update of the copy" });
  }

  const dirsWithFiles = new Set(tree.paths.map(dirOf));
  for (const dir of [...dirsWithFiles].sort()) {
    if (dir !== "" && (optional(dir) || unlisted(dir))) continue;
    const direct = tree.paths.filter((path) => dirOf(path) === dir && !unlisted(path));
    if (direct.some((path) => !isMarkdown(path)) && !hasReadme(dir)) {
      failures.push({ rule: "readme-required", path: join(dir, "README.md"), message: `${dir === "" ? "the repository root" : `\`${dir}\``} holds files other than Markdown, so it needs a README` });
    }
  }

  const ownerOf = (path: string): string | undefined => {
    for (let dir = dirOf(path); ; dir = dirOf(dir)) {
      if (hasReadme(dir)) return join(dir, "README.md");
      if (dir === "") return undefined;
    }
  };
  const readmeTargets = new Map<string, Set<string>>();
  const linked = (readme: string): Set<string> => {
    let targets = readmeTargets.get(readme);
    if (targets === undefined) {
      targets = new Set(index.parsed(readme).links.map((link) => index.resolveLink(readme, link.target)).filter((t): t is string => t !== undefined));
      readmeTargets.set(readme, targets);
    }
    return targets;
  };
  const missing = new Map<string, string[]>();
  const need = (readme: string, path: string): void => {
    const paths = missing.get(readme) ?? [];
    if (!paths.includes(path)) missing.set(readme, [...paths, path]);
  };
  for (const path of [...tree.paths].sort()) {
    if (unlisted(path) || basename(path) === "README.md") continue;
    if (index.site(path) !== undefined && isMarkdown(path)) continue;
    const owner = ownerOf(path);
    const root = vendored(path) ? vendorRoot(path) : undefined;
    if (owner !== undefined && !linked(owner).has(path) && (root === undefined || !linked(owner).has(root))) need(owner, root === undefined ? path : `${root}/`);
  }
  for (const path of [...tree.paths].filter((p) => basename(p) === "README.md" && p !== "README.md").sort()) {
    const dir = dirOf(path);
    if (unlisted(dir)) continue;
    const owner = ownerOf(dir);
    if (owner !== undefined && !linked(owner).has(dir) && !linked(owner).has(path)) need(owner, `${dir}/`);
  }
  for (const site of map.sites) {
    const readme = join(site, "README.md");
    if (index.files.has(readme) && index.files.has(join(site, "index.md")) && !linked(readme).has(join(site, "index.md"))) need(readme, join(site, "index.md"));
  }
  for (const [readme, paths] of [...missing.entries()].sort()) {
    const shown = paths.map((p) => `\`${posix.relative(dirOf(readme), p.replace(/\/$/, "")) || p}${p.endsWith("/") ? "/" : ""}\``);
    failures.push({ rule: "readme-lists-children", path: readme, message: `## Contents does not link ${shown.join(", ")}` });
  }

  for (const site of map.sites) {
    const siteDirs = [site, ...[...index.dirs].filter((dir) => dir.startsWith(`${site}/`))].sort();
    for (const dir of siteDirs) {
      if (dir !== site && (optional(dir) || unlisted(dir))) continue;
      const pages = tree.paths.filter((path) => dirOf(path) === dir && isMarkdown(path) && !["README.md", "index.md"].includes(basename(path)));
      const children = siteDirs.filter((child) => dirOf(child) === dir && index.files.has(join(child, "index.md")));
      if (pages.length === 0 && children.length === 0 && dir !== site) continue;
      const indexPath = join(dir, "index.md");
      if (!index.files.has(indexPath)) {
        failures.push({ rule: "index-lists-pages", path: indexPath, message: `\`${dir}\` holds pages, so it needs an index.md that links each one` });
        continue;
      }
      const targets = linked(indexPath);
      const unlinked = [...pages, ...children.map((child) => join(child, "index.md"))].filter((p) => !targets.has(p) && !targets.has(dirOf(p) === dir ? p : dirOf(p)));
      if (unlinked.length > 0) {
        failures.push({ rule: "index-lists-pages", path: indexPath, message: `does not link ${unlinked.map((p) => `\`${posix.relative(dir, p)}\``).join(", ")}` });
      }
    }
  }

  for (const top of TOP_FILES.filter((path) => index.files.has(path))) {
    const lines = (tree.read(top) ?? "").split("\n");
    const imports = new Set<string>();
    lines.forEach((text, i) => {
      if (text.trim() === "") return;
      const match = /^@(\S+)$/.exec(text.trim());
      if (match === null) failures.push({ rule: "agents-imports-only", path: top, line: i + 1, message: `${top} holds only @path import lines` });
      else if (!index.files.has(match[1])) failures.push({ rule: "agents-imports-only", path: top, line: i + 1, message: `\`${match[1]}\` does not exist` });
      else imports.add(match[1]);
    });
    if (index.files.has("README.md") && !imports.has("README.md")) failures.push({ rule: "agents-imports-only", path: top, message: `${top} must import the root README.md` });
  }

  const numbersIn = new Map<string, Set<string>>();
  for (const dir of index.recordDirs) {
    const decisions = index.docs.filter((path) => index.isDecision(path) && dirOf(path) === dir);
    numbersIn.set(dir, new Set(decisions.map((path) => basename(path).slice(0, 4))));
    decisions.forEach((path, i) => {
      const expected = String(i + 1).padStart(4, "0");
      if (basename(path).slice(0, 4) !== expected) failures.push({ rule: "decision-shape", path, message: `decision records are numbered from 0001 with no gaps; expected ${expected}` });
    });
  }
  for (const path of index.docs.filter((p) => index.recordDirs.includes(dirOf(p)) && !["README.md", "index.md"].includes(basename(p)) && !index.isDecision(p))) {
    failures.push({ rule: "decision-shape", path, message: "a decision record is named NNNN-kebab-title.md" });
  }

  for (const path of index.docs) {
    if (vendored(path)) continue;
    const doc = index.parsed(path);
    const kind = index.layer(path);
    const shape =
      kind === "readme" ? checkReadmeShape(path, doc)
      : kind === "index" ? checkIndexShape(path, doc)
      : kind === "page" ? checkPageSummary(path, doc)
      : kind === "decision" ? checkDecision(path, doc, numbersIn.get(dirOf(path)) ?? new Set(), index, map.repo_url)
      : undefined;
    if (Array.isArray(shape)) failures.push(...shape);
    else if (shape !== undefined) failures.push(shape);
  }

  const exempt = gitignoreMatcher(map.duplicates.exempt);
  const seen = new Map<string, string>();
  for (const path of index.docs) {
    if (TOP_FILES.includes(path) || exempt(path) || index.isDecision(path) || vendored(path)) continue;
    const reported = new Set<string>();
    for (const line of index.parsed(path).prose) {
      if (/^\s*\|/.test(line.text)) continue;
      const key = plainText(line.text);
      if (key.split(" ").filter(Boolean).length < map.duplicates.min_words) continue;
      const first = seen.get(key);
      if (first === undefined) seen.set(key, path);
      else if (first !== path && !reported.has(key)) {
        reported.add(key);
        failures.push({ rule: "no-duplicates", path, line: line.number, message: `repeats a sentence from \`${first}\`; keep it in one place and link to it` });
      }
    }
  }

  const scripts = new Set<string>();
  for (const path of tree.paths.filter((p) => basename(p) === "package.json")) {
    try {
      Object.keys((JSON.parse(tree.read(path) ?? "{}") as { scripts?: Record<string, string> }).scripts ?? {}).forEach((name) => scripts.add(name));
    } catch {
      continue;
    }
  }
  for (const path of index.docs) {
    if (TOP_FILES.includes(path) || index.isDecision(path) || vendored(path)) continue;
    const doc = index.parsed(path);
    for (const link of doc.links) {
      const resolved = index.resolveLink(path, link.target);
      if (resolved !== undefined && !index.exists(resolved)) failures.push({ rule: "links-resolve", path, line: link.line, message: `links to \`${link.target}\`, which does not exist` });
      else if (resolved !== undefined && index.repoPath(link.target) === undefined && index.site(path) !== undefined && index.layer(path) !== "readme" && index.site(resolved) !== index.site(path)) {
        failures.push({
          rule: "links-resolve",
          path,
          line: link.line,
          message: `links to \`${link.target}\` outside the docs site, which the site cannot serve; link to it on GitHub${map.repo_url === undefined ? "" : ` at ${map.repo_url}/blob/main/${resolved}`}`,
        });
      }
    }
    for (const code of doc.code) {
      const ref = index.pathReference(path, code.target);
      if (ref.checked && !ref.found) failures.push({ rule: "paths-exist", path, line: code.line, message: `names \`${code.target}\`, which does not exist` });
    }
    for (const line of [...doc.prose, ...doc.fenced]) {
      for (const match of line.text.matchAll(/\bnpm (?:run(?:-script)? ([\w:.-]+)|(test)\b)/g)) {
        const name = match[1] ?? match[2];
        if (!scripts.has(name)) failures.push({ rule: "scripts-exist", path, line: line.number, message: `runs the npm script \`${name}\`, which no package.json defines` });
      }
    }
  }

  return failures;
};
