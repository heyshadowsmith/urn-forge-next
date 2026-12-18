import { posix } from "node:path";
import picomatch from "picomatch";
import { gitignoreMatcher } from "../prisk/globs.ts";
import type { DocsMap } from "./config.ts";
import * as v from "valibot";
import * as docs from "./docs-check.gen.ts";
import { coreDoc, parseDoc, type Doc } from "./markdown.ts";
import { Decimal } from "./runtime.ts";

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

const failuresOf = (gaps: readonly docs.Failure[]): Failure[] =>
  gaps.map((gap) => ({ rule: String(gap.rule), path: gap.path, ...(gap.line === undefined ? {} : { line: Number(gap.line.toString()) }), message: gap.message }));

const coreFailures = (failures: Failure[]) => failures.map((failure) => ({ ...failure, ...(failure.line === undefined ? {} : { line: Decimal.of(String(failure.line)) }) }));

export const sortFailures = (failures: Failure[]): Failure[] => failuresOf(docs.sortFailures(v.parse(docs.FailureSetSchema, { failures: coreFailures(failures) })));

const TOP_FILES = ["AGENTS.md"];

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

export const indexTree = (tree: Tree, map: DocsMap, outputs: string[]): Index => {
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
    return "page";
  };
  const isOutput = picomatch(outputs, { dot: true });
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

const shapeOf = (path: string, layer: "readme" | "index" | "page", doc: Doc): Failure[] =>
  failuresOf(docs.docShape(v.parse(docs.ShapeFactsSchema, { path, layer, blocks: docs.docBlocks(coreDoc(doc)) })));

const checkDecision = (path: string, doc: Doc, numbers: Set<string>, index: Index, repoUrl: string | undefined): Failure[] => {
  const core = coreDoc(doc);
  const links = doc.links.map((link) => {
    const resolved = index.resolveLink(path, link.target);
    return {
      target: link.target,
      line: Decimal.of(String(link.line)),
      ...(resolved === undefined ? {} : { resolved }),
      exists: resolved !== undefined && index.exists(resolved),
      "on-github": index.repoPath(link.target) !== undefined,
      "same-site": resolved !== undefined && index.site(resolved) === index.site(path),
    };
  });
  const facts = { path, prose: core.prose, blocks: docs.docBlocks(core), links, numbers: [...numbers], ...(repoUrl === undefined ? {} : { "repo-url": repoUrl }), "in-site": index.site(path) !== undefined };
  return failuresOf(docs.decisionShape(v.parse(docs.DecisionFactsSchema, facts)));
};

export const checkTree = (tree: Tree, map: DocsMap, index: Index): Failure[] => {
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

  const linksOf = (doc: string): string[] =>
    index.files.has(doc) ? [...new Set(index.parsed(doc).links.map((link) => index.resolveLink(doc, link.target)).filter((t): t is string => t !== undefined))].sort() : [];
  const paths = [...tree.paths].sort();
  failures.push(...failuresOf(docs.droppedFiles(v.parse(docs.DroppedFactsSchema, { dropped: map.vendored_dropped ?? [], files: paths }))));

  const folders = [...new Set(paths.map(dirOf))]
    .sort()
    .filter((dir) => dir === "" || !(optional(dir) || unlisted(dir)))
    .map((dir) => ({ dir, "other-files": paths.some((path) => dirOf(path) === dir && !unlisted(path) && !isMarkdown(path)), readme: hasReadme(dir) }));
  failures.push(...failuresOf(docs.readmeRequired(v.parse(docs.FolderFactsSchema, { folders }))));

  const entries = paths
    .filter((path) => !unlisted(path) && basename(path) !== "README.md" && !(index.site(path) !== undefined && isMarkdown(path)))
    .map((path) => {
      const root = vendored(path) ? vendorRoot(path) : undefined;
      return { path, ...(root === undefined ? {} : { root }) };
    });
  const readmes = paths.filter((path) => basename(path) === "README.md");
  const children = {
    files: paths,
    entries,
    folders: readmes.filter((path) => path !== "README.md" && !unlisted(dirOf(path))).map(dirOf),
    sites: map.sites,
    links: readmes.map((doc) => ({ doc, targets: linksOf(doc) })),
  };
  failures.push(...failuresOf(docs.readmeChildren(v.parse(docs.ChildrenFactsSchema, children))));

  const siteFolders = map.sites.flatMap((site) =>
    [site, ...[...index.dirs].filter((dir) => dir.startsWith(`${site}/`))]
      .sort()
      .filter((dir) => dir === site || !(optional(dir) || unlisted(dir)))
      .map((dir) => ({
        dir,
        site,
        pages: paths.filter((path) => dirOf(path) === dir && isMarkdown(path) && !["README.md", "index.md"].includes(basename(path))),
        children: [...index.dirs].filter((child) => child.startsWith(`${site}/`) && dirOf(child) === dir && index.files.has(join(child, "index.md"))).sort(),
        "has-index": index.files.has(join(dir, "index.md")),
        targets: linksOf(join(dir, "index.md")),
      })),
  );
  failures.push(...failuresOf(docs.indexPages(v.parse(docs.IndexFactsSchema, { folders: siteFolders }))));

  for (const top of TOP_FILES.filter((path) => index.files.has(path))) {
    failures.push(...failuresOf(docs.agentsImports(v.parse(docs.ImportFactsSchema, { path: top, text: tree.read(top) ?? "", files: [...index.files] }))));
  }

  const recordFolders = index.recordDirs.map((dir) => ({ dir, names: index.docs.filter((path) => dirOf(path) === dir).map(basename) }));
  failures.push(...failuresOf(docs.recordNumbers(v.parse(docs.RecordFactsSchema, { folders: recordFolders }))));
  const numbersIn = new Map(index.recordDirs.map((dir) => [dir, new Set(index.docs.filter((path) => index.isDecision(path) && dirOf(path) === dir).map((path) => basename(path).slice(0, 4)))]));

  for (const path of index.docs) {
    if (vendored(path)) continue;
    const doc = index.parsed(path);
    const kind = index.layer(path);
    if (kind === "readme" || kind === "index" || kind === "page") failures.push(...shapeOf(path, kind, doc));
    else if (kind === "decision") failures.push(...checkDecision(path, doc, numbersIn.get(dirOf(path)) ?? new Set(), index, map.repo_url));
  }

  const exempt = gitignoreMatcher(map.duplicates.exempt);
  const compared = index.docs
    .filter((path) => !(TOP_FILES.includes(path) || exempt(path) || index.isDecision(path) || vendored(path)))
    .map((path) => ({ path, lines: coreDoc(index.parsed(path)).prose }));
  failures.push(...failuresOf(docs.duplicates(v.parse(docs.DuplicateFactsSchema, { docs: compared, "min-words": Decimal.of(String(map.duplicates.min_words)) }))));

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
    const core = coreDoc(doc);
    failures.push(...failuresOf(docs.scriptsExist(v.parse(docs.ScriptFactsSchema, { path, lines: [...core.prose, ...core.fenced], scripts: [...scripts] }))));
  }

  return failures;
};
